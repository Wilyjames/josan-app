/* eslint-disable react-refresh/only-export-components -- 04.09.2026 (19 h 55/20 h 00), cycle de suivi : `zielAbschliessenFrage`, `zielUnzureichendFrage` et `aufgabeUnzureichendFrage` sont les TROIS boîtes de la Prüfung. Elles vivent ici parce qu'elles appartiennent à ces blocs-ci, et elles sont exportées pour que le banc puisse les mettre à l'épreuve — vérifier qu'un renvoi SANS texte n'appelle jamais la porte, et que chaque boîte porte son `okLabel` — sans monter la file de requêtes. Même précédent, mot pour mot, que `aufgabeLoeschenMitFrage` en tête de todo/components/TodoEcke.jsx et que `zielLesen` en tête de MeineZiele.jsx. Le fichier exportait déjà `OrganisationRuecknahme`. */
// ============================================================
//  TeamleiterBereich — écran du profil TEAMLEITER (P5, décision 18.07).
//  « le teamleiter coordonne le travail et s'assure que les objectifs
//   journaliers/hebdomadaires sont TOUS atteints ; s'assure que tous les
//   Anfragen sont répondus … peut recevoir des tâches du GF ET donner des
//   tâches aux profils ; überwacht tout ce qui se passe. »
//  QUATRE menus détaillés, routés par la prop `view` :
//    · koord         — Koordination-Cockpit (Ziele, Eskalationen, Anfragen-Radar)
//    · todosall      — Alle Aufgaben aller Abteilungen + Aufgabe zuweisen
//    · ziele         — Tages-/Wochenziele (« erreicht ? ») + anlegen
//    · ueberwachung  — Überwachung der zugewiesenen Aufgaben (Organisation)
// ============================================================
import { nichtAllesGeladen, oderLuecke, zahlOderStrich, QUELLE } from "../../../lib/planUngelesen.js"; import { useMemo, useRef, useState, useSyncExternalStore } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import FilterSuche from "../../suche/FilterSuche.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { KoordZwillingPanel } from "../../zwillingRegler/verhalten/QmZwilling.jsx";   /* Z1 F5b (13.12) : clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import ZieleZwillingPanel from "../../zwillingRegler/verhalten/ZieleZwilling.jsx";
import { isoDay, dateLabel, berlinZeit } from "../../../lib/dates.js"; import { aufgabeLesbar } from "../../tagesbericht/ereignisText1224.js";
import { clean, prozent } from "../../../lib/format.js";
// 04.09.2026 (14 h 25/14 h 30) — la boite de la maison : le Teamleiter LIT les
// rapports des Abteilungen exactement comme la GF les lit.
import { frage } from "../../../lib/frage.js";
import { problemSchichten } from "../../../lib/woche.js";
import { DROLE_LABEL, darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js"; import { werSchreibt } from "../../../lib/werDarf.js";
// 03.09.2026 — Q7 bis : l'acteur de session, pour NOMMER qui tranche un Ziel.
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { useKoordination } from "../hooks.js";
// 29.09.2026 · D4 — LA FILE UNIQUE, VUE DE CE COCKPIT. Le radar cesse d'être
// une seconde liste d'alarmes : il rend les faits de `lib/entscheidungen.js`,
// avec leur identifiant, leur cause, leur preuve et leur ancre.
import EntscheidungsSicht from "./EntscheidungsSicht.jsx";
import { weltFuerKoordination, radarSicht, abteilungsSicht, D4_ANKER } from "../sichten.js"; import { faelleZahl, lohnMinuten, zeilenVon } from "../../../lib/entscheidungZeilen.js"; import { Gezaehlt } from "../../zwillingNeu/kern/zahlFertig.js"; import { ohneVertagte } from "../../../lib/kompass.js"; import { weltDesSchirms } from "../../../lib/entscheidungen.js"; import { useLnMenueQuellen } from "../../ln/postfachLage.js"; import { zustandAbonnieren, zustandVersionMenue } from "../../zwillingZustand/zustand.js"; import FaelleBox from "../../../components/FaelleBox.jsx"; import { spaeterFaelle, zeilenFaelle } from "../../../components/zeilenWorte.js"; import { useEffektPlan, radarNachEffekt } from "../../zwillingRegler/conceptReste/listen.js";   // Z1 C16 (13.12) : tri par effet sous zwilling:concept_reste_1213 — AUS : la liste d'hier
import { useLeitstand } from "../../kraftstoff/hooks.js";
// 29.09.2026 · D4 — LE ZÉRO QUI MENTAIT. Ce cockpit passait
// `bestaetigungOffen: 0` en dur à `eskalationen` (l.297 d'hier) : la ligne
// « Schicht nicht bestätigt » ne sortait JAMAIS, et le Teamleiter lisait
// « aucune » là où personne n'avait compté. Il compte désormais par la MÊME
// porte que le cockpit de la Geschäftsführung — ou il se tait.
import { useUnbestaetigt } from "../../bestaetigung/hooks.js";
import KraftstoffAbweichungen from "../../kraftstoff/components/KraftstoffAbweichungen.jsx"; import KostenJeAbteilung from "./KostenJeAbteilung.jsx"; import { ueberwachungKostenAn } from "../kostenAbteilung.js";   // n°1020 (22.11) : Kosten je Abteilung, sous ueberwachung:kosten_abteilung_1122 (AUS : non rendu, rien lu)
import { useVerwaltung } from "../../verwaltung/hooks.js";
import { belegFehlt } from "../../kraftstoff/logic.js"; import { ablaufVorschau, vorschauQuelle } from "../../../lib/vorschauAblauf.js"; import { dossierGelesen } from "../../verwaltung/dossierGelesen.js"; import { personenLage } from "../../abwesenheit/trittAn1224.js"; import { pflichtVorEinsatzFuerSchale, mitNachweisErinnerungen } from "../../datencenter/deckungLage.js";   // P016-F2
import { nichtPlanbar } from "../../verwaltung/logic.js"; import { medizinStand, nurBeantwortet } from "../../verwaltung/medizinUrteil.js"; import { nurUeberfaellige, anfragenLage, aufgabeUnterKreuz, aufgabeUnterDazu, aufgabeDateiDazu } from "../schirmRegeln.js";   // 11.11.2026 · mod-koordination 11-13
import { lnManagementListe, mgmtBilanz, eskalierteLn } from "../../ln/management.js"; import { useLnDokumente } from "../../ln/useLnDokumente1225.js"; import { lnZahlenSatz } from "../../ln/lnZahlen1223.js";
import { LN_ESKALATION_SCHWELLE } from "../../ln/managementRepository.js";
import {
  KOORD_ROLLEN, TODO_PRIO, TODO_STATUS, TODO_QUELLE, abteilungIc,
  statusInfo, quelleInfo, prioInfo, istUeberfaellig,
  todosNachRolle, todosFiltern, todoZusammenfassung, ueberwachung,
  zielStatusInfo, zieleDerPeriode, zielFortschritt, zieleAusserhalbDerPeriode, ZIEL_AN_ALLE, zielSendung, zielEmpfaengerAufloesen, zielAdresseLabel,
  // 05.09.2026 — décision 22 : la Frist ACCEPTÉE est l'opposable. D4 la donne
  // à la file : la file et le calendrier ne peuvent pas porter deux dates
  // pour la même urgence.
  massgeblicheFrist,
  // 17.09.2026 — la règle A1 : l'écran refuse ce que la porte refuse. Le bloc
  // voisin `MeineZiele` consulte déjà `darfZielMelden` avant de rendre son
  // bouton ; ici, cinq boutons de verdict s'affichaient sur un Ziel posé par
  // un autre et ne pouvaient produire qu'un toast d'erreur.
  darfZielPruefen,
  // 04.09.2026 - R6 : qui defait quoi (« le decideur ou plus haut »).
  darfOrganisationZuruecknehmen,
  // 04.09.2026 (14 h 25) - Proprietaire : un Bericht remonte « au Teamleiter, a la
  // Geschaeftsfuehrung ou a l Admin ». Il les LIT donc ici, dans son cockpit :
  // l ecran `berichte` n appartient qu a la GF et a l Admin (roles.js).
  letzteBerichte, klickbar,
  // 04.09.2026 (17 h 45) - Proprietaire : « un rapport soit journalier soit de la
  // semaine ». Ce que COUVRE un rapport se lit par la seule autorite - et
  // depuis le 29.09 (D3) c est `BerichtLeser` qui l appelle, pas cet ecran :
  // l en-tete de lecture ne s ecrit plus ici. `BerichtChips` porte toujours
  // la paire periode / temps couvert sur chaque ligne de la liste.
  // 05.09.2026 (09 h 05), ordre de Proprietaire - LA BOITE DES BERICHTE RECUS se
  // classe, se trie, se filtre, se cherche. MEME fonction que chez la GF
  // (`berichteEingang` porte aussi le drapeau `archiv`) : deux ecrans, un
  // seul tri — c est la raison d etre de `klickbar` juste au-dessus.
  berichteEingang, berichteZaehler, berichtStatus, berichtText, fristPflichtFuerAuftrag,   // GF-19 · K23.9 : la MÊME fonction que la porte — l'étoile ne recopie pas la condition
} from "../logic.js";
import { todosKalender, monatVerschieben, todosAmTag } from "../../todo/logic.js";
import DateiLink from "../../kraftstoff/components/DateiLink.jsx";
import Kalender from "../../todo/components/Kalender.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx";
import { aufgabeLoeschenMitFrage } from "../../todo/components/TodoEcke.jsx";
import BerichtChips from "./BerichtChips.jsx";
import FilterKnopf from "../../../components/FilterKnopf1224.jsx"; import { BerichtFilterLeiste, BerichtGelesenZeile, BerichtStatusAktionen, BerichtAnlagen }
  from "./BerichtEingang.jsx";
// 29.09.2026 — MISSION D3 (update 6) : LE LECTEUR UNIQUE, le même qu'à la
// Geschäftsführung. Ce qui était une copie devient un import.
import BerichtLeser from "./BerichtLeser.jsx";
// 01.10.2026 · S5 (concept DB, R13) — LE REGISTRE DES NICHTKONFORMITÄTEN DANS
// LA FILE. Deux règles de `lib/entscheidungen.js` lisent ces deux sources ; une
// règle que personne n'alimente dirait « nicht gemessen » pour toujours, et ce
// serait le défaut qu'elle vient de fermer, une marche plus haut.
import { NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { KOORD_KEY } from "../repository.js"; import GeleseneZahl from "../../gemeinsam/GeleseneZahl.jsx"; import { glockeToast } from "../glockeVerdikt.js";   // T28 (12.11) : la panne n'est pas « rien »

const rolleLabel = (r) => tt(DROLE_LABEL[r] || r);
const tagLbl = (iso) => (iso ? dateLabel(new Date(iso)) : "—");

// ============================================================
//  Kennzahlen partagées (Anfragen-Radar & Eskalationen) — dérivées des
//  vraies données de la démo (Leitstand, Verwaltung, LN, Todos).
// ============================================================
export function useKennzahlen({ ko, week, lnState, mitarbeiter, einstellungen, weeks = null, qualis = null }) {
  const lt = useLeitstand({ enabled: true }); const ltGelesen = useQueryClient().getQueryData(["kraftstoff", "leitstand"]) !== undefined;   // 11.11.2026 (mod-koordination 13) : lu, ou pas encore
  const vw = useVerwaltung();
  // 29.09.2026 · D4 — LA SOURCE DES CONFIRMATIONS, ENFIN LUE ICI.
  // `useUnbestaetigt` est la porte que le Zahlen-Cockpit de la GF emploie
  // depuis toujours (`GfCockpit.jsx`, `ub.badge`). En la lisant ici, les deux
  // cockpits cessent de dire deux choses du même fait — « un chiffre, une
  // source » (section 4A, règle 1). Sans `waState`, les relances envoyées ne
  // sont pas connues : cela ne change NI la population des non confirmés NI
  // son compte, seulement l'échéance de relance, qui ne sert pas ici.
  const ub = useUnbestaetigt(week), lnKoepfe = useLnDokumente();

  const medTakt = medizinStand(), leute = personenLage(); return useMemo(() => { void medTakt;   // DROITS-FUITES B2 : la réponse du serveur (planbar_medizinisch) refait le calcul
    const anfragen = lt.anfragen || [];
    const kraftstoffOffen = anfragen.filter((a) => a.status === "eingereicht").length;
    const belegeFehlen = anfragen.filter((a) => belegFehlt(a)).length;
    const npl = nichtPlanbar(mitarbeiter, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, new Date(), einstellungen);
    const lnListe = week ? lnManagementListe(week, lnState || {}, null, lnKoepfe) : [];
    const lnBil = mgmtBilanz(lnListe);
    // n°212 : une escalade n'appartient pas à la semaine affichée, et le
    // paramètre s'appelle `lnAbgelehnt2x` — donc le SEUIL s'applique. On lit
    // le magasin entier, avec le même seuil que la notification qui part au
    // Teamleiter : les deux canaux disent enfin la même chose.
    const lnAbgelehnt = eskalierteLn(lnState || {}, LN_ESKALATION_SCHWELLE);
    // 05.09.2026 · S74 — LES CHANTIERS DONT LE NACHWEIS MANQUE, NOMMÉS.
    // `mgmtBilanz(...).ohneLn` comptait déjà ces jours-là, et le compte ne
    // servait qu'à un booléen (« alle Anfragen beantwortet »). Le radar
    // n'en disait rien. On garde la MÊME population — `needsLn` sur les
    // lignes obligées au Nachweis, le prédicat exact de `mgmtBilanz` — et on
    // en remonte les NOMS ; `eskalationsNamen` déduplique par chantier.
    const lnFehlt = lnListe
      .filter((e) => (e.nachweisPflichtig ?? e.zaehlt) && e.lnStand === "fehlt")   // S5 23.12 : « LN fehlt » = la Schicht est finie (lnZahlen1223.js)
      .map((e) => e.title);
    const todosUeberfaellig = (ko.todos || []).filter((t) => istUeberfaellig(t)).length;
    // 29.09.2026 · D4 — §7.3, ligne 8 : « le radar compte les überfällig,
    // jamais les blockiert, alors que TODO_STATUS porte cet état ». La
    // population est NOMMÉE (la file sait alors dire laquelle), et sa Frist
    // est l'OPPOSABLE — la même que le calendrier et le retard.
    const todosBlockiert = (ko.todos || [])
      .filter((t) => t && t.status === "blockiert")
      .map((t) => ({ id: t.id, titel: t.titel, frist: massgeblicheFrist(t) }));
    return {
      kraftstoffOffen, belegeFehlen, lnFehlt, anfragenGelesen: ltGelesen && !!week, anfragenLaedt: !!lt.laedt,
      // n°334 : le fait transporté est un nombre d'HOMMES bloqués, pas de
      // papiers périmés — `npl` est la liste rendue par `nichtPlanbar`.
      maNichtPlanbar: !dossierGelesen(vw) || !nurBeantwortet(npl) ? undefined : npl.map((x) => ({ title: x.name, person: x.name, id: x.id })),   // 066-F3 : la liste NOMMÉE, comme le Cockpit GF
      lnOffen: lnBil.fehlen + lnBil.pruefen, lnSatz: lnZahlenSatz(lnBil), lnAbgelehnt,
      todosUeberfaellig, todosBlockiert, nachweisLaeuftAb: Array.isArray(qualis) && Array.isArray(weeks) && dossierGelesen(vw) ? mitNachweisErinnerungen(vorschauQuelle(ablaufVorschau({ weeks, sd: einstellungen || null, maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, qualis, jetzt: new Date() })), { verwaltung: { maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen }, mitarbeiter, weeks, stammdaten: einstellungen || null, jetzt: new Date() }) : undefined, pflichtVorEinsatz: Array.isArray(weeks) && dossierGelesen(vw) ? pflichtVorEinsatzFuerSchale({ verwaltung: { maDokumente: vw.maDokumente, dokumentTypen: vw.dokumentTypen, maFunktionen: vw.maFunktionen }, mitarbeiter, weeks, stammdaten: einstellungen || null, jetzt: new Date() }) : undefined,   // P016-F2 : les deux sources que le GfCockpit mesure déjà (mêmes fonctions) ; sans `weeks`/`qualis`, la clé reste ABSENTE (« nicht gemessen »)
      // S-075 : les Schichten marquées « Problem » de la semaine affichée.
      problemSchichten: week ? problemSchichten(week) : [],
      // 29.09.2026 · D4 — LE COMPTE DES CONFIRMATIONS, OU RIEN.
      // `undefined` tant que la semaine n'est pas là ou que la lecture n'a
      // pas répondu : la file écrit alors « nicht gemessen ». Un `0` rendu
      // par une source qu'on n'a pas encore lue serait exactement le n°450 —
      // et c'est le défaut que D1 a nommé sur CETTE ligne-ci.
      bestaetigungOffen: (week && !ub.laedt) ? ub.badge : undefined,
    };
  }, [weeks, qualis, einstellungen, lt.anfragen, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, week, lnState, lnKoepfe, mitarbeiter, ko.todos, ub.badge, ub.laedt, medTakt, ltGelesen, lt.laedt, leute]);
}

// ============================================================
//  ① Koordination-Cockpit
// ============================================================
// ============================================================
//  04.09.2026 (14 h 25) · PROPRIETAIRE — « le Bericht d'une Abteilung remonte au
//  TEAMLEITER, à la Geschäftsführung ou à l'Admin ».
//
//  CE QUI ÉTAIT MESURÉ. `TodoEcke` (le coin todo de chaque profil) remonte
//  bien la Lage — `ko.berichtSpeichern({ abteilung: drole, … })` — et un SEUL
//  écran la relisait : `GfCockpit > Berichte`, que la matrice réserve à la GF
//  et à l'Administrator (`DISPO_ALLOW`, roles.js : `berichte` n'est ni dans
//  `teamleiter` ni ailleurs). Le Teamleiter — celui dont le métier ENTIER est
//  de coordonner et de surveiller — était donc nommé destinataire et n'avait
//  aucune porte pour lire ce qu'on lui adressait.
//
//  Le rapport entre ici, dans SON cockpit (`koord`), avec la même lecture que
//  la GF : la boîte de la maison, texte entier + Kennzahlen. C'est aussi
//  l'écran vers lequel pointe sa cloche (`BERICHT_ZIEL.teamleiter`, logic.js).
//
//  CE QU'IL N'A PAS, ET POURQUOI : le 🗑. La suppression est irréversible et
//  emporte la série statistique d'une Abteilung ; elle reste à la GF et à
//  l'Administrator, sur leur écran. Le Teamleiter LIT et RANGE (🗂 Archivieren,
//  réversible, avec retour motivé) — `darfBerichtArchivieren` le nomme.
// ============================================================
// Exporte (04.09.2026, 17 h 45) pour que le banc RENDE ce bloc : la periode
// et sa date sont des faits d ecran. Ses donnees arrivent par `ko`.
// 30.09.2026 · D5 — `person` porte le NOM de qui lit et de qui ajoute une
// pièce ; `akteur` garde le PROFIL, et `drole` retombe dessus comme hier.
// Sans `person`, « gelesen von … » nommait « Teamleiter » et non un homme
// (n°159). Le repli reste le profil : taire le lecteur serait pire.
export function BerichteBlock({ ko, toast, akteur, drole = akteur, person = "" }) {
  const wer = person || akteur;
  const [alle, setAlle] = useState(false);
  const [archivOffen, setArchivOffen] = useState(false);
  // 05.09.2026 (09 h 05) — le classement de la boîte, à l'identique de la GF :
  // l'état, l'Abteilung, le tri et la recherche voyagent dans un seul objet, et
  // c'est `berichteEingang` qui décide de l'ordre.
  const [f, setF] = useState({ zeit: "", status: "", abteilung: "", sortierung: "datum", suche: "" });
  const liste = useMemo(() => berichteEingang(ko.berichte, { ...f, archiv: false }), [ko.berichte, f]);
  const zaehler = useMemo(() => berichteZaehler(ko.berichte), [ko.berichte]);
  const letzte = useMemo(() => letzteBerichte(ko.berichte), [ko.berichte]);
  const archiv = useMemo(() => berichteEingang(ko.berichte, { ...f, status: "", archiv: true }), [ko.berichte, f]);

  // ------------------------------------------------------------
  //  29.09.2026 · MISSION D3 (update 6) — LE MÊME LECTEUR QUE LA GF, ET
  //  CETTE FOIS C'EST VRAI.
  //
  //  Le commentaire d'hier disait « la MÊME boîte de lecture que GfCockpit »
  //  et c'était une COPIE : deux `lesenText`, deux `kopf`, déjà divergents
  //  d'un commentaire, dans deux fichiers. Le composant `BerichtLeser` est
  //  maintenant le seul lecteur de la maison, monté ici et là-bas ; il n'y a
  //  plus rien à recopier, donc plus rien qui puisse diverger.
  //
  //  OUVRIR, C'EST LIRE (05.09) — la marque part en best-effort, avant le
  //  panneau, et elle est idempotente par personne (`berichtAlsGelesen`).
  //  Les filtres de la boîte ne bougent pas : `f`, `alle` et `archivOffen`
  //  vivent dans ce composant, et le retour repose l'écran tel quel.
  // ------------------------------------------------------------
  const [offenId, setOffenId] = useState(null);
  const offen = useMemo(
    () => (ko.berichte || []).find((x) => x && x.id === offenId) || null,
    [ko.berichte, offenId]);
  const lesen = async (b) => {
    setOffenId(b.id);
    const tor = ko.berichtAlsGelesen || ko.berichtGelesen;
    if (tor) {
      try { await tor({ id: b.id, akteur: wer, rolle: drole }); }
      catch { /* la lecture ne dépend pas de sa marque */ }
    }
  };
  const setzeStatus = async (b, status) => {
    try {
      await ko.berichtStatusSetzen({ id: b.id, status, akteur: wer, rolle: drole });
      toast && toast("✓ " + tt("Bericht-Status geändert"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const archivieren = async (b) => {
    try {
      // BUGS-947 S141-6 — LA PERSONNE SIGNE, LE ROLE OUVRE LA PORTE. Ces deux
      // portes ne recevaient QUE `rolle: akteur`, donc `archiviertVon` et la
      // ligne de Verlauf portaient un METIER la ou la maison veut un NOM
      // (n°159 : « Teamleiter » est un role, pas quelqu'un). `wer` est deja
      // lu dans ce composant et passe aux quatre autres portes voisines
      // (`berichtStatusSetzen`, `berichtAnlageNachreichen`...) : il n'y avait
      // que ces deux-la a servir. Deux questions, deux champs.
      await ko.berichtArchivieren({ id: b.id, akteur: wer, rolle: akteur });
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
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      await ko.berichtWiederherstellen({ id: b.id, grund: a.text, akteur: wer, rolle: akteur });
      toast && toast("✓ " + tt("Bericht wiederhergestellt"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };

  const zeigen = alle ? liste : [...letzte.values()];
  // 29.09.2026 (D3) — LE PANNEAU PREND LA PLACE DU BLOC. Un lecteur coincé
  // sous deux listes n'est pas un lecteur ; et les listes restent montées à
  // l'ÉTAT, pas au DOM, donc « ← Zurück zur Liste » ne perd aucun filtre.
  if (offen) {
    return (
      <BerichtLeser
        bericht={offen} akteur={wer} drole={drole}
        aufgaben={ko.todos || null}
        onSchliessen={() => setOffenId(null)}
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
    );
  }
  return (<>
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("📥")}</span>
        {/* BUGS-947 S141-7 — L'EN-TETE COMPTAIT CE QU'IL NE MONTRAIT PAS.
            `liste.length` est le TOTAL des rapports ; quand `alle` est faux,
            les lignes viennent de `zeigen = [...letzte.values()]`, le dernier
            rapport de chaque Abteilung. L'en-tete annoncait donc « (34) » au
            dessus de neuf lignes, et le bouton « Alle Berichte » n'expliquait
            pas l'ecart. Un compte nomme ce qu'on voit. */}
        <span className="sec-t">{tt("BERICHTE DER ABTEILUNGEN")} ({zahlOderStrich(zeigen.length, QUELLE.aufgaben)})</span>
        <span className="grow" />
        <button className="btn-ghost sm no-print" onClick={() => setAlle((o) => !o)}>
          {alle ? tt("Nur die letzten") : tt("Alle Berichte")}</button>
      </div>
      <div className="sec-b">
        <div className="hint">{tt("Jede Abteilung meldet ihre Lage hoch — hier laufen alle Berichte zusammen.")}</div>
        {/* 05.09.2026 — le classement : état, Abteilung, tri, recherche, et le
            compte par état. Le MÊME composant que chez la GF. */}
        {alle && <BerichtFilterLeiste f={f} setF={setF} abteilungen={KOORD_ROLLEN}
          rolleLabel={rolleLabel} zaehler={zaehler} berichte={ko.berichte} />}
        {/* 05.09.2026 — l'état vide a une FORME (langue de design, §7). Le
            mot ne bouge pas : la surface, elle, dit « il n'y a rien ici ». */}
        {!zeigen.length &&
          <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
            <span className="empty-ic" aria-hidden="true">📥</span>
            {tt(oderLuecke("Keine Berichte."))}
          </div></LeerOderFehlerSchalter>}
        <div className="kf-liste koo-liste">
          {/* Proprietaire, 14 h 30 : « le Bericht doit être ouvrable et cliquable » —
              la LIGNE ENTIÈRE ouvre la lecture, souris et clavier. Chaque bouton
              stoppe la propagation, sinon la boîte s'ouvrirait deux fois. */}
          {zeigen.map((b) => (
            <div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))} data-koordination-key={b.id} data-id={b.id}>
              <div className="kf-item-h">
                <b className="kf-item-t">📄 {b.titel}</b>
                <span className="grow" />
                <span className="kf-chip grau">{rolleLabel(b.abteilung)}</span>
                <BerichtChips b={b} />
              </div>
              {b.text && <div className="kf-item-g">{b.text}</div>}
              {/* 05.09.2026 — la pièce jointe de la Lage, et l'accusé de
                  lecture que l'auteur voit aussi de son côté. */}
              <BerichtAnlagen b={b} />
              <BerichtGelesenZeile b={b} />
              <div className="kf-lt-akt no-print">
                <button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }} data-anker="koordination.koordination.bericht-als-gelesen">📖 {tt("Lesen")}</button>
                <BerichtStatusAktionen b={b} aktuell={berichtStatus(b)} onStatus={setzeStatus} />
                <button className="linkbtn" onClick={(e) => { e.stopPropagation(); archivieren(b); }} data-anker="koordination.koordination.bericht-status-setzen" data-testid="teamleiter-berichte-archiv">🗂 {tt("Archivieren")}</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section data-anker="teamleiter-berichte-archiv" className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🗂")}</span>
        <span className="sec-t">{tt("ARCHIV")} (<GeleseneZahl n={archiv.length} quelle={KOORD_KEY} />)</span>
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
            <div key={b.id} className="kf-item klickbar" {...klickbar(() => lesen(b))} data-koordination-key={b.id}>
              <div className="kf-item-h">
                <b className="kf-item-t">🗂 {b.titel}</b>
                <span className="grow" />
                <span className="kf-chip grau">{rolleLabel(b.abteilung)}</span>
                <BerichtChips b={b} dim />
              </div>
              <div className="kf-lt-akt no-print">
                <button className="linkbtn" onClick={(e) => { e.stopPropagation(); lesen(b); }} data-anker="koordination.koordination.bericht-als-gelesen">📖 {tt("Lesen")}</button>
                <button className="linkbtn" onClick={(e) => { e.stopPropagation(); wiederherstellen(b); }}>↩ {tt("Wiederherstellen")}</button>
              </div>
            </div>
          ))}
        </div>
      </div>}
    </section>
  </>);
}

function KoordCockpit({ ko, kz, welt, istErreichbar, goto, toast, akteur, person = "" }) {
  const zTag = zielFortschritt(zieleDerPeriode(ko.ziele, "tag", new Date().toISOString()));
  const zWoche = zielFortschritt(zieleDerPeriode(ko.ziele, "woche", new Date().toISOString()));
  const tz = todoZusammenfassung(ko.todos);
  // ============================================================
  //  29.09.2026 · D4 — LE RADAR DEVIENT UNE VUE DE LA FILE UNIQUE.
  //
  //  CE QUI CHANGE, ET CE QUI NE CHANGE PAS. `eskalationen` n'est PAS touchée
  //  (seize bancs lisent sa forme, et un garde ne s'affaiblit jamais pour
  //  faire place à son successeur) : elle n'est simplement plus la source de
  //  CET écran. Les huit sortes qu'elle produisait sont reprises telles
  //  quelles par les quinze règles de `lib/entscheidungen.js` — la table
  //  `ESKALATION_REGEL` (sichten.js) dit laquelle a repris laquelle, et le
  //  banc de D4 vérifie qu'aucune cible n'a été perdue en chemin.
  //
  //  CE QUE LE RADAR GAGNE : l'identifiant du fait (le même dans le Digest et
  //  dans le Zahlen-Cockpit), la cause, le chantier OU la Schicht, la date
  //  limite, le responsable, la preuve source avec sa couche (F2), l'impact —
  //  et l'ancre du registre au lieu d'une vue écrite en dur. Ce qu'il perd :
  //  le droit de dire « alles im grünen Bereich » quand une source s'est tue.
  // ============================================================
  const effektPlan = useEffektPlan(); const radar = useMemo(() => radarNachEffekt(radarSicht(akteur, welt), effektPlan), [akteur, welt, effektPlan]); const aufschuebe = ko ? ko.entscheidungAufschuebe : null, minuten = lohnMinuten(welt), geteilt = ohneVertagte(radar.fakten, aufschuebe, new Date().toISOString()), radarZeilen = zeilenVon(geteilt.dran);   // S5 (24.12) : ce qui est vertagt est à part, comme dans le Kompass ; le nombre dit des lignes, le même partout
  const lage = anfragenLage({ gelesen: kz.anfragenGelesen, laedt: kz.anfragenLaedt, kraftstoffOffen: kz.kraftstoffOffen, lnOffen: kz.lnOffen }); const anfragenAlleBeantwortet = lage === "beantwortet";

  return (
    <div data-anker="koord" className="kf-lt ko-schirm ko-lage">
      <section className="sec">
        {/* ============================================================
            05.09.2026 — S64 (« Die Aufgabe, die eine Abteilung annimmt »),
            mesuré À L'ÉCRAN : la Geschäftsführung ouvre KOORDINATION >
            Koordination, y lit « Aufgaben offen » et « überfällig » — et
            n'a AUCUNE porte vers l'écran où une Aufgabe se donne. Les seuls
            boutons de ce cockpit étaient « Öffnen » (escalades), « Alle
            Berichte » et « ▸ Aufklappen » : le récit de S64 commence ici et
            s'arrêtait ici.
            C'est le tort que l'audit C-16 a fermé un écran plus loin
            (`abteilungOeffnen`, plus bas : « une ligne rouge à 7 überfällig
            ne menait nulle part »). Même remède, même idiome : UNE action
            dans l'en-tête (`.sec-act`, comme « Alle Berichte » juste en
            dessous), gardée par le droit du profil
            (`istErreichbar("todosall")` — master, chefin, teamleiter dans
            `roles.js` DISPO_ALLOW), qui mène à l'écran où le geste vit
            (`AlleAufgaben`, et son « ＋ Aufgabe zuweisen »). Aucune seconde
            porte de création n'est inventée : celle-ci ROUTE.
            ============================================================ */}
        <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
          <span className="sec-t">{tt("KOORDINATION — LAGE HEUTE")}</span>
          {istErreichbar("todosall") &&
            <div className="sec-act no-print">
              <button className="btn-ghost sm" onClick={() => goto("todosall")}>
                ＋ {tt("Aufgabe zuweisen")}</button>
            </div>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Läuft alles reibungslos? Ziele erreicht, alle Anfragen beantwortet, keine Eskalation offen.")}</div>
          {/* 05.09.2026 — LES CHIFFRES SE COMPARENT, DONC ILS S'ALIGNENT
              (`.koo-betraege b` porte tabular-nums). L'espacement et la marge
              de l'étiquette viennent de la feuille : `var(--rot,#b3261e)`
              n'existait dans aucun jeton de la maison — le repli sortait un
              rouge étranger à la palette. */}
          <div className="kf-lt-betraege koo-betraege">
            <div className="kf-lt-b frei"><span className="lbl">{tt("Ziele heute")}</span>
              <b>{zTag.gesamt || zahlOderStrich(0) === 0 ? `${zTag.erreicht}/${zTag.gesamt}` : "–"}{zTag.quote != null ? ` · ${zTag.quote}%` : ""}</b></div>
            <div className="kf-lt-b"><span className="lbl">{tt("Ziele Woche")}</span>
              <b>{zWoche.gesamt || zahlOderStrich(0) === 0 ? `${zWoche.erreicht}/${zWoche.gesamt}` : "–"}{zWoche.quote != null ? ` · ${zWoche.quote}%` : ""}</b></div>
            <div className="kf-lt-b"><span className="lbl">{tt("Aufgaben offen")}</span>
              <b>{zahlOderStrich(tz.offen)}</b></div>
            <div className="kf-lt-b"><span className="lbl">{tt("überfällig")}</span>
              <b className={"koo-zahl" + (tz.ueberfaellig ? " neg" : "")}>{zahlOderStrich(tz.ueberfaellig)}</b></div>
          </div>
          <div className="koo-block">
            {anfragenAlleBeantwortet
              ? <div className="okrow">✓ <span>{tt("Alle Anfragen sind beantwortet — nichts offen.")}</span></div>
              : lage !== "offen" ? <div className="warnrow koo-warn" data-anker="koord-anfragen-ungelesen">{tt("Kraftstoff")} · {tt("LN offen")}: {lage === "laedt" ? tt("Wird geladen …") : tt("nicht gemessen")}</div> : <div className="warnrow koo-warn">
                  {tt("Nicht alle Anfragen beantwortet")}: {zahlOderStrich(kz.kraftstoffOffen)} {tt("Kraftstoff")} · {tt("LN diese Woche")}: {nichtAllesGeladen("state:ln") ? tt("nicht gelesen") : kz.lnSatz || `0 ${tt("fehlen")}`}</div>}
          </div>
        </div>
      </section>

      <section className="sec" data-anker={D4_ANKER.koordination}>
        <div className="sec-h"><span className="sec-n">{secIkone("🚨")}</span>
          <span className="sec-t">{tt("ESKALATIONEN & RADAR")} ({radar.gelesen ? <Gezaehlt>{zeilenFaelle(radarZeilen.length, faelleZahl(geteilt.dran))}{spaeterFaelle(geteilt.vertagt)}</Gezaehlt> : tt("nicht gemessen")})</span>
          {istErreichbar("entscheidungen") &&
            <div className="sec-act no-print">
              <button className="btn-ghost sm" onClick={() => goto("entscheidungen")}
                data-anker={`${D4_ANKER.koordination}-alle`}
                title={tt("Die ganze Warteschlange öffnen — übernehmen, delegieren, mit Grund schließen.")}>
                {tt("Alle Entscheidungen")}</button>
            </div>}
        </div>
        <div className="sec-b">
          {/* 05.09.2026 · S74 — L'ALARME NOMME SON OBJET : les noms voyagent
              hors du texte (`objekte`), un nom de chantier ne se traduit pas
              et n'a rien à faire dans une clé de dictionnaire. La règle vit
              désormais dans `EntscheidungsSicht`, qui sert les TROIS écrans.
              29.09.2026 · D4 — et le vide ne se dit rassurant que si aucune
              source ne s'est tue : « Keine Eskalation — alles im grünen
              Bereich » sur un monde muet était un inconnu montré comme un
              fait. */}
          <EntscheidungsSicht
            gelesen={radar.gelesen}
            fakten={geteilt.dran}
            stumm={radar.stumm} minuten={minuten}
            profil={akteur}
            istErreichbar={istErreichbar}
            onOeffnen={(view) => goto(view)}
            listenKlasse="kf-liste esk-liste"
            ankerBasis={D4_ANKER.koordination}
            leerText="Keine Eskalation — alles im grünen Bereich."
          /> {geteilt.vertagt.length ? <FaelleBox anzahl={geteilt.vertagt.length} wort={geteilt.vertagt.length === 1 ? "vertagte Entscheidung" : "vertagte Entscheidungen"} label="Vertagt" anker={`${D4_ANKER.koordination}-vertagt`}>{() => <EntscheidungsSicht fakten={geteilt.vertagt} minuten={minuten} profil={akteur} istErreichbar={istErreichbar} onOeffnen={(view) => goto(view)} />}</FaelleBox> : null}
        </div>
      </section>

      {/* 04.09.2026 (14 h 25) — les rapports que les Abteilungen lui
          remontent : c'est l'écran vers lequel pointe sa cloche. */}
      <BerichteBlock ko={ko} toast={toast} akteur={akteur} person={person} />
    </div>
  );
}

// ============================================================
//  ② Alle Aufgaben — todos aller Abteilungen + zuweisen
// ============================================================
const LEER_TODO = { besitzerRolle: "", besitzerName: "", titel: "", beschreibung: "", prioritaet: "wichtig", deadline: "", mitwirkendeText: "", dateien: [] };

// 04.09.2026, ronde FORMATAGE — `statusInfo`/`prioInfo` nomment la couleur en
// allemand de la maison (`.kf-chip.orange`) ; le jeton à largeur fixe d'une
// ligne `.drow` est un `.wchip` (Fahrgemeinschaft, `.drow>.w150.dchip>.wchip`)
// dont les variantes portent des noms anglais. UNE table de correspondance,
// ici, plutôt qu'une couleur écrite à la main dans le JSX.
const WCHIP_FARBE = { orange: "amber", rot: "red", gruen: "green", blau: "blue", grau: "slate" };

// Les quatre tuiles de tête et le filtre que chacune POSE. `überfällig` n'est
// pas un statut (logic.js `istUeberfaellig` lit la Frist) : sa tuile pose donc
// le filtre d'échéance déjà porté par `todosFiltern` (`fristBis`), et
// `kritisch` pose le filtre de priorité. Aucun filtre neuf n'est inventé.
const TAA_KPIS = [
  { id: "offen", label: "offen", farbe: "gold", feld: "status", wert: "offen" },
  { id: "ueberfaellig", label: "überfällig", farbe: "rot", feld: "ueberfaellig", wert: true },   // 11.11.2026 (mod-koordination 12, TRANCHÉ) : la tuile filtre ce qu'elle compte (`istUeberfaellig`)
  { id: "kritisch", label: "kritisch", farbe: "orange", feld: "prioritaet", wert: "kritisch" },
  { id: "erledigt", label: "erledigt", farbe: "gruen", feld: "status", wert: "erledigt" },
];

// BUGS-947 S142-4 — `toast` entre dans ce formulaire : l'echec d'une piece
// jointe doit se DIRE, et cet ecran n'a pas d'autre surface pour le dire.
// Son unique appelant (`AlleAufgaben`, plus bas) le recoit deja.
function AufgabeFormular({ start, onSave, onClose, akteur, toast = null }) {
  const [f, setF] = useState(start);
  const [busy, setBusy] = useState(false);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const save = async () => {
    setBusy(true);
    try {
      await onSave({
        ...f, titel: clean(f.titel), beschreibung: berichtText(f.beschreibung),
        besitzerName: clean(f.besitzerName) || null,
        deadline: f.deadline ? new Date(f.deadline).toISOString() : null,
        // Bloc 26 : les COLLABORATEURS — saisis en liste, séparés par virgule.
        mitwirkende: String(f.mitwirkendeText || "").split(",")
          .map((x) => clean(x)).filter(Boolean).map((name) => ({ name })),
        quelle: "zugewiesen", zugewiesenVon: akteur,
      });
      onClose();
    } catch { /* toast en amont */ } finally { setBusy(false); }
  };
  return (
    <div className="kf-item blau taa-form">
      <div className="kf-item-h"><b className="kf-item-t">📌 {tt("Aufgabe zuweisen")}</b></div>
      <div className="fp-form">
        <label className="lbl">{tt("An Abteilung")} *
          <JosanWahl className="inp" value={f.besitzerRolle} onChange={(e) => patch({ besitzerRolle: e.target.value })}>
            <option value="">{tt("— wählen —")}</option>
            {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
          </JosanWahl></label>
        <label className="lbl">{tt("Priorität")}
          <JosanWahl className="inp" value={f.prioritaet} onChange={(e) => patch({ prioritaet: e.target.value })}>
            {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
          </JosanWahl></label>
        {/* 04.09 (18 h 20), Proprietaire : « là où il y a les dates, il y a trop
            d'espace ». Une date se lit en 12 caractères — largeur NOMMÉE
            (`.inp.w-datum`), jamais une colonne pleine largeur. */}
        <label className="lbl">{/* GF-19 · K23.9 : l'étoile vient de `fristPflichtFuerAuftrag`, la fonction que la porte applique ; interrupteur AUS koordination:frist_pflicht_auftrag — AUS, pas d'étoile, l'écran d'aujourd'hui */}{tt("Frist")}{fristPflichtFuerAuftrag({ quelle: "zugewiesen", zugewiesenVon: akteur, besitzerRolle: f.besitzerRolle }) ? " *" : ""}
          <DatumFeld className="inp w-datum" value={f.deadline || ""} onChange={(e) => patch({ deadline: e.target.value })} /></label>
        <label className="lbl taa-breit">{tt("Titel")} *
          <input className="inp" value={f.titel} onChange={(e) => patch({ titel: e.target.value })} /></label>
        <label className="lbl taa-breit">{tt("Beschreibung")}
          <textarea className="inp ta" rows={2} value={f.beschreibung} onChange={(e) => patch({ beschreibung: e.target.value })} /></label>
        {/* Bloc 26 : collaborateurs (Mitwirkende), séparés par virgule. */}
        <label className="lbl taa-breit">{tt("Mitwirkende (Komma-getrennt)")}
          <input className="inp" value={f.mitwirkendeText || ""} placeholder={tt("z. B. Anna, Bogdan")}
            onChange={(e) => patch({ mitwirkendeText: e.target.value })} /></label>
        {/* Bloc 26 : le RESPONSABLE (personne) — en plus de l'Abteilung. */}
        <label className="lbl taa-breit">{tt("Verantwortlich (Name, optional)")}
          <input className="inp" value={f.besitzerName || ""}
            onChange={(e) => patch({ besitzerName: e.target.value })} /></label>
        {/* Bloc 26 : pièces jointes — même mécanisme file: que le coin todo. */}
        <label className="lbl taa-breit">{tt("Anhang (optional)")}
          <input className="inp" type="file" accept="image/*,application/pdf"
            // ------------------------------------------------------------
            //  BUGS-947 S142-4 — DEUX PIECES JOINTES, UNE SEULE GARDEE, ET UN
            //  ECHEC MUET.
            //
            //  ① `patch({ dateien: [...(f.dateien || []), …] })` lisait le
            //  `f` CAPTURE au rendu qui a fabrique ce gestionnaire. Deux
            //  fichiers choisis coup sur coup : le second gestionnaire part
            //  avec le `f.dateien` d'AVANT le premier (le rendu n'a pas eu
            //  lieu, l'enregistrement est asynchrone), et sa liste ECRASE la
            //  premiere piece. Le fichier etait bel et bien enregistre —
            //  seule la tache l'oubliait. On lit donc l'etat COURANT au
            //  moment d'ecrire, par le setter fonctionnel : `setF(x => …)`.
            //
            //  ② `prepFile` et `saveFile` n'avaient aucun filet : un fichier
            //  illisible, un quota depasse, une image que le navigateur ne
            //  decode pas, et le rejet partait non capture. L'homme voyait un
            //  champ de fichier qui ne montrait rien et aucune raison.
            // ------------------------------------------------------------
            onChange={async (e) => {
              const feld = e.target;
              const file = feld.files && feld.files[0];
              if (!file) return;
              try {
                const { prepFile, saveFile } = await import("../../../lib/files.js");
                const bereit = await prepFile(file, 1400);
                const id = "todo-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
                await saveFile(id, bereit);
                setF((x) => ({ ...x, dateien: [...(x.dateien || []), { dateiId: id, name: file.name }] }));
              } catch (err) {
                toast && toast(tt(err && err.message ? err.message : "Datei ist leer"), "err");
              } finally {
                // BUGS-947 S142-6 — LE CHAMP SE VIDE. Sans cela, choisir LE
                // MEME fichier apres un echec ne declenche aucun `change` (la
                // valeur n'a pas bouge) : le second essai ne partait jamais.
                feld.value = "";
              }
            }} />
          {(f.dateien || []).map((d) => <span key={d.dateiId} className="wchip slate taa-datei-chip">📎 {d.name}</span>)}</label>
      </div>
      <div className="kf-lt-akt taa-form-akt">
        <button className="btn-prim fp-einst-btn" disabled={busy} onClick={save}>{tt("Zuweisen")}</button>
        <button className="btn-ghost sm" disabled={busy} onClick={onClose}>{tt("Abbrechen")}</button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------
//  04.09.2026 (20 h 00) · PROPRIETAIRE — « ÇA DOIT ÊTRE PAREIL QUAND UNE AUFGABE
//  EST DONNÉE ». La boîte du renvoi, exportée pour la même raison que ses
//  deux sœurs des Ziele : une règle qu'on ne peut pas atteindre ne se met pas
//  à l'épreuve. Texte OBLIGATOIRE (`pflicht`) — rendre une tâche sans dire ce
//  qui manque, c'est renvoyer quelqu'un à la devinette.
// ------------------------------------------------------------
export function aufgabeUnzureichendFrage(t) {
  return frage({
    titel: tt("Aufgabe zurückgeben?"),
    text: (t && t.titel) || "",
    details: tt("Die Abteilung erhält die Aufgabe zurück, zusammen mit dem, was noch fehlt."),
    eingabe: { label: tt("Was ist nachzubessern?"), pflicht: true, mehrzeilig: true,
      platzhalter: tt("Was fehlt noch?") },
    gefahr: false,
    okLabel: tt("Zurückgeben"),
  });
}

// ------------------------------------------------------------
//  29.09.2026 · MISSION D2 (F6), concept update 8 — LE BLOCAGE DIT POURQUOI.
//
//  CE QUI ÉTAIT MESURÉ : ce bouton posait `blockiert` d'un clic, sans un mot.
//  Le porteur retrouvait sa tâche arrêtée et le poseur voyait « blockiert »
//  dans sa liste — ni l'un ni l'autre ne savait sur QUOI. C'est exactement
//  le tort que `unzureichend` a réparé le 04.09, de l'autre côté du cycle :
//  « un refus exige son motif » (09.08) vaut aussi pour un arrêt.
//
//  La porte l'exige désormais (`aufgabeStatusFehler`) ; cette boîte est ce
//  qui fait que l'écran le demande AVANT, au lieu d'essuyer un refus.
// ------------------------------------------------------------
export function aufgabeBlockierenFrage(t) {
  return frage({
    titel: tt("Aufgabe blockieren?"),
    text: (t && t.titel) || "",
    details: tt("Die Aufgabe bleibt stehen. Wer sie trägt und wer sie gegeben hat, lesen den Grund."),
    eingabe: { label: tt("Warum ist sie blockiert?"), pflicht: true, mehrzeilig: true,
      platzhalter: tt("Woran hängt es?") },
    gefahr: false,
    okLabel: tt("Blockieren"),
  });
}

/** La LIGNE d'une tâche dans « Alle Aufgaben », côté poseur. Exportée depuis
 *  le 04.09 (20 h 00), même raison que `ZielBlock` : « deux réponses sur une
 *  tâche rendue » se mesure en la rendant, pas en lisant le fichier. */
export function AufgabeZeile({ t, ko, toast, akteur }) {
  const st = statusInfo(t.status);
  const q = quelleInfo(t.quelle);
  const ueber = istUeberfaellig(t);
  const [neuUnter, setNeuUnter] = useState("");
  // 04.09.2026 — R6 : le motif de la levée d'Endabnahme, saisi avant le geste.
  const [pruefungOffen, setPruefungOffen] = useState(false);
  const [pruefGrund, setPruefGrund] = useState("");
  // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-23). Lever une Endabnahme
  // DÉFAIT une décision déjà tranchée : le validateur avait dit « geprüft ».
  // Le motif était devant le geste, la QUESTION manquait. Décision révisable
  // (elle se repose) → pas de mot d'irréversible.
  const pruefungAufheben = async () => {
    if (!await frage({
      titel: tt("Endabnahme dieser Aufgabe aufheben?"),
      text: t.titel || "",
      details: tt("Die Aufgabe gilt danach wieder als nicht geprüft. Der Grund wird mit dem Schritt festgehalten."),
      gefahr: true,
      okLabel: tt("Ja, Prüfung aufheben"),
    })) return;
    try {
      await ko.todoPruefungAufheben({ id: t.id, wer: akteur, grund: pruefGrund });
      setPruefungOffen(false); setPruefGrund("");
    } catch (err) { toast && toast(tt(err.message), "err"); }
  };
  const [msgOpen, setMsgOpen] = useState(false);
  const [msgText, setMsgText] = useState("");
  // BUGS-947 S142-7 — la garde d'occupation du commentaire (voir plus bas).
  const msgBusy = useRef(false);
  // 17.09.2026 — LES DEUX GARDES DE LA PRÜFUNG ÉTAIENT DORMANTES ICI. La porte
  // (`repository.js`, `todoStatus`) n'applique `darfAufgabePruefen` que si
  // l'appelant NOMME sa rolle ; cet écran ne la nommait jamais, et le refus
  // « Nur wer die Aufgabe gegeben hat, kann sie prüfen » — que la fiche
  // `teamleiter-aufgabe-pruefung` annonce comme la condition du geste — ne se
  // levait donc nulle part depuis « Alle Aufgaben ». La règle vivait, juste et
  // lue, et l'appelant ne l'appelait pas.
  // POURQUOI SEULEMENT CES DEUX VERBES : le cycle de statut (In Bearbeitung,
  // Blockiert, Weiter, Erledigt, Stornieren) est OUVERT à quiconque voit la
  // ligne, porteur comme poseur — c'est écrit tel quel dans la fiche
  // `teamleiter-aufgabe-statut`. Nommer la rolle pour `erledigt` aussi aurait
  // refermé cette porte-là, que personne n'a demandé de fermer. `akteur` est
  // bien la rolle de session (App.jsx passe `drole`), comme chez ZieleTab.
  const setStatus = async (status, extra = {}) => {
    const pruefung = status === "geprueft" || status === "unzureichend";
    try {
      const r = await ko.todoStatus({ id: t.id, status, wer: akteur,
        ...(pruefung ? { rolle: akteur } : {}), ...extra });
      glockeToast(toast, r, "✓ " + tt("Aufgabe aktualisiert"), tt);   // AUDIT A1 : Rückmeldung/Urteil tombés se disent
    }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 04.09.2026 (20 h 00) — LE RENVOI MOTIVÉ. Même boîte, même règle que du
  // côté des Ziele : sans texte, la porte n'est pas appelée — « dire que
  // c'est insuffisant » n'a de sens qu'« avec les choses à compléter ».
  const zurueckgeben = async () => {
    const antwort = await aufgabeUnzureichendFrage(t);
    if (!antwort || !antwort.ok || !clean(antwort.text)) return;
    await setStatus("unzureichend", { nachbesserung: antwort.text });
  };
  // 29.09.2026 — D2 : le blocage passe par sa boîte, comme le renvoi. Sans
  // texte, la porte n'est pas appelée : on n'arrête pas une tâche en silence.
  const blockieren = async () => {
    const antwort = await aufgabeBlockierenFrage(t);
    if (!antwort || !antwort.ok || !clean(antwort.text)) return;
    await setStatus("blockiert", { blockGrund: antwort.text });
  };
  // Bloc 26 : les SOUS-TÂCHES s'éditent sur place (todoSpeichern préserve le reste).
  const unterSpeichern = async (geste) => {
    try { await ko.todoSpeichern(geste); }   // PR-gf-c-05 (rev-koordination 1111) : un geste par élément, appliqué par la porte à la tâche relue   // 11.11.2026 (mod-koordination 11) : le champ changé, pas la tâche entière d'un écran peut-être périmé
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 04.09.2026 (18 h 15/18 h 20), ronde FORMATAGE — PROPRIETAIRE : « ALLE AUFGABEN,
  // redesign, c'est grossier » puis « là où il y a les dates, il y a trop
  // d'espace ». La tâche n'est plus une CARTE de six étages : c'est UNE LIGNE
  // de la maison (`.drow`) — jeton d'état à largeur fixe à gauche (`.w150
  // .dchip > .wchip`, le patron de Fahrgemeinschaft), titre gras qui replie,
  // sous-ligne `.fns.drow-sub` qui porte la source · la Frist (compacte, via
  // `dateLabel`) · la personne · la priorité, puis les actions à droite.
  // Aucune colonne de grille pour la date : elle vit dans la sous-ligne.
  const wf = WCHIP_FARBE[st.farbe] || "slate";
  const meta = [
    tt(q.label) + (t.zugewiesenVon ? " · " + tt("von") + " " + rolleLabel(t.zugewiesenVon) : ""),
    t.deadline ? "📅 " + tagLbl(t.deadline) : null,
    t.besitzerName ? "👤 " + t.besitzerName : null,
    (t.mitwirkende || []).length > 0
      ? "👥 " + (t.mitwirkende || []).map((m) => (m && (m.name || m))).join(", ") : null,
    tt(prioInfo(t.prioritaet).label),
  ].filter(Boolean).join(" · ");
  return (
    <div data-anker="chefin-aufgabe-pruefen" data-id={t.id} className={"taa-zeile kf-item " + st.farbe}>
      <div className="drow taa-row">
        <span className="w150 dchip"><span className={"wchip " + wf}>{tt(st.label)}</span></span>
        <span className="grow">
          <b className="taa-t">{q.ic} {aufgabeLesbar(t.titel)}</b>
          <span className="fns drow-sub">{meta}</span>
        </span>
        <span className="taa-marken">
          {ueber && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
          {t.prioritaet === "kritisch" &&
            <span className="kf-chip rot">{tt(prioInfo(t.prioritaet).label)}</span>}
          {t.status === "geprueft" && t.geprueftVon &&
            <span className="kf-chip gruen" title={t.geprueftAm}>🔎 {t.geprueftVon}</span>}
        </span>
      </div>
      {/* Bloc 26 : pièces jointes — chargées à la demande (DateiLink). */}
      {(t.dateien || []).length > 0 &&
        <div className="fns taa-det">
          {(t.dateien || []).map((d) => <DateiLink key={d.dateiId} dateiId={d.dateiId} name={d.name} />)}
        </div>}
      {t.beschreibung && <div className="kf-item-g td-detail-text">{aufgabeLesbar(t.beschreibung)}</div>}
      {/* 04.09.2026 (20 h 00) — CE QUI RESTE À FAIRE reste sous les yeux tant
          que la tâche est rendue : le poseur relit sa propre consigne, et
          l'Überwachung ne demande pas deux fois la même chose. */}
      {t.status === "unzureichend" && t.nachbesserung &&
        <div className="hint orange">↩ {tt("Nachzubessern")}: {aufgabeLesbar(t.nachbesserung)}</div>}
      {/* 29.09.2026 — D2 : le motif du blocage se lit LÀ OÙ la tâche est
          arrêtée, comme la consigne de nachbesserung se lit là où elle est
          rendue. Une tâche « blockiert » sans son motif sous les yeux du
          poseur, c'est le même écran muet, un cran plus tôt dans le cycle. */}
      {t.status === "blockiert" && t.blockGrund &&
        <div className="hint orange">⛔ {tt("Blockiert weil")}: {aufgabeLesbar(t.blockGrund)}</div>}
      {/* Bloc 26 : la checklist des sous-tâches, cochable sur place. */}
      {((t.unteraufgaben || []).length > 0) &&
        <div className="fns taa-det taa-unter">
          {(t.unteraufgaben || []).map((u) => (
            <label key={u.id} className="chk taa-chk">
              <input type="checkbox" checked={!!u.erledigt}
                onChange={() => unterSpeichern(aufgabeUnterKreuz(t, u))} />{/* PR-gf-c-05 (rev-koordination 1111) : le geste, pas la liste */}

              {" "}{u.erledigt ? <s>{u.titel}</s> : u.titel}
            </label>))}
        </div>}
      {/* Bloc 26 : le dernier pas de l'HISTORIQUE de statut, visible. */}
      {(t.statusVerlauf || []).length > 0 && (() => {
        const l = t.statusVerlauf[t.statusVerlauf.length - 1];
        return <div className="fns">🕓 {tt(statusInfo(l.von).label)} → {tt(statusInfo(l.nach).label)}
          {l.wer ? ` · ${l.wer}` : ""} · {berlinZeit(l.ts)}</div>;   // 11.11.2026 (mod-koordination 03) : l'heure de BERLIN, comme le BerichtLeser (BUGS-947 S139-5) — plus le tampon UTC brut
      })()}
      <div className="kf-lt-akt taa-akt no-print">
        {/* 17.09.2026 — `blockiert` sort de cette garde : la reprise d'une tâche
            bloquée a son propre mot, « Weiter », deux lignes plus bas. Les deux
            boutons portaient le même ▶ et posaient le même `in_arbeit`, côte à
            côte, et la fiche `teamleiter-aufgabe-statut` sépare pourtant leurs
            domaines en toutes lettres (« In Bearbeitung » offen→in_arbeit,
            « Weiter » blockiert→in_arbeit). Un mot par geste. */}
        {/* BUGS-947 JOSAN-V2-F15 — `storniert` manquait a cette garde. La boite
            de stornierung promet en toutes lettres qu'une tache stornee ne se
            rouvre pas sur cet ecran ; ce bouton la rouvrait. */}
        {t.status !== "in_arbeit" && t.status !== "erledigt" && t.status !== "geprueft" &&
          t.status !== "blockiert" && t.status !== "storniert" &&
          <button className="btn-ghost sm" onClick={() => setStatus("in_arbeit")}>▶ {tt("In Bearbeitung")}</button>}
        {["offen", "zugewiesen", "in_arbeit"].includes(t.status) &&
          <button className="btn-ghost sm" onClick={blockieren}>⛔ {tt("Blockiert")}</button>}
        {t.status === "blockiert" &&
          <button className="btn-ghost sm" onClick={() => setStatus("in_arbeit")}>▶ {tt("Weiter")}</button>}
        {t.status !== "erledigt" && t.status !== "geprueft" && t.status !== "storniert" &&
          <button className="btn-ghost sm" onClick={() => setStatus("erledigt")}>✓ {tt("Erledigt")}</button>}
        {/* Bloc 26 : la VALIDATION FINALE — erledigt → geprüft, avec prüfer.
            04.09.2026 (20 h 00), PROPRIETAIRE : « le même cycle de suivi ». Une
            tâche rendue « erledigt » est une RÜCKMELDUNG ; celui qui l'a
            donnée a donc DEUX réponses, pas une : clore, ou rendre AVEC ce
            qui reste à faire. « Wieder öffnen » restait le seul retour, et il
            efface la Rückmeldung sans dire pourquoi ni quoi compléter. */}
        {t.status === "erledigt" && <>
          <button className="btn-ghost sm" data-anker="teamleiter-aufgabe-pruefung" onClick={() => setStatus("geprueft")}>✓ {tt("Abschließen (geprüft)")}</button>
          <button className="btn-ghost sm" onClick={zurueckgeben}>↩ {tt("Unzureichend")}</button>
          <button className="btn-ghost sm" onClick={() => setStatus("offen")}>↺ {tt("Wieder öffnen")}</button>
        </>}
        {/* Rendue à compléter : le porteur remeldera. Le poseur, lui, peut
            toujours clore ou rouvrir — une décision reste révisable. */}
        {t.status === "unzureichend" &&
          <button className="btn-ghost sm" onClick={() => setStatus("geprueft")}>✓ {tt("Abschließen (geprüft)")}</button>}
        {t.status !== "storniert" && t.status !== "geprueft" &&
          <button className="btn-ghost sm" onClick={async () => {
            // 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-21). « Rien du tout,
            // et aucun bouton de cet écran ne ramène depuis `storniert` :
            // statut sans issue. » L'irréversible est ici une vérité D'ÉCRAN,
            // pas de base — la boîte doit le dire tel quel, sans promettre plus.
            if (!await frage({
              titel: tt("Aufgabe stornieren?"),
              text: t.titel || "",
              details: tt("Eine stornierte Aufgabe kann auf diesem Bildschirm nicht wieder geöffnet werden."),
              gefahr: true,
              okLabel: tt("Ja, stornieren"),
            })) return;
            setStatus("storniert");
          }}>✕ {tt("Stornieren")}</button>}
        {/* 04.09.2026 — R6 · LE VALIDATEUR RÉCUPÈRE SON GESTE DE RETOUR.
            (audit ENTSCHEIDUNGEN-OHNE-RUECKWEG l.169/l.285 : « AUCUN retour
            pour le validateur — les cinq gardes ci-dessus excluent toutes
            `geprueft` ; il ne reste que le 🗑 ». Une Endabnahme posée par
            erreur ne se défaisait donc que par la SUPPRESSION de la tâche.)
            Le motif est devant le geste, comme partout où l'on défait. */}
        {t.status === "geprueft" && (pruefungOffen
          ? <>
            {/* 04.09.2026 — AUDIT DES CHAMPS, fautes (b) + (e). `maxWidth:180`
                plafonnait un motif à ~15 caractères visibles ; et le
                placeholder, seule étiquette, disparaît à la frappe. Le modèle
                du territoire est notation/StellungnahmeBereich:258. */}
            <input className="inp sm w-text" aria-label={tt("Begründung")} placeholder={tt("Begründung")}
              value={pruefGrund} onChange={(e) => setPruefGrund(e.target.value)} />
            <button className="btn-ghost sm" disabled={!pruefGrund.trim()}
              onClick={() => pruefungAufheben()} data-anker="koordination.koordination.todo-pruefung-aufheben" data-koordination-key={t.id}>↺ {tt("Prüfung")}</button>
            <button className="linkbtn" onClick={() => setPruefungOffen(false)}>{tt("Abbrechen")}</button>
          </>
          : <button className="btn-ghost sm" onClick={() => setPruefungOffen(true)}>
              ↺ {tt("Prüfung")}</button>)}
        <input className="inp sm w-text" aria-label={tt("+ Unteraufgabe")}
          placeholder={tt("+ Unteraufgabe")} value={neuUnter}
          onChange={(e) => setNeuUnter(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && neuUnter.trim()) {
            unterSpeichern(aufgabeUnterDazu(t, neuUnter)); setNeuUnter(""); } }} />
        {/* Bloc 26 : commentaires — le fil nachrichten existant, ouvert ici. */}
        <button className="btn-ghost sm" onClick={() => setMsgOpen((o) => !o)} data-anker="teamleiter-aufgabe-kommentare" data-id={t.id}>
          💬 {tt("Kommentare")}{(t.nachrichten || []).length > 0 ? ` (${(t.nachrichten || []).length})` : ""}</button>
        {/* Bloc 26 : une pièce jointe s'ajoute aussi sur une tâche existante. */}
        <label className="btn-ghost sm taa-anhang">📎 {tt("Anhang")}
          <input type="file" accept="image/*,application/pdf" className="taa-datei-in"
            onChange={async (e) => {
              const file = e.target.files && e.target.files[0];
              if (!file) return;
              try {
                const { prepFile, saveFile } = await import("../../../lib/files.js");
                const bereit = await prepFile(file, 1400);
                const id = "todo-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
                await saveFile(id, bereit);
                await ko.todoSpeichern(aufgabeDateiDazu(t, { dateiId: id, name: file.name }));   // PR-gf-c-05 : le geste, pas la liste
              } catch (err) { toast && toast(tt(err.message), "err"); }
            }} /></label>
        {/* 03.09 (midi) : meme corbeille que TodoEcke — la tache est nommee, le
            delegant est annonce, et l erreur d un second clic se dit au lieu de
            remonter nue. */}
        <button data-anker="teamleiter-aufgabe-loeschen" data-id={t.id} className="linkbtn" aria-label={tt("Löschen")} onClick={async () => {
          try { await aufgabeLoeschenMitFrage(t, (grund) => ko.todoLoeschen(t.id, grund)); }
          catch (err) { toast && toast(tt(err.message), "err"); } }}>🗑</button>
      </div>
      {msgOpen &&
        <div className="td-thread">
          {(t.nachrichten || []).map((n) => (
            <div key={n.id} className="td-msg">
              <b>{rolleLabel(n.von)}:</b> <span>{n.text}</span>
              <em className="fns"> · {tagLbl(n.ts)}</em>
            </div>
          ))}
          <div className="td-msg-in no-print">
            <input className="inp" data-anker="koordination.koordination.todo-nachricht" data-koordination-key={t.id} placeholder={tt("Kommentar …")} value={msgText}
              onChange={(e) => setMsgText(e.target.value)}
              onKeyDown={async (e) => { if (e.key === "Enter" && msgText.trim() && !msgBusy.current) {
                // BUGS-947 S142-7 — DEUX ENTREE, DEUX COMMENTAIRES. Aucune
                // garde d'occupation, et `msgText` n'etait vide qu'APRES
                // l'await : une seconde frappe pendant que l'ecriture vole
                // repartait avec le MEME texte et posait le commentaire une
                // deuxieme fois. La garde est un `ref`, pas un etat : elle doit
                // valoir dans le meme tour que la frappe, sans attendre un
                // rendu. Elle retombe dans un `finally`, donc meme sur un
                // refus — sinon un echec lierait la main pour toujours.
                msgBusy.current = true;
                try { await ko.todoNachricht({ id: t.id, von: akteur, text: msgText }); setMsgText(""); }
                catch (err) { toast && toast(tt(err.message), "err"); }
                finally { msgBusy.current = false; } } }} />
          </div>
        </div>}
    </div>
  );
}

/** `startRolle` — le filtre Abteilung POSÉ D'AVANCE par la ligne cliquée dans
 *  « ÜBERWACHUNG — ALLE ABTEILUNGEN » (audit C-16). Vide = tout, comme avant.
 *
 *  Exporté (04.09.2026, ronde FORMATAGE) pour que le banc RENDE cet écran avec
 *  un `ko` fictif — la mise en page est un fait d'écran, pas de source. */
export function AlleAufgaben({ ko, toast, akteur, startRolle = "" }) {
  const [form, setForm] = useState(null);
  // 04.09.2026 — audit C-16 : l'écran s'ouvre DÉJÀ filtré sur l'Abteilung
  // qu'on venait de regarder. Le `select` reste libre : c'est une valeur de
  // départ, pas une contrainte.
  const [fRolle, setFRolle] = useState(startRolle || "");
  const [fStatus, setFStatus] = useState("");
  // Bloc 26 : les six filtres de la mission — Mitarbeiter, service, statut,
  // priorité, date (création) et échéance.
  const [fPrio, setFPrio] = useState("");
  const [fPerson, setFPerson] = useState("");
  const [fFristVon, setFFristVon] = useState("");
  const [fFristBis, setFFristBis] = useState("");
  const [fVon, setFVon] = useState("");
  // 04.09.2026, ronde FORMATAGE — la barre de filtres nommée par Proprietaire porte
  // aussi la SOURCE (`quelle`, un filtre que `todosFiltern` accepte déjà) et
  // une recherche libre sur le titre. Rien d'autre n'a bougé.
  const [fQuelle, setFQuelle] = useState("");
  const [fSuche, setFSuche] = useState(""); const [fUeber, setFUeber] = useState(false);
  const [ansicht, setAnsicht] = useState("liste");   // liste | kalender (Frist de tous les profils)
  const [monat, setMonat] = useState(() => ({ jahr: new Date().getFullYear(), monat: new Date().getMonth() }));
  const [selIso, setSelIso] = useState(null);
  const gefiltert = useMemo(() => {
    const l = todosFiltern(ko.todos, { rolle: fRolle, status: fStatus, quelle: fQuelle,
      prioritaet: fPrio, person: fPerson, fristVon: fFristVon, fristBis: fFristBis, vonDatum: fVon });
    const s = clean(fSuche).toLowerCase();
    return nurUeberfaellige(s ? l.filter((t) => (clean(t.titel) + " " + clean(t.beschreibung)).toLowerCase().includes(s)) : l, fUeber);
  }, [ko.todos, fRolle, fStatus, fQuelle, fPrio, fPerson, fFristVon, fFristBis, fVon, fSuche, fUeber]);
  const gruppen = useMemo(() => todosNachRolle(gefiltert), [gefiltert]);
  const [filterAuf, setFilterAuf] = useState(true); /* téléphone : filtres ouverts, comme le 17.12. (Chef, 25.12.) ; le bouton les plie */ const filterAktiv = !!(fRolle || fStatus || fQuelle || fPrio || fPerson || fFristVon || fFristBis || fVon || fSuche || fUeber);
  const filterLeeren = () => {
    setFRolle(""); setFStatus(""); setFQuelle(""); setFPrio(""); setFPerson("");
    setFFristVon(""); setFFristBis(""); setFVon(""); setFSuche(""); setFUeber(false);
  };
  // Une tuile POSE son filtre, et le retire si elle le portait déjà.
  // 11.11.2026 (mod-koordination 12) : « überfällig » ne pose plus « Frist bis = heute » ; il a son propre drapeau.
  const kpiAktiv = (k) => (k.feld === "status" ? fStatus === k.wert
    : k.feld === "prioritaet" ? fPrio === k.wert : fUeber);
  const kpiSchalten = (k) => {
    const an = kpiAktiv(k);
    if (k.feld === "status") setFStatus(an ? "" : k.wert);
    else if (k.feld === "prioritaet") setFPrio(an ? "" : k.wert);
    else setFUeber(!an);
  };
  // Calendrier des Frist de TOUS les profils (filtrés) — Wortlaut 18.07.
  const kal = useMemo(() => todosKalender(gefiltert, monat), [gefiltert, monat]);
  const tagListe = useMemo(() => (selIso
    ? todosAmTag(gefiltert, selIso)
    : []), [gefiltert, selIso]);
  const tz = todoZusammenfassung(ko.todos); const aufGelesen = ko.gelesen !== false;   // N2 13.12 : useKoordination dit `gelesen` (false = première lecture pas revenue ou lecture TOMBÉE) — alors « — », jamais « 0 offen »
  // 23.09.2026 (Gate Sweep ⑦) — LA CLEF DE CET ENVOI. Frappée au premier
  // clic, gardée tant que l'envoi n'a pas réussi : un double clic repart
  // avec la MÊME clef et la porte rend la pièce déjà née ; après un succès
  // elle retombe, et le prochain formulaire est une pièce neuve.
  const rufRef = useRef(null);
  const ruf = () => (rufRef.current = rufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const save = async (t) => {
    try {
      const r = await ko.todoSpeichern(t && t.id ? t : { ...t, clientRequestId: ruf() });
      rufRef.current = null;
      glockeToast(toast, r, "✓ " + tt("Aufgabe zugewiesen"), tt);   // AUDIT A1 : la cloche tombée se dit (planSenden.js:944-948)
    }
    catch (e) { toast && toast(tt(e.message), "err"); throw e; }
  };
  return (
    <div data-anker="todosall" className="kf-lt ko-schirm ko-aufgaben">
      <section className="sec" data-anker="teamleiter-aufgabe-statut">
        {/* 04.09.2026 (18 h 15), PROPRIETAIRE — « ALLE AUFGABEN : redesign, c'est
            grossier ». L'en-tête de la maison : l'icône, le titre, UN jeton de
            compte, puis les actions dans `.sec-act` (jamais une marge écrite à
            la main). Le compte est celui de TOUTES les tâches, comme avant. */}
        <div className="sec-h"><span className="sec-n">{secIkone("📋")}</span>
          <span className="sec-t">{tt("ALLE AUFGABEN — ALLE ABTEILUNGEN")}</span>
          <span className={"kf-chip " + (tz.ueberfaellig > 0 ? "rot" : "orange")}>
            {aufGelesen ? tz.offen : "—"} {tt("offen")} · {aufGelesen ? tz.ueberfaellig : "—"} {tt("überfällig")}</span>
          <div className="sec-act taa-kopf-akt no-print">
            <div className="td-seg">
              <button className={ansicht === "kalender" ? "on" : ""} onClick={() => setAnsicht("kalender")}>📅 {tt("Kalender")}</button>
              <button className={ansicht === "liste" ? "on" : ""} onClick={() => { setAnsicht("liste"); setSelIso(null); }}>≣ {tt("Liste")}</button>
            </div>
            {filterAktiv && <button className="btn-ghost sm" onClick={filterLeeren}>✕ {tt("Filter zurücksetzen")}</button>}
            {!form && <button data-anker="teamleiter-aufgabe-zuweisen" className="btn-ghost sm"
              onClick={() => setForm({ ...LEER_TODO })}>＋ {tt("Aufgabe zuweisen")}</button>}
          </div>
        </div>
        <div className="sec-b">
          {/* Les quatre tuiles de la maison : l'étiquette en petites capitales
              AU-DESSUS, le chiffre seul sur sa ligne, la sous-ligne grise en
              dessous. Chacune POSE son filtre — au clic et au clavier. */}
          {!aufGelesen && !ko.laedt && <div className="warnrow" role="alert" data-anker="koordination.aufgaben-nicht-gelesen">{tt("Aufgaben nicht gelesen — die Liste konnte nicht geladen werden. Die Zahlen sind nicht gemessen.")}</div>}{/* N2 13.12 */}<div className="kpis taa-kpis">
            {TAA_KPIS.map((k) => {
              const an = kpiAktiv(k);
              return (
                <div key={k.id} className={"kpi taa-kpi klickbar" + (an ? " taa-kpi-an" : "")}
                  data-anker={k.id === "ueberfaellig" ? "teamleiter-eskalation-aufgabe-fallige" : undefined} aria-pressed={an} title={tt("Filter setzen")} {...klickbar(() => kpiSchalten(k))}>
                  <div className={"ka " + k.farbe} />
                  <div className="kl">{tt(k.label)}</div>
                  <div className="kv">{aufGelesen ? tz[k.id] : "—"}</div>
                  <div className="fns kpi-sub">
                    {aufGelesen ? <>{tz.gesamt ? prozent((tz[k.id] / tz.gesamt) * 100) : "—"} {tt("von")} {tz.gesamt}</> : tt(ko.laedt ? "Wird geladen …" : "nicht gelesen")}
                  </div>
                </div>
              );
            })}
          </div>
          {form && <AufgabeFormular start={form} onSave={save} onClose={() => setForm(null)} akteur={akteur} toast={toast} />}
          {/* UNE rangée de filtres qui replie ; chaque champ porte son étiquette
              VISIBLE (`.lbl`) et une largeur nommée. Les dates gardent la
              largeur d'une date (`.w-datum`) — Proprietaire, 18 h 20. */}
          <div className="taa-filter no-print" data-tel-filter="" data-zu={filterAuf ? undefined : ""}><FilterKnopf auf={filterAuf} setAuf={setFilterAuf} gesetzt={[fRolle, fStatus, fQuelle, fPrio, fPerson, fFristVon, fFristBis, fVon].filter(Boolean).length} anker="koordination.aufgaben-filter" />
            <div className="taa-f"><span className="lbl">{tt("Abteilung")}</span>
              <JosanWahl className="inp sm" aria-label={tt("Abteilung")} value={fRolle} onChange={(e) => setFRolle(e.target.value)}>
                <option value="">{tt("alle Abteilungen")}</option>
                {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
              </JosanWahl></div>
            <div className="taa-f"><span className="lbl">{tt("Status")}</span>
              <JosanWahl className="inp sm" aria-label={tt("Status")} value={fStatus} onChange={(e) => setFStatus(e.target.value)}>
                <option value="">{tt("alle Status")}</option>
                {TODO_STATUS.map((s) => <option key={s} value={s}>{tt(statusInfo(s).label)}</option>)}
              </JosanWahl></div>
            <div className="taa-f"><span className="lbl">{tt("Quelle")}</span>
              <JosanWahl className="inp sm" aria-label={tt("Quelle")} value={fQuelle} onChange={(e) => setFQuelle(e.target.value)}>
                <option value="">{tt("alle Quellen")}</option>
                {TODO_QUELLE.map((q) => <option key={q} value={q}>{tt(quelleInfo(q).label)}</option>)}
              </JosanWahl></div>
            {/* Bloc 26 : priorité, Mitarbeiter, échéance (von–bis), date. */}
            <div className="taa-f"><span className="lbl">{tt("Priorität")}</span>
              <JosanWahl className="inp sm" aria-label={tt("Priorität")} value={fPrio} onChange={(e) => setFPrio(e.target.value)}>
                <option value="">{tt("alle Prioritäten")}</option>
                {TODO_PRIO.map((p) => <option key={p} value={p}>{tt(prioInfo(p).label)}</option>)}
              </JosanWahl></div>
            <div className="taa-f"><span className="lbl">{tt("Mitarbeiter")}</span>
              <input className="inp sm w-kurz" aria-label={tt("Mitarbeiter")} placeholder={tt("Mitarbeiter …")}
                value={fPerson} onChange={(e) => setFPerson(e.target.value)} /></div>
            <div className="taa-f wide"><span className="lbl">{tt("Suche")}</span>
              <FilterSuche label={tt("Suche")} platzhalter={tt("Titel oder Beschreibung …")}   /* SUCHE-MODULE : le filtre garde sa fonction, il prend le dessin de la barre */
                wert={fSuche} setzen={setFSuche} /></div>
            <div className="taa-f taa-f-datum"><span className="lbl">{tt("Frist von")}</span>
              <DatumFeld className="inp w-datum" aria-label={tt("Frist von")} value={fFristVon}
                onChange={(e) => setFFristVon(e.target.value)} /></div>
            <div className="taa-f taa-f-datum"><span className="lbl">{tt("Frist bis")}</span>
              <DatumFeld className="inp w-datum" aria-label={tt("Frist bis")} value={fFristBis}
                onChange={(e) => setFFristBis(e.target.value)} /></div>
            <div className="taa-f taa-f-datum"><span className="lbl">{tt("erstellt ab")}</span>
              <DatumFeld className="inp w-datum" aria-label={tt("erstellt ab")} value={fVon}
                onChange={(e) => setFVon(e.target.value)} /></div>
          </div>
          {ansicht === "kalender" &&
            <Kalender kal={kal} selIso={selIso} onPick={setSelIso}
              onNav={(delta) => { setMonat((m) => monatVerschieben(m.jahr, m.monat, delta)); setSelIso(null); }} />}
          {ansicht === "liste" && !gruppen.length &&
            <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
              <span className="empty-ic" aria-hidden="true">📋</span>
              {filterAktiv
                ? tt("Keine Aufgabe passt zu diesen Filtern — Filter zurücksetzen, um alles zu sehen.")
                : tt("Keine Aufgaben.")}
            </div></LeerOderFehlerSchalter>}
        </div>
      </section>

      {ansicht === "kalender" && selIso &&
        <section className="sec">
          <div className="sec-h"><span className="sec-n">•</span>
            <span className="sec-t">{tt("Aufgaben am")} {tagLbl(selIso)} ({zahlOderStrich(tagListe.length, QUELLE.aufgaben)})</span>
            <span className="grow" />
            <button className="btn-ghost sm no-print" onClick={() => setSelIso(null)}>✕ {tt("Filter")}</button>
          </div>
          <div className="sec-b">
            {!tagListe.length &&
              <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
                <span className="empty-ic" aria-hidden="true">📅</span>
                {tt("Keine Aufgabe an diesem Tag.")}
              </div></LeerOderFehlerSchalter>}
            <div className="kf-liste">
              {tagListe.map((t) => (
                <div key={t.id} className="taa-tagzeile">
                  <div className="fns">{abteilungIc(t.besitzerRolle)} {rolleLabel(t.besitzerRolle)}</div>
                  <AufgabeZeile t={t} ko={ko} toast={toast} akteur={akteur} />
                </div>
              ))}
            </div>
          </div>
        </section>}

      {/* Une Abteilung = UN bloc `.kf-item` : son icône, son nom, ses jetons de
          compte — et rien qui promette une colonne vide. Le filet de gauche
          dit l'état du bloc (rouge s'il traîne, vert si tout est fait). */}
      {ansicht === "liste" && gruppen.length > 0 &&
        <div className="kf-liste taa-gruppen">
          {gruppen.map((g) => (
            <div key={g.rolle}
              className={"kf-item taa-gruppe " + (g.ueberfaellig > 0 ? "rot" : g.offen > 0 ? "orange" : "gruen")}>
              <div className="kf-item-h">
                <span className="taa-gruppe-ic" aria-hidden="true">{abteilungIc(g.rolle)}</span>
                <b className="kf-item-t">{rolleLabel(g.rolle)}</b>
                <span className="grow" />
                <span className="kf-chip grau">{g.liste.length} {tt("Aufgaben")}</span>
                {g.offen > 0 && <span className="kf-chip orange">{g.offen} {tt("offen")}</span>}
                {g.ueberfaellig > 0 && <span className="kf-chip rot">{g.ueberfaellig} {tt("überfällig")}</span>}
                {g.offen === 0 && <span className="kf-chip gruen">{tt("alle erledigt")}</span>}
              </div>
              <div className="taa-zeilen">
                {g.liste.map((t) => <AufgabeZeile key={t.id} t={t} ko={ko} toast={toast} akteur={akteur} />)}
              </div>
            </div>
          ))}
        </div>}
    </div>
  );
}

// ============================================================
//  ③ Ziele — Tages-/Wochenziele (« erreicht ? »)
// ============================================================
const LEER_ZIEL = { periode: "tag", datum: isoDay(new Date()), titel: "", beschreibung: "", rolle: "" };

// ------------------------------------------------------------
//  04.09.2026 (19 h 55) · PROPRIETAIRE — LA PRÜFUNG DE CELUI QUI A POSÉ.
//  « Ensuite celui qui a fixé le Ziel doit pouvoir prüfen et complètement
//  abschließen, ou dire que c'est insuffisant, avec les choses à compléter. »
//
//  Les deux boîtes vivent ICI, exportées et hors du `onClick`, pour la raison
//  écrite en tête de `aufgabeLoeschenMitFrage` (todo/TodoEcke.jsx) : une règle
//  qui n'est pas atteignable ne se met pas à l'épreuve. Le banc vérifie qu'un
//  renvoi SANS texte n'appelle jamais la porte — c'est la moitié utile de
//  « avec les choses à compléter ».
// ------------------------------------------------------------
export function zielAbschliessenFrage(z) {
  return frage({
    titel: tt("Ziel abschließen?"),
    text: (z && z.titel) || "",
    details: tt("Das Ziel gilt danach als erreicht. Die Abteilung wird benachrichtigt."),
    gefahr: false,
    okLabel: tt("Ja, abschließen"),
  });
}

export function zielUnzureichendFrage(z) {
  return frage({
    titel: tt("Ziel zurückgeben?"),
    text: (z && z.titel) || "",
    details: tt("Die Abteilung erhält das Ziel zurück, zusammen mit dem, was noch fehlt."),
    eingabe: { label: tt("Was ist nachzubessern?"), pflicht: true, mehrzeilig: true,
      platzhalter: tt("Was fehlt noch?") },
    gefahr: false,
    okLabel: tt("Zurückgeben"),
  });
}

/** Le bloc d'une période, côté POSEUR. Exporté depuis le 04.09 (19 h 55) pour
 *  que le banc le RENDE au lieu de lire son texte : « deux boutons sur un Ziel
 *  gemeldet » est une promesse d'écran, elle se mesure à l'écran. Il reçoit ses
 *  Ziele au lieu de les chercher — même patron que `MeineZieleTafel`. */
// R3.3 · 27.10.2026 — LA CORBEILLE D'UN ZIEL NE DISAIT RIEN. Le `loeschen`
// n'était ni attendu ni rattrapé : un refus de la porte (QM ou tout profil en
// lecture seule sur `ziele`, Ziel déjà effacé ailleurs) devenait un rejet non
// capturé — aucun toast, la liste inchangée, le bouton « sans effet ». Le
// geste vit ici, exporté, pour que le banc le mette à l'épreuve.
// 23.09.2026 (Gate Sweep ⑤) — et le MOTIF, que la porte exige : ce qui était
// visé part, la raison reste.
export async function zielLoeschenMitFrage(z, tor, toast = null) {
  // La porte, enveloppée : son verdict (succès ou refus) devient un toast,
  // jamais un rejet qui se perd.
  let lauf = null;
  const loeschen = (id, grund) => (lauf = Promise.resolve().then(() => tor(id, grund)).then(
    () => { toast && toast("✓ " + tt("Ziel gelöscht")); return true; },
    (e) => { toast && toast(tt(e && e.message ? e.message : String(e)), "err"); return false; }));
  const a = await frage({
    titel: tt("Ziel löschen?"),
    text: z.titel || "",
    details: tt("Das Ziel wird endgültig entfernt — auch das, was daran schon erreicht war."),
    gefahr: true,
    okLabel: tt("OK, löschen"),
    eingabe: { label: tt("Grund der Löschung (Pflicht)"), pflicht: true },
  });
  if (!a || !a.ok) return;
  loeschen(z.id, a.text);
  return lauf;
}

export function ZielBlock({ titel, ziele, p, setStatus, loeschen, abschliessen, zurueckgeben, toast = null,
  // Le repli vaut `ZIEL_POSEUR_STANDARD` : un Ziel sans `gesetztVon` est réputé
  // posé par le teamleiter, donc le montage le plus pauvre garde ses boutons.
  akteur = "teamleiter" }) {
  return (
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("🎯")}</span>
        <span className="sec-t">{tt(titel)} (<GeleseneZahl n={zahlOderStrich(ziele.length, QUELLE.aufgaben)} quelle={KOORD_KEY} />)</span>
        <span className="grow" />
        {p.quote != null && <span className={"kf-chip " + (p.quote >= 100 ? "gruen" : p.quote >= 50 ? "orange" : "rot")}>{p.erreicht}/{p.gesamt} · {p.quote}%</span>}
      </div>
      <div className="sec-b">
        {!ziele.length &&
          <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
            <span className="empty-ic" aria-hidden="true">🎯</span>
            {tt("Noch keine Ziele in diesem Zeitraum.")}
          </div></LeerOderFehlerSchalter>}
        <div className="kf-liste">
          {ziele.map((z) => {
            const si = zielStatusInfo(z.status);
            // Le VERDICT (prüfen, erreicht, verfehlt, offen) appartient à qui a
            // posé le Ziel, ou plus haut : c'est la condition que les fiches
            // `teamleiter-ziel-pruefung` et `teamleiter-ziel-verdict-manuel`
            // nomment. La corbeille, elle, n'a jamais eu de garde de rôle (sa
            // propre fiche le dit) : elle reste offerte telle quelle.
            const darfUrteilen = darfZielPruefen(z, akteur);
            return (
              <div key={z.id} className={"kf-item " + si.farbe} data-id={z.id}>
                <div className="kf-item-h">
                  <b className="kf-item-t">{si.ic} {z.titel}</b>
                  <span className="grow" />
                  {z.rolle && <span className="kf-chip grau">{rolleLabel(z.rolle)}</span>}{!z.rolle && z.an && <span className="kf-chip grau">{tt(zielAdresseLabel(z))}</span>}
                  <span className={"kf-chip " + si.farbe}>{tt(si.label)}</span>
                </div>
                {z.beschreibung && <div className="kf-item-g td-detail-text">{aufgabeLesbar(z.beschreibung)}</div>}
                {/* 04.09.2026 (19 h 55) — CE QUE L'ABTEILUNG A RÉPONDU. Sans sa
                    note sous les yeux, « prüfen » se ferait à l'aveugle. */}
                {z.status === "gemeldet" && z.gemeldetNotiz &&
                  <div className="kf-item-g">📩 {z.gemeldetNotiz}</div>}
                {/* Et ce qu'on lui a demandé de compléter, tant que c'est en
                    cours : le poseur relit sa propre consigne. */}
                {z.status === "unzureichend" && z.nachbesserung &&
                  <div className="hint orange">↩ {tt("Nachzubessern")}: {aufgabeLesbar(z.nachbesserung)}</div>}
                {/* 05.09.2026 · S74 — « erreicht am 25.09.2026, inchangé le
                    28.09 ». La ligne du Ziel disait le STATUT et jamais le
                    JOUR : la date d'atteinte ne vivait qu'au Verlauf, un
                    écran plus loin. Elle est écrite UNE fois par `zielStatus`
                    et ne se réécrit plus — elle reste donc lisible même si le
                    statut change ensuite, ce qui est la preuve demandée. */}
                <div className="kf-item-z"><span>📅 {tagLbl(z.datum)}</span>
                  {z.erreichtAm && <span className="fns">✓ {tt("erreicht am")} {tagLbl(z.erreichtAm)}</span>}</div>
                <div className="kf-lt-akt no-print" data-anker="chefin-ziel-pruefen" data-id={z.id}>
                  {/* LA PRÜFUNG — deux gestes, et ils ne s'affichent que là où
                      ils veulent dire quelque chose : quand le service a rendu
                      compte. Abschließen clôt ; Unzureichend rend l'objectif
                      AVEC ce qui manque, et la boucle recommence. */}
                  {darfUrteilen && z.status === "gemeldet" && <>
                    <button data-anker="teamleiter-ziel-pruefung" data-id={z.id} className="btn-ghost sm" onClick={() => abschliessen(z)}>✓ {tt("Abschließen")}</button>
                    <button className="btn-ghost sm" onClick={() => zurueckgeben(z)}>↩ {tt("Unzureichend")}</button>
                  </>}
                  {darfUrteilen && z.status !== "erreicht" && z.status !== "gemeldet" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "erreicht")} data-wert="erreicht">✓ {tt("erreicht")}</button>}
                  {darfUrteilen && z.status !== "verfehlt" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "verfehlt")} data-wert="verfehlt">✗ {tt("verfehlt")}</button>}
                  {darfUrteilen && z.status !== "offen" && <button className="btn-ghost sm" onClick={() => setStatus(z.id, "offen")} data-wert="offen">↺ {tt("offen")}</button>}
                  {/* 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-22 : « Rien du
                      tout »). Un Ziel est l'objectif du jour ou de la semaine
                      d'un service : il disparaît définitivement, et avec lui la
                      trace de ce qui avait été visé. Le patron est celui du 🗑
                      des Aufgaben (todo/TodoEcke.jsx:210), déjà utilisé dans ce
                      fichier l.510 — même geste, même question. */}
                  <button aria-label={tt("Löschen")} data-anker="teamleiter-ziel-loeschen" data-id={z.id} className="linkbtn" title={tt("Löschen")}
                    onClick={() => zielLoeschenMitFrage(z, loeschen, toast)}>🗑</button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ZieleTab({ ko, toast, akteur = "teamleiter", mitarbeiter = [] }) {
  // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — LA CLEF DE CET ENVOI, l'idiome
  // que ce fichier tient deja pour les taches (l.934). Frappee au premier clic
  // et gardee tant que l'envoi n'a pas reussi : un double clic, un F5 pendant
  // l'envoi ou un rejeu de la file hors-ligne repart avec la MEME clef, et la
  // porte rend l'objectif deja pose — au lieu d'en poser un second qui
  // pesait deux fois dans le taux d'atteinte de la semaine.
  const zielRufRef = useRef(null);
  const zielRuf = () => (zielRufRef.current = zielRufRef.current
    || ("r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36)));
  const [form, setForm] = useState(null);
  const heute = new Date().toISOString();
  const tagZiele = zieleDerPeriode(ko.ziele, "tag", heute);
  const wochenZiele = zieleDerPeriode(ko.ziele, "woche", heute);
  // R3.3 — ce qui attend encore un geste hors de la période courante
  // (Rückmeldung d'hier, objectif posé pour demain) : voir logic.js.
  const weitereZiele = zieleAusserhalbDerPeriode(ko.ziele, heute);
  const pTag = zielFortschritt(tagZiele);
  const pWoche = zielFortschritt(wochenZiele);

  const save = async () => {
    try {
      // 04.09.2026 (19 h 55) — le Ziel MÉMORISE SON POSEUR : c'est l'adresse
      // de la Rückmeldung que l'Abteilung fera. `akteur` est le rôle de la
      // session (App.jsx passe `drole`), jamais une personne : une cloche se
      // poste à un métier, pas à un nom.
      await ko.zielSpeichern({ ...form, titel: clean(form.titel), beschreibung: berichtText(form.beschreibung), ...zielSendung(form), gesetztVon: akteur, clientRequestId: zielRuf() });
      zielRufRef.current = null;
      toast && toast("✓ " + tt("Ziel gespeichert")); setForm(null);
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 03.09.2026 — Q7 bis : LE POINT D'APPEL SE NOMME.
  // `zielStatus` accepte `wer` depuis le matin (repository.js) et AUCUN
  // appelant ne le passait : « offen → erreicht » — la ligne que la GF relit
  // au trimestre pour juger une Abteilung — arrivait au journal sans auteur
  // explicite. On passe la PERSONNE de la session (`verlaufAkteur().name`),
  // jamais le rôle : « Teamleiter » est un rôle, pas quelqu'un (n°159), et
  // `logEreignis` remplirait de toute façon la colonne « rôle » lui-même.
  // Quand la session n'a pas de nom, on passe `null` — on n'invente pas un
  // auteur, et le repli de session (n°159) reste le dernier mot.
  const setStatus = async (id, status, extra = {}) => {
    const wer = (verlaufAkteur() && verlaufAkteur().name) || null;
    // 04.09.2026 (19 h 55) — `rolle` accompagne désormais la personne : c'est
    // le RÔLE qui ouvre la porte (le poseur, ou plus haut), et la PERSONNE qui
    // signe la ligne du Verlauf. Deux questions, deux champs — les confondre
    // ferait juger un objectif par un nom et signer une ligne par un métier.
    // BUGS-947 JOSAN-V2-F16 — le catch avalait l'erreur et rendait `undefined`,
    // donc `await setStatus(...)` resolvait toujours et le toast de succes
    // partait meme quand la porte avait refuse. On rend le verdict : true si
    // la porte a ecrit, false si elle a refuse.
    try { await ko.zielStatus({ id, status, wer, rolle: akteur, ...extra }); return true; }
    catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  // Les deux gestes de la Prüfung. Sans OUI, aucune porte n'est appelée ; et
  // un renvoi SANS texte n'existe pas — c'est « avec les choses à compléter »
  // pris au mot.
  const abschliessen = async (z) => {
    if (!await zielAbschliessenFrage(z)) return;
    if (!await setStatus(z.id, "erreicht")) return;
    toast && toast("✓ " + tt("Ziel abgeschlossen"));
  };
  const zurueckgeben = async (z) => {
    const antwort = await zielUnzureichendFrage(z);
    if (!antwort || !antwort.ok || !clean(antwort.text)) return;
    if (!await setStatus(z.id, "unzureichend", { nachbesserung: antwort.text })) return;
    toast && toast("✓ " + tt("Ziel zurückgegeben — die Abteilung wurde benachrichtigt"));
  };

  return (
    <div data-anker="ziele" className="kf-lt ko-schirm ko-ziele"><ZieleZwillingPanel ko={ko} />
      <section className="sec">
        <div className="sec-h"><span className="sec-n">＋</span>
          <span className="sec-t">{tt("ZIELE — TAG & WOCHE")}</span>
          <span className="grow" />
          {/* BUGS-947 S141-2 — `LEER_ZIEL.datum` est calcule UNE FOIS, au
              chargement du module. Un onglet laisse ouvert la nuit proposait
              donc la date de la VEILLE comme date par defaut d'un objectif
              neuf — et un objectif date d'hier naît deja hors de sa periode.
              Le champ est modifiable, mais une valeur par defaut fausse se
              valide sans qu'on la relise. Le jour se lit AU CLIC. */}
          {!form && darfSchreiben("ziele", akteur, schreibRechteAktuell()) && <button data-anker="teamleiter-ziel-anlegen" className="btn-ghost sm no-print koo-sec-btn" onClick={() => setForm({ ...LEER_ZIEL, datum: isoDay(new Date()) })}>＋ {tt("Ziel anlegen")}</button>}
        </div>
        <div className="sec-b">
          <div className="hint">{tt("Der Teamleiter sorgt dafür, dass die Tages- und Wochenziele erreicht werden — hier festhalten und abhaken.")}</div>{!darfSchreiben("ziele", akteur, schreibRechteAktuell()) && <div className="hint" data-anker="teamleiter-ziel-nur-lesen">{tt("Nur ansehen.")} {werSchreibt("ziele", schreibRechteAktuell())}</div>}
          {form && (
            <div className="kf-item blau koo-form">
              <div className="fp-form">
                <label className="lbl">{tt("Periode")}
                  <JosanWahl className="inp" value={form.periode} onChange={(e) => setForm({ ...form, periode: e.target.value })}>
                    <option value="tag">{tt("Tag")}</option><option value="woche">{tt("Woche")}</option>
                  </JosanWahl></label>
                <label className="lbl">{tt("Datum")} *
                  <DatumFeld className="inp" value={form.datum} onChange={(e) => setForm({ ...form, datum: e.target.value })} /></label>
                <label className="lbl">{tt("Abteilung (optional)")}
                  <JosanWahl className="inp" value={form.rolle} onChange={(e) => setForm({ ...form, rolle: e.target.value })}>
                    <option value="">{tt("— ohne Abteilung —")}</option><option value={ZIEL_AN_ALLE}>{tt("Alle Abteilungen")}</option>
                    {KOORD_ROLLEN.map((r) => <option key={r} value={r}>{rolleLabel(r)}</option>)}
                  </JosanWahl></label><ZielEmpfaengerWahl form={form} setForm={setForm} mitarbeiter={mitarbeiter} akteur={akteur} />
                <label className="lbl taa-breit">{tt("Titel")} *
                  <input className="inp" value={form.titel} onChange={(e) => setForm({ ...form, titel: e.target.value })} /></label>
                <label className="lbl taa-breit">{tt("Beschreibung")}
                  <textarea className="inp ta" rows={2} value={form.beschreibung} onChange={(e) => setForm({ ...form, beschreibung: e.target.value })} /></label>
              </div>
              <div className="kf-lt-akt koo-akt">
                <button className="btn-prim fp-einst-btn" onClick={save}>{tt("Speichern")}</button>
                <button className="btn-ghost sm" onClick={() => setForm(null)}>{tt("Abbrechen")}</button>
              </div>
            </div>
          )}
        </div>
      </section>
      <ZielBlock titel="TAGESZIELE HEUTE" ziele={tagZiele} p={pTag} setStatus={setStatus}
        loeschen={ko.zielLoeschen} abschliessen={abschliessen} zurueckgeben={zurueckgeben}
        akteur={akteur} toast={toast} />
      <ZielBlock titel="WOCHENZIELE" ziele={wochenZiele} p={pWoche} setStatus={setStatus}
        loeschen={ko.zielLoeschen} abschliessen={abschliessen} zurueckgeben={zurueckgeben}
        akteur={akteur} toast={toast} />
      {weitereZiele.length > 0 &&
        <ZielBlock titel="WEITERE OFFENE ZIELE (ANDERER ZEITRAUM)" ziele={weitereZiele}
          p={zielFortschritt(weitereZiele)} setStatus={setStatus}
          loeschen={ko.zielLoeschen} abschliessen={abschliessen} zurueckgeben={zurueckgeben}
          akteur={akteur} toast={toast} />}
    </div>
  );
}

// ============================================================
//  ④ Überwachung — avancée des tâches ASSIGNÉES (Organisation)
// ============================================================
// 04.09.2026 — R6 · LE RETRAIT D'UNE ORGANISATION ACCEPTÉE.
//  La garde de rôle est la RÈGLE PURE (`darfOrganisationZuruecknehmen`) — la
//  même que la porte applique, pour que l'écran et le réseau refusent la même
//  chose (A1). Le motif est saisi AVANT le geste et part avec lui : il devient
//  la colonne `grund` du Verlauf, et le texte de la cloche du porteur.
export function OrganisationRuecknahme({ todo, akteur, onZurueck }) {
  const [offen, setOffen] = useState(false);
  const [grund, setGrund] = useState("");
  if (!darfOrganisationZuruecknehmen(todo, akteur)) return null;
  if (!offen) {
    return (
      <div className="kf-lt-akt no-print">
        <button data-anker="teamleiter-aufgabe-organisation-zurueck" className="btn-ghost sm" onClick={() => setOffen(true)}>
          ↺ {tt("Organisation")}</button>
      </div>
    );
  }
  return (
    <div className="kf-lt-akt no-print">
      {/* 04.09.2026 — AUDIT DES CHAMPS, fautes (b) + (e) : idem l.449. */}
      <input className="inp sm w-text" aria-label={tt("Begründung")} placeholder={tt("Begründung")}
        value={grund} onChange={(e) => setGrund(e.target.value)} />
      {/* 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE (audit A1-24). Le bouton était déjà
          verrouillé tant que le motif manquait (§D le cite en exemple), mais
          il DÉFAIT une acceptation déjà tranchée sans rien demander. Décision
          révisable → la question, pas le mot d'irréversible. */}
      <button className="btn-ghost sm" disabled={!grund.trim()}
        onClick={async () => {
          if (!await frage({
            titel: tt("Übernahme der Organisation zurücknehmen?"),
            text: (todo && todo.titel) || "",
            details: tt("Die Aufgabe gilt danach wieder als nicht übernommen. Der/die Auftraggeber:in wird mit dem Grund benachrichtigt."),
            gefahr: true,
            okLabel: tt("Ja, Übernahme zurücknehmen"),
          })) return;
          // BUGS-947 S141-4 — on ne ferme et on ne vide que sur un SUCCES.
          if (await onZurueck(todo.id, grund) === false) return;
          setOffen(false); setGrund("");
        }}>
        ↺ {tt("Zurücknehmen")}</button>
      <button className="linkbtn" onClick={() => setOffen(false)}>{tt("Abbrechen")}</button>
    </div>
  );
}

// EXPORTÉ POUR ÊTRE MESURÉ — même raison qu'`OrganisationRuecknahme` (l.791) :
// un bloc d'écran qu'aucun banc ne peut rendre est un bloc dont personne ne
// vérifie jamais ce que la personne reçoit vraiment (audit C-16).
export function UeberwachungTab({ ko, toast, akteur = "teamleiter",
  onAbteilung = null, istErreichbar = () => false, welt = null, goto = null }) {
  const liste = useMemo(() => ueberwachung(ko.todos), [ko.todos]);
  // ============================================================
  //  29.09.2026 · D4 — LE TABLEAU PAR ABTEILUNG DEVIENT UN FILTRE DE LA FILE.
  //
  //  CE QU'IL GARDE : ses quatre colonnes de tâches et la Frist OPPOSABLE
  //  (`todoZusammenfassung`, décision 22 du 05.09), et la porte vers « ALLE
  //  AUFGABEN » filtrée sur l'Abteilung (audit C-16, 04.09). Rien n'est
  //  retiré — les retraits sont en section 8 du concept, sur ordre seulement.
  //
  //  CE QU'IL GAGNE : une cinquième colonne qui dit combien de FAITS de la
  //  file attendent cette Abteilung, et qui les montre SUR PLACE. Le
  //  propriétaire d'un fait est celui que la règle nomme (`besitzer`), pas le
  //  rôle qui porte la tâche : une tâche se délègue, le fait reste chez celui
  //  dont c'est le métier.
  //
  //  MONTÉ SANS MONDE, CE TABLEAU NE DIT PAS « ZÉRO ». Il dit qu'il n'a pas
  //  lu — `null` n'est pas `[]` (n°450), et un tiret n'est pas un compte.
  // ============================================================
  const abt = useMemo(() => abteilungsSicht(akteur, welt), [akteur, welt]);
  const [fileRolle, setFileRolle] = useState("");
  const gewaehlt = fileRolle ? abt.jeRolle.get(fileRolle) : null;
  // ============================================================
  //  04.09.2026 — RÈGLE (2) DE PROPRIETAIRE · audit C-16.
  //
  //  CE QUI ÉTAIT MESURÉ : « ÜBERWACHUNG — ALLE ABTEILUNGEN » aligne une
  //  LIGNE PAR ABTEILUNG avec quatre compteurs (offen / überfällig / kritisch
  //  / erledigt). Une ligne rouge à « 7 überfällig » ne menait nulle part : il
  //  fallait quitter l'onglet, aller dans « ALLE AUFGABEN » et reposer le
  //  filtre Abteilung à la main. Le tableau nommait un problème et laissait
  //  la personne le retrouver seule.
  //
  //  DEUX PORTES, DANS CET ORDRE :
  //   ① l'ÉCRAN OÙ CES AUFGABEN VIVENT — « ALLE AUFGABEN — ALLE ABTEILUNGEN »
  //      (vue `todosall`), le filtre Abteilung DÉJÀ POSÉ. Le chemin passe par
  //      `onAbteilung`, que le composant d'écran fabrique à partir du `goto`
  //      qu'il reçoit, et n'est proposé que si le profil a bien la vue
  //      (`istErreichbar("todosall")` — la même liste que `roles.js`
  //      DISPO_ALLOW : master, chefin et teamleiter l'ont).
  //   ② à défaut — profil sans `todosall`, ligne « — » qui n'est pas une
  //      Abteilung, ou composant monté sans `goto` — la BOÎTE DE LECTURE avec
  //      les chiffres de la ligne. `gefahr: false` explicite (sans cette clé,
  //      `FrageHost.jsx:42` peint la boîte en rouge alors qu'il n'y a RIEN à
  //      confirmer) et un seul bouton, `okLabel: tt("Schließen")`.
  // ============================================================
  const abteilungLesen = (r, z) => frage({
    titel: rolleLabel(r),
    text: tt("ÜBERWACHUNG — ALLE ABTEILUNGEN"),
    details: [
      `${tt("offen")}: ${z.offen}`,
      `${tt("überfällig")}: ${z.ueberfaellig}`,
      `${tt("kritisch")}: ${z.kritisch}`,
      `${tt("erledigt")}: ${z.erledigt}`,
      // `offen + erledigt` ne valait le total que tant que les abandonnées
      // étaient comptées « offen ». Depuis qu'elles sortent des deux colonnes,
      // le total se lit où il est écrit.
      `${tt("gesamt")}: ${z.gesamt}`,
    ].join("\n"),
    gefahr: false,
    okLabel: tt("Schließen"),
  });
  const abteilungOeffnen = (r, z) => {
    if (onAbteilung && istErreichbar("todosall") && KOORD_ROLLEN.includes(r)) {
      onAbteilung(r);
      return;
    }
    abteilungLesen(r, z);
  };
  const akzeptieren = async (id) => {
    try { await ko.todoOrganisationAkzeptieren({ id }); toast && toast("✓ " + tt("Organisation akzeptiert")); }
    catch (e) { toast && toast(tt(e.message), "err"); }
  };
  // 04.09.2026 — R6 : le geste que `repository.js:225` promettait depuis le
  // 02.09 sans que personne l'ait construit.
  // BUGS-947 S141-4 — LE MOTIF SAISI SE PERDAIT AVEC LE REFUS. Ce
  // gestionnaire attrapait l'erreur, montrait un toast et rendait
  // `undefined` : `await onZurueck(...)` resolvait donc toujours, et
  // `setOffen(false); setGrund("")` fermaient la boite en effacant le motif
  // que l'homme venait d'ecrire. Il devait le retaper de memoire, apres avoir
  // repasse la question de confirmation. Il rend son verdict.
  const zurueckziehen = async (id, grund) => {
    try {
      const r = await ko.todoOrganisationZurueckziehen({ id, wer: akteur, grund });
      glockeToast(toast, r, "✓ " + tt("Zurücknehmen"), tt);
      return true;
    } catch (e) { toast && toast(tt(e.message), "err"); return false; }
  };
  return (
    <div className="ko-schirm ko-ueberwachung">
    {/* Wortlaut 19.07 : écarts Vorschlag ≠ gesendet côté Kraftstoff — visibles
        par Teamleitung, GF & Administrator (tous ont la vue Überwachung). */}
    <KraftstoffAbweichungen toast={toast} />{ueberwachungKostenAn() && <KostenJeAbteilung istErreichbar={istErreichbar} goto={goto} drole={akteur} />/* n°1020 (22.11) : Kosten je Abteilung, lecture seule ; AUS : rien — n°1065 : drole = le profil (akteur), pour la règle des montants du Mietmaterial */}
    {/* Wortlaut #22 : Überwachung COMPLÈTE — l'état de TOUTES les Abteilungen
        d'un coup d'œil (offen / überfällig / kritisch / erledigt), pas
        seulement les tâches assignées. */}
    {(() => {
      const jetzt = new Date();
      // 17.09.2026 — CE TABLEAU COMPTAIT SES QUATRE COLONNES À LA MAIN, et il
      // rendait donc du même fait un autre compte que les tuiles d'« Alle
      // Aufgaben ». Trois torts d'un coup : une Aufgabe `geprueft` (la
      // validation FINALE) tombait dans « offen » ; une `storniert` ou une
      // `verworfen` aussi, alors qu'elles ne sont ni faites ni ouvertes ; et le
      // retard se lisait sur `deadline` au lieu de la Frist OPPOSABLE — la
      // décision 22 de Proprietaire, qui nomme expressément l'Überwachung.
      // `todoZusammenfassung` porte les trois familles et la décision 22 en un
      // seul endroit : c'est elle, l'autorité, ici comme ailleurs.
      const proRolle = new Map();
      for (const t of (ko.todos || [])) {
        const r = t.besitzerRolle || "—";
        if (!proRolle.has(r)) proRolle.set(r, []);
        proRolle.get(r).push(t);
      }
      const zeilen = [...proRolle.entries()]
        .map(([r, liste]) => [r, todoZusammenfassung(liste, jetzt)])
        .sort((a, b) => (b[1].ueberfaellig - a[1].ueberfaellig) || (b[1].offen - a[1].offen));
      return (
        <section className="sec" data-anker={D4_ANKER.abteilungen}>
          <div className="sec-h"><span className="sec-n">{secIkone("🏢")}</span>
            <span className="sec-t">{tt("ÜBERWACHUNG — ALLE ABTEILUNGEN")} ({zahlOderStrich(zeilen.length, QUELLE.aufgaben)})</span></div>
          <div className="sec-b">
            {!zeilen.length &&
              <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
                <span className="empty-ic" aria-hidden="true">🏢</span>
                {tt("Noch keine Aufgaben in den Abteilungen.")}
              </div></LeerOderFehlerSchalter>}
            {/* 05.09.2026 — SOUS 620 px, LE TABLEAU DEVIENT DES CARTES NOMMÉES
                (langue de design premium, §9.2). Cinq colonnes sur 360 px de
                large ne se lisent pas : elles poussaient la page hors de
                l'écran. Chaque cellule porte donc le libellé de sa colonne
                (`data-lbl`), le `thead` est masqué à la façon lecteur d'écran
                (clip-path, jamais `display:none`) et le cadre cesse de défiler.
                Aucune cellule n'est ajoutée, retirée ni déplacée. */}
            {zeilen.length > 0 && <div className="table-scroll ts-karten koo-tbl"><table className="tbl tbl-karten">
              <thead><tr><th>{tt("Abteilung")}</th><th className="r">{tt("offen")}</th><th className="r">{tt("überfällig")}</th><th className="r">{tt("kritisch")}</th><th className="r">{tt("erledigt")}</th><th className="r">{tt("Entscheidungen")}</th></tr></thead>
              {/* 04.09 — audit C-16 : la LIGNE ENTIÈRE s'ouvre. `klickbar()`
                  (logic.js) est la forme unique de la maison : role="button",
                  tabIndex, Enter ET Espace ; la classe `klickbar` porte le
                  curseur et le focus visible (styles.js `tr.klickbar`). */}
              <tbody>{zeilen.map(([r, z]) => (<tr key={r} className="klickbar"
                title={tt("ALLE AUFGABEN — ALLE ABTEILUNGEN")}
                {...klickbar(() => abteilungOeffnen(r, z))}>
                <td className="b" data-lbl={tt("Abteilung")}>{rolleLabel(r)}</td>
                <td className="r mono" data-lbl={tt("offen")}>{z.offen}</td>
                {/* #A2332F était C.red écrit à la main : la couleur vient
                    désormais de la palette, par la classe `koo-neg`. */}
                <td className={"r mono" + (z.ueberfaellig ? " koo-neg" : "")}
                  data-lbl={tt("überfällig")}>{z.ueberfaellig}</td>
                <td className="r mono" data-lbl={tt("kritisch")}>{z.kritisch}</td>
                <td className="r mono" data-lbl={tt("erledigt")}>{z.erledigt}</td>
                {/* 29.09.2026 · D4 — LA CINQUIÈME COLONNE EST UN FILTRE, PAS
                    UN CHIFFRE DE PLUS. Le clic n'ouvre pas un autre écran :
                    il montre ICI les faits de la file qui attendent cette
                    Abteilung. `stopPropagation` parce que la LIGNE entière
                    porte déjà une porte (audit C-16) — deux gestes sur une
                    même ligne doivent rester distincts. */}
                <td className="r" data-lbl={tt("Entscheidungen")}>
                  {abt.gelesen
                    ? (() => {
                      const eintrag = abt.jeRolle.get(r);
                      const fakten = eintrag ? eintrag.fakten : [];
                      return (
                        <button type="button"
                          className={"d4-filter no-print" + (fileRolle === r ? " d4-filter-an" : "")}
                          aria-pressed={fileRolle === r}
                          data-anker={`${D4_ANKER.abteilungen}-filter`}
                          data-regel-rolle={r}
                          /* LE COMPTE CITE LES FAITS QU'IL COMPTE. Sans cet
                             attribut, ce nombre serait un chiffre de plus à
                             côté de ceux du radar et du Zahlen-Cockpit, et
                             rien ne prouverait que c'est le MÊME fait. */
                          data-entscheidung={fakten.map((e) => e.id).sort().join(" ") || undefined}
                          title={fakten.length
                            ? tt("Die Fakten dieser Abteilung aus der Warteschlange zeigen.")
                            : tt("Für diese Abteilung wartet kein gemessener Fakt.")}
                          onClick={(ev) => { ev.stopPropagation(); setFileRolle(fileRolle === r ? "" : r); }}>
                          {zeilenFaelle(zeilenVon(fakten).length, faelleZahl(fakten))}
                        </button>
                      );
                    })()
                    /* La file n'a pas été lue : un tiret, jamais un zéro. */
                    : <span className="d4-offen">{tt("nicht gemessen")}</span>}
                </td>
              </tr>))}</tbody></table></div>}

            {/* LE FILTRE, RENDU SUR PLACE. */}
            {gewaehlt
              ? (
                <div className="d4-abt" data-anker={`${D4_ANKER.abteilungen}-fakten`}>
                  <div className="d4-abt-kopf">
                    <b>{rolleLabel(fileRolle)}</b>
                    <span>{tt("Entscheidungen")}</span>
                    <span className="grow" />
                    <button type="button" className="linkbtn no-print"
                      title={tt("Den Filter aufheben — wieder alle Abteilungen.")}
                      onClick={() => setFileRolle("")}>{tt("Filter aufheben")}</button>
                  </div>
                  <EntscheidungsSicht
                    gelesen
                    fakten={gewaehlt.fakten}
                    stumm={gewaehlt.stumm} minuten={lohnMinuten(welt)}
                    profil={akteur}
                    istErreichbar={istErreichbar}
                    onOeffnen={typeof goto === "function" ? (view) => goto(view) : null}
                    listenKlasse="kf-liste esk-liste"
                    ankerBasis={`${D4_ANKER.abteilungen}-fakten`}
                    leerText="Für diese Abteilung wartet kein gemessener Fakt."
                  />
                </div>
              )
              : null}
          </div>
        </section>
      );
    })()}
    <section className="sec" data-anker={D4_ANKER.zugewiesen}>
      <div className="sec-h"><span className="sec-n">{secIkone("👁️")}</span>
        <span className="sec-t">{tt("ÜBERWACHUNG — ZUGEWIESENE AUFGABEN")} ({zahlOderStrich(liste.length, QUELLE.aufgaben)})</span></div>
      <div className="sec-b">
        <div className="hint">{tt("Fortschritt der Aufgaben, die zugewiesen wurden: die Abteilung schlägt eine Organisation mit Frist vor, du akzeptierst — und überwachst bis alles erledigt ist.")}</div>
        {!liste.length &&
          <LeerOderFehlerSchalter quelle={KOORD_KEY}><div className="empty">
            <span className="empty-ic" aria-hidden="true">👁️</span>
            {tt("Keine zugewiesenen Aufgaben.")}
          </div></LeerOderFehlerSchalter>}
        <div className="kf-liste koo-liste-w">
          {liste.map((t) => {
            const st = statusInfo(t.status);
            return (
              <div key={t.id} className={"kf-item " + st.farbe}>
                <div className="kf-item-h">
                  <b className="kf-item-t">📌 {aufgabeLesbar(t.titel)}</b>
                  <span className="grow" />
                  {/* BUGS-947 S141-5 — `rolleLabel(undefined)` devient
                      `tt(undefined)`, donc un jeton VIDE ou « undefined » a
                      l'ecran. Une tache confiee a une PERSONNE sans Abteilung
                      est legitime (`todoFehler` l'autorise : « un destinataire
                      NOMME suffit, meme sans role »). Le tableau des
                      Abteilungen, plus haut, porte deja le repli « — » ; ce
                      jeton-ci ne l'avait pas. */}
                  <span className="kf-chip grau">{rolleLabel(t.besitzerRolle || "—")}</span>
                  <span className={"kf-chip " + st.farbe}>{tt(st.label)}</span>
                  {t.ueberfaellig && <span className="kf-chip rot">⏰ {tt("überfällig")}</span>}
                </div>
                {t.beschreibung && <div className="kf-item-g td-detail-text">{aufgabeLesbar(t.beschreibung)}</div>}
                <div className="kf-item-z">
                  {t.deadline && <span>📅 {tt("Frist")}: {tagLbl(t.deadline)}</span>}
                  {t.organisationStatus
                    ? <span>🗂 {tt("Organisation")}: {tt(t.organisationStatus)}{t.organisationDeadline ? ` (${tagLbl(t.organisationDeadline)})` : ""}</span>
                    : ["erledigt", "geprueft", "storniert"].includes(t.status) ? null : <span className="koo-wartet">⏳ {tt("Organisation noch nicht vorgeschlagen")}</span>}
                </div>
                {t.organisationStatus === "vorgeschlagen" &&
                  <div className="kf-lt-akt no-print">
                    <button data-anker="teamleiter-aufgabe-organisation" data-id={t.id} className="btn-prim fp-einst-btn" onClick={() => akzeptieren(t.id)}>✓ {tt("Organisation akzeptieren")}</button>
                  </div>}
                {/* 04.09.2026 — R6 · LA SECONDE MOITIÉ DE LA DOCTRINE Q34.
                    (audit l.168/l.288 : `koordination/repository.js:225` lève
                    « Organisation bereits akzeptiert — erst zurückziehen »
                    alors qu'AUCUN `zurückziehen` n'existait. Le code promettait
                    un geste que personne n'avait construit.) */}
                {t.organisationStatus === "akzeptiert" &&
                  <OrganisationRuecknahme todo={t} akteur={akteur} onZurueck={zurueckziehen} />}
              </div>
            );
          })}
        </div>
      </div>
    </section>
    </div>
  );
}

// ============================================================
//  05.09.2026 — LE SQUELETTE DE LA KOORDINATION (langue de design premium,
//  §7 : « un contenu de forme connue charge en squelette, jamais avec une
//  roue qui tourne »).
//
//  L'écran s'ouvrait sur une phrase seule au milieu du blanc — rien ne
//  disait la forme de ce qui allait venir. La Koordination a pourtant une
//  forme parfaitement connue : un bandeau de quatre compteurs, puis des
//  cartes. Le mot ne change pas ; c'est la surface qui parle avant lui.
// ============================================================
function KoordSkelett() {
  return (
    <div className="kf-lt koo-skel ko-schirm" aria-busy="true" aria-live="polite">
      <div className="koo-skel-kopf">
        <div className="skel" /><div className="skel" /><div className="skel" /><div className="skel" />
      </div>
      <div className="skel-karte">
        <div className="skel skel-z lang" />
        <div className="skel skel-z mittel" />
        <div className="skel skel-z kurz" />
      </div>
      <div className="skel-karte">
        <div className="skel skel-z lang" />
        <div className="skel skel-z kurz" />
      </div>
      <div className="fns">{tt("Wird geladen …")}</div>
    </div>
  );
}

// ============================================================
//  Écran — routage par la prop `view`
// ============================================================
export default function TeamleiterBereich({ view, toast, akteur = "teamleiter", mitarbeiter, week, lnState, einstellungen = null, istErreichbar = () => false, goto = () => {},
  // 30.09.2026 · D5 — LA PERSONNE, À CÔTÉ DU PROFIL (n°159). `akteur` porte le
  // PROFIL depuis toujours et vingt endroits de ce fichier le lisent ainsi ;
  // `person` s'ajoute et n'est employée que là où un HOMME est nommé.
  person = "", weeks = null, qualis = null, lohnStunden = undefined }) {   // P016-F2 : les semaines et les titres, comme GfCockpit — À CÂBLER chez l hôte (App.jsx l.6078 ne les passe pas encore : rev-koordination, HORS-PERIMETRE.md) ; sans eux les deux sources restent « nicht gemessen »
  // 05.09.2026 (09 h 05) — la lecture DIT QUI LIT : le droit `berichte_lesen`
  // garde la boîte à la PORTE, pas seulement au menu (App.jsx passe le profil
  // sous le nom `akteur`, comme chez la GF).
  const ko = useKoordination({ drole: akteur, akteur });
  const kz = useKennzahlen({ ko, week, lnState, mitarbeiter: mitarbeiter || [], einstellungen, weeks, qualis });
  // ============================================================
  //  04.09.2026 — audit C-16 · LE FILTRE VOYAGE AVEC LE CLIC.
  //
  //  `goto` (App.jsx `go(view, wi)`) ne transporte QU'UNE vue : il n'a pas de
  //  place pour « et filtre sur cette Abteilung ». Or ce composant reste MONTÉ
  //  pendant tout le passage koord → todosall → ziele → ueberwachung
  //  (App.jsx:2447 : les quatre vues rendent le MÊME élément, au même endroit
  //  de l'arbre) — son état survit donc au changement de vue. La rolle cliquée
  //  se pose ici, et `AlleAufgaben`, qui se monte juste après, la lit comme
  //  valeur de départ de son filtre. Aucune ligne d'App.jsx n'est touchée.
  // ============================================================
  const [todosRolle, setTodosRolle] = useState("");
  // ============================================================
  //  29.09.2026 · D4 — LE MONDE QUE CET ÉCRAN A MESURÉ, ET RIEN D'AUTRE.
  //
  //  `weltFuerKoordination` n'écrit une source QUE si elle a été mesurée :
  //  une clé absente reste absente, et la file rend « nicht gemessen ». Les
  //  sept règles que ce cockpit ne sait pas encore alimenter — Einweisung,
  //  Kontrolle, Abwesenheit, Material, Unterkunft, Bericht kritisch — ne sont
  //  donc PAS câblées à zéro : elles se disent non mesurées, à l'écran, sous
  //  leur nom. C'est le contraire exact du `bestaetigungOffen: 0` que D1 a
  //  nommé, et c'est la seule forme qui ne peut pas mentir.
  // ============================================================
  // `undefined` tant que la lecture n'a pas eu lieu : la file dira « nicht
  // gemessen », jamais zéro.
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  const nkOffen = useMemo(
    () => (nkQ.data === undefined ? null : nkOffeneSchritte(nkQ.data || [], { jetzt: new Date().toISOString() })),
    [nkQ.data]);
  const lnMenue = useLnMenueQuellen({ week, lnState }), stand = useSyncExternalStore(zustandAbonnieren, zustandVersionMenue, zustandVersionMenue), welt = useMemo(() => weltDesSchirms(weltFuerKoordination({ ...lnMenue,   // S5 24.12 : « LN fehlt » wie im Menü und in der GF (dieselbe Abfrage, aus dem Speicher)
    jetzt: new Date().toISOString(),
    // LES DÉCISIONS NOMMÉES FERMENT LEUR ENTRÉE, ET RIEN D'AUTRE NE LA FERME
    // (`lib/entscheidungen.js`). Sans ce registre, un fait tranché hier avec
    // son motif reviendrait à chaque chargement.
    akten: ko.laedt ? undefined : ko.entscheidungen,
    problemSchichten: kz.problemSchichten,
    lnFehlt: kz.lnFehlt,
    lnAbgelehnt2x: kz.lnAbgelehnt,
    bestaetigungOffen: kz.bestaetigungOffen,
    kraftstoffOffen: kz.kraftstoffOffen,
    belegeFehlen: kz.belegeFehlen,
    maNichtPlanbar: kz.maNichtPlanbar,
    todosUeberfaellig: kz.todosUeberfaellig,
    todosBlockiert: kz.todosBlockiert, nachweisLaeuftAb: kz.nachweisLaeuftAb, pflichtVorEinsatz: kz.pflichtVorEinsatz,   // P016-F2
    nkWirksamkeitOffen: nkOffen ? nkOffen.wirksamkeitOffen : undefined,
    nkFristUeberschritten: nkOffen ? nkOffen.fristUeberschritten : undefined, nkBewertungOffen: nkOffen ? nkOffen.bewertungOffen : undefined, nkMassnahmeFehlt: nkOffen ? nkOffen.massnahmeFehlt : undefined, lohnStunden,   // QCM E4 · S5 24.12 : les heures de la ligne du mois
  }), stand), [stand, kz, lnMenue, ko.laedt, ko.entscheidungen, nkOffen, lohnStunden]);
  if (ko.laedt) return <KoordSkelett />;

  switch (view) {
    case "todosall":     return <><KoordZwillingPanel view="todosall" ko={ko} welt={welt} profil={akteur} /><AlleAufgaben ko={ko} toast={toast} akteur={akteur} startRolle={todosRolle} /></>;
    case "ziele":        return <ZieleTab ko={ko} toast={toast} akteur={akteur} mitarbeiter={mitarbeiter || []} />;
    case "ueberwachung": return <><KoordZwillingPanel view="ueberwachung" ko={ko} welt={welt} profil={akteur} nks={nkQ.data === undefined || nkQ.isError ? null : nkQ.data} goto={goto} istErreichbar={istErreichbar} /><UeberwachungTab ko={ko} toast={toast} akteur={akteur}
      istErreichbar={istErreichbar} welt={welt} goto={goto}
      onAbteilung={(r) => { setTodosRolle(r); goto("todosall"); }} /></>;
    case "koord":
    default:             return <><KoordZwillingPanel view="koord" ko={ko} welt={welt} profil={akteur} /><KoordCockpit ko={ko} kz={kz} welt={welt} istErreichbar={istErreichbar} goto={goto} toast={toast} akteur={akteur} person={person} /></>;
  }
}

// ============================================================
//  30.10.2026 · HOTFIX Nr. 3 (#43) — LES EMPFÄNGER D'UN ZIEL.
//  Le choix « Abteilung » au-dessus reste la voie d'avant (une seule, ou
//  « Alle Abteilungen ») ; ce bloc AJOUTE les autres cibles : d'autres
//  Abteilungen, des MA nommés, « Alle Mitarbeiter », « Gesamtes
//  Dispo-Personal ». L'écran ne dédoublonne rien lui-même et ne juge aucun
//  droit : il dit combien de Ziele partiront, en lisant la MÊME règle que la
//  porte (`zielSendung` → `zielEmpfaengerAufloesen`, logic.js).
// ============================================================
function ZielEmpfaengerWahl({ form, setForm, mitarbeiter = [], akteur = "" }) {
  const [suche, setSuche] = useState("");
  const e = form.empfaenger || {};
  const setze = (patch) => setForm({ ...form, empfaenger: { ...e, ...patch } });
  const umschalten = (feld, wert) => {
    const alt = Array.isArray(e[feld]) ? e[feld] : [];
    setze({ [feld]: alt.includes(wert) ? alt.filter((x) => x !== wert) : [...alt, wert] });
  };
  const aktive = useMemo(() => (mitarbeiter || [])
    .filter((m) => m && m.id && !m.ausgeschieden && !m.inaktiv), [mitarbeiter]);
  const s = suche.trim().toLowerCase();
  const treffer = aktive.filter((m) => !s || String(m.name || "").toLowerCase().includes(s)).slice(0, 60);
  const sendung = zielSendung(form);
  const anzahl = sendung.empfaenger
    ? ((zielEmpfaengerAufloesen(sendung.empfaenger, akteur).ziele || []).length)
    : (sendung.rolle ? 1 : 0);
  const abtGesperrt = form.rolle === ZIEL_AN_ALLE || !!e.dispoPersonal;
  return (
    <fieldset className="lbl taa-breit koo-empfaenger">
      <legend>{tt("Weitere Empfänger (optional)")}</legend>
      <label><input type="checkbox" checked={!!e.dispoPersonal}
        onChange={(ev) => setze({ dispoPersonal: ev.target.checked })} /> {tt("Gesamtes Dispo-Personal")}</label>{" "}
      <label><input type="checkbox" checked={!!e.alleMitarbeiter}
        onChange={(ev) => setze({ alleMitarbeiter: ev.target.checked })} /> {tt("Alle Mitarbeiter")}</label>
      <div className="hint">{tt("Weitere Abteilungen")}</div>
      <div>
        {KOORD_ROLLEN.map((r) => (
          <label key={r}><input type="checkbox" disabled={abtGesperrt || form.rolle === r}
            checked={form.rolle === r || (e.rollen || []).includes(r)}
            onChange={() => umschalten("rollen", r)} /> {rolleLabel(r)}{" "}</label>))}
      </div>
      <div className="hint">{tt("Einzelne Mitarbeiter")}</div>
      <input className="inp" aria-label={tt("Mitarbeiter suchen")} placeholder={tt("Mitarbeiter suchen")}
        value={suche} onChange={(ev) => setSuche(ev.target.value)} disabled={!!e.alleMitarbeiter} />
      <div>
        {treffer.map((m) => (
          <label key={m.id}><input type="checkbox" disabled={!!e.alleMitarbeiter}
            checked={(e.ma || []).includes(m.id)}
            onChange={() => setForm({ ...form, empfaenger: { ...e,
              ma: (e.ma || []).includes(m.id) ? (e.ma || []).filter((x) => x !== m.id) : [...(e.ma || []), m.id],
              maNamen: { ...(e.maNamen || {}), [m.id]: m.name || null } } })} /> {m.name || m.id}{" "}</label>))}
      </div>
      <div className="hint">{anzahl === 0
        ? tt("Ohne Empfänger: das Ziel steht nur in dieser Liste.")
        : anzahl === 1
        ? tt("Wird als 1 Ziel gesendet.")
        : tt("Wird als {n} Ziele gesendet — jeder Empfänger erhält es genau einmal.").replace("{n}", String(anzahl))}</div>
      {(e.alleMitarbeiter || e.dispoPersonal) &&
        <div className="hint">{tt("Ein gemeinsames Ziel: die erste Rückmeldung gilt für alle.")}</div>}
    </fieldset>
  );
}
