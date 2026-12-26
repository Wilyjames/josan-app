// ============================================================
//  ZEITERFASSUNG — L'ÉCRAN DE L'UPDATE 17, AVEC TOUS SES OUTILS.
//  29.09.2026 · Z2 de la phase C bis ; clause 226 (la saisie des heures,
//  centralisée) et clause 228 (le rendu est une exigence).
//
//  CE QU'IL REMPLACE, ET CE QU'IL NE REMPLACE PAS.
//
//  Cinq écrans saisissaient la même journée, chacun avec sa propre idée de ce
//  qu'est « absent » : la Präsenz-Kontrolle, le board de la Durchführung, la
//  Sakra-Mappe, le Lohn-Monat, les Abwesenheiten. Aucun n'est retiré d'ici :
//  celui-ci est LA MÊME DONNÉE sous quatre portes (`sicht`), avec la MÊME
//  matrice de droits (`zeitbefund`, une entrée, clause 226) et les MÊMES sept
//  commandes de Z1. Un écran de plus qui écrirait autrement serait un sixième
//  magasin, c'est-à-dire exactement le défaut que l'update 17 ferme.
//
//  CE QUI DÉCIDE N'EST PAS DANS CE FICHIER. Les lignes, les filtres, les
//  gestes en masse, le clavier et l'obstacle de la clôture vivent en logique
//  PURE dans `../zeiterfassung.js`, et le banc les joue sans rendre un pixel
//  ([[banc-nest-pas-navigateur]]). Les droits, le mois clos, la trace, la
//  cloche et les chemins de retour vivent dans le repository de Z1. Ce fichier
//  DISPOSE et APPELLE — rien de plus.
//
//  TROIS RÈGLES QU'IL TIENT À L'ŒIL.
//   ① Un statut se lit dans sa PASTILLE (`.wchip`), jamais dans la couleur
//      d'un bouton (charte 4B.6, [[faux-vert-picto-du-bouton]]).
//   ② Tout contrôle qui refuse DIT POURQUOI, par son `title` (S38).
//   ③ Une lecture qui n'a pas eu lieu s'écrit « nicht gemessen », jamais
//      « keine » : `null` n'est pas `[]` (n°450).
//
//  RENDU (clause 228, section 4C) : classes préfixées `.ze-`, déclarées dans
//  le bloc ANKER-Z2-ZEITERFASSUNG de `src/styles.js`. Aucune couleur en dur,
//  aucun `!important`, en-tête collant, une colonne sous 430 px (une personne
//  par carte), cibles de 44 px, actions au pouce en bas, focus visible, deux
//  thèmes. Chaque texte passe par `tt()`.
// ============================================================
import LageZuerst from "../../durchfuehrung/components/LageZuerst.jsx"; import { zeitLage, zeitLageAn } from "../zeitLage.js"; import { memo, useEffect, useLayoutEffect, useMemo, useState, useRef } from "react";
import "../zeBuero1226.css"; import SichtbarBlock from "../../../components/SichtbarBlock.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { useQuery } from "@tanstack/react-query";
import { sGet } from "../../../lib/storage.js"; import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";
import { tt } from "../../../i18n.js"; import MindestGrundFeld from "./MindestGrundFeld.jsx"; import { mindestGrundFehler, mindestGrundPflicht, mindestStammdatenLesen, MINDEST_SD_QK } from "../../lohn/mindestGrund.js"; import { useAndereMinutenBezahlt } from "../../lohn/tagBezahlt1224.js"; import { lohnZeitIds, lohnZeitWunsch } from "../../lohn/monatWunsch1223.js";   // 09.11.2026 · LN-OPTIMIERUNG ⑨
import { clean, euro } from "../../../lib/format.js"; import { istDurchfuehrungHinweis } from "../istDurchfuehrung.js"; import { abgesagtSatz, mitAbsageFrage } from "../../durchfuehrung/absageTor1226.js";
import { frage } from "../../../lib/frage.js";
import GeduldigesFeld from "../../../components/GeduldigesFeld.jsx"; import ZeitFeld from "../../../components/ZeitFeld.jsx";   // 09.11 2c : champ d'heure maison chez la Sakra
// 30.09.2026 : le jour d'un Kasten se lit « 30.09.2026 » (berlinDatum, comme au
// Lohn) ; `tag` reste la clé ISO de toutes les portes du zeitbefund.
import { berlinDatum, berlinZeit } from "../../../lib/dates.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { verlaufAkteur, verlaufListe } from "../../../lib/verlauf.js"; import { VerlaufFrisch, dazu, istGefallen } from "../../verlauf/frisch.js";
import { siehtLohnJePerson, ansichtenVon } from "../../../lib/roles.js"; const KLAERUNG_OHNE_LN = "Klärungen führt das LN-Management — von diesem Profil aus nicht erreichbar.";   // P022-2
import { AUSFALL_GRUENDE, DURCH_STATUS, durchMeta } from "../../durchfuehrung/logic.js";
import { aktionLabel } from "../../verlauf/aktionen.js";
import { zeitbefundAus } from "../adapter.js"; import { fichenStand } from "../../../lib/fichenBekannt1224.js";
import { zeitbefundRepository } from "../repository.js"; import { zeitbefundReiheLegen, zeitbefundZuerstLegen } from "../zeitbefundWarten1226.js";
import { KORREKTUR_KATEGORIEN, PRAESENZ_STATUS, ZEITBEFUND_QK,
  praesenzMeta, korrekturKategorieLabel, korrekturKategorieAus, KORREKTUR_KATEGORIE_UNBEKANNT, IST_DAUER_NULL, BEFUND_IN_DER_ZUKUNFT } from "../logic.js";
import {
  sichtRegel, sichtHindernis, abrechnungDetailsZeigen, zeilenAus, filtern, zaehler, filterWerte,
  gruppieren, flachAusGruppen, FILTER_MARKEN, zellId, tastenZiel,
  historieVon, abschlussHindernis, abschlussSperrGrund,
  fuerNachweis, fuerLnwVorbereitung, satzFuer,
  kastenAnwesendAuftrag, kastenNachPlanAuftrag, kastenDurchfuehrungAuftrag,
  exportWo, ABSCHLUSS_OHNE_ZIEL, ruecknahmeUebersprungen, abwesenheitPerson, imLauf, istRueckfrage,
} from "../zeiterfassung.js";
// 30.09.2026 · update 16 (clauses 222 et 223) — le décompte du Lohn-Manager.
import { ABRECHNUNG_KATEGORIEN, BLICK_ROLLEN, abrechnungFehler,
  abrechnungRolleFehler, blickRolleFehler, minutenZahl,
  // I1 (30.09.2026) : « la clôture du mois liste les écarts non vus » — la
  // MÊME fonction que la file unique, pour qu'un écart compté ici soit le
  // même que celui qu'on voit là-bas.
  ungeseheneAbrechnungen,
  // 01.10.2026 · décisions 40 et 41 : le Nachtrag de la Geschäftsführung et
  // la pièce choisie dans le dépôt existant — les MÊMES règles que la porte.
  nachtragRolleFehler, NACHTRAG_OHNE_GRUND, belegOptionen,
  // 02.10.2026 — libérer une Ist-Zeit : la marque « ok » qu'aucun écran ne
  // posait, et sans laquelle le Leistungsnachweis gardait « geplant ».
  IST_MARKE_OK, istFreigabeRolleFehler, abgleichBeimSpeichern, minutenAmTag, minutenGrenzeText } from "../abrechnung.js";
import { ABRECHNUNG_NACH_ABSCHLUSS, PRAESENZ_INZWISCHEN, DURCHFUEHRUNG_INZWISCHEN, KRANKMELDUNG_NICHT_ANGELEGT } from "../repository.js"; import { KRANK_DF_GLOCKE_NICHT_GESENDET } from "../../abwesenheit/krankDfTexte.js";   // N4 (13.12)
import { abschlussRepository } from "../../abschluss/repository.js";
import { sakraRolleKnoepfeAn, rolleKnoepfeVerstecken, durchfuehrungLesen, GRUND_NEUTRAL } from "../sakraRolleKnoepfe.js";   /* 18.11 (propriétaire via M6) : fiche du Sakra, ce que le rôle ferme se masque, clé AUS */ import { akteurPerson } from "../../../lib/verlauf.js"; import { ZEIT_MA_NUR_IST, istGeprueft, istMaRolle, maZeitFehler } from "../maRecht.js";   // EXT-20
import { abwesenheitWirkung } from "../../abwesenheit/wirkung.js"; import { grundNachAbschluss, spaetGesperrt } from "../spaeteKorrektur.js";
import { zfMineursAn } from "../zfMineurs.js";   // T41 · P1 P17 (ZF-m3)
import { monatZuVorab } from "../../abschluss/monatZuKlartext.js"; import IstOhnePerson from "./IstOhnePerson.jsx"; import { ZeitbefundAbgleichPanel } from "../../zwillingRegler/verhalten/PlanIstAbgleich.jsx"; /* Z1 fix 5 (13.12) : écarts seuls + Freigabe proposée, clé zwilling:modul_verhalten_1213 (AUS : rien) */   // T41 · P1 P18 · D6 (14.11) : « Stunden ohne Person », sous read_from zeit:ist_person_zuordnen (AUS)

/** Le mot d'un canal, d'un champ, d'un statut — des LIBELLÉS, jamais l'
 *  identifiant nu. Un `tt("praesenz")` chercherait une clé qui n'existe pas et
 *  rendrait « praesenz » à l'écran, en cinq langues. */
const KANAL_WORT = {
  sakra: "Sakra", einsatzleiter: "Einsatzleitung", lohn: "Lohn",
  lnb: "LN-Management", import: "Import", nach_plan: "Nach Plan",
};
const FELD_WORT = {
  praesenz: "Präsenz", ist: "Ist-Zeiten",
  durchfuehrung: "Durchführung", abwesenheit: "Abwesenheit",
};
const kanalWort = (k) => KANAL_WORT[k] || String(k || "");
const feldWort = (f) => FELD_WORT[f] || String(f || "");

/** Une plage, ou le mot qui dit qu'elle n'a pas été mesurée. On n'écrit
 *  JAMAIS un tiret muet ni « 0:00 » à la place d'un inconnu (charte 4B.9). */
const plage = (o) => (o && clean(o.von) && clean(o.bis))
  ? `${clean(o.von)}–${clean(o.bis)}` : null;

// 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LA CLEF DE
// L'ENVOI. Elle est frappee UNE FOIS PAR GESTE, et elle VOYAGE DANS LA
// CHARGE : c'est ce qui la rend utile. Les trois gestes de cet ecran partent
// derriere une boite (`frage`), donc un double clic n'arrive pas a la porte ;
// ce qui y arrive deux fois, c'est LE MEME ENVOI REJOUE — la file hors-ligne
// qui repart a la reconnexion renvoie la charge telle quelle, clef comprise,
// et la porte rend alors l'ecriture deja faite.
//  Elle n'est PAS gardee dans un ref : un geste neuf passe par une boite
// neuve, et reutiliser la clef du precedent ferait avaler une vraie seconde
// saisie (deux corrections voulues, deux absences voulues, deux Nachtraege
// voulus restent deux ecritures — c'est ce que le banc didem-17 exige).
const neuerRuf = () => "r-" + Math.random().toString(36).slice(2, 12)
  + "-" + Date.now().toString(36);

function monatZuIn(S, tag) {
  if (S == null || typeof S !== "object") return null;
  const rec = S[String(tag || "").slice(0, 7)];
  return !!(rec && rec.status === "geschlossen");
}

/** R3.4 · des gestes FIXES pour les lignes : `ruf(nom)` rend une fonction qui
 *  ne change jamais et appelle la DERNIÈRE version du geste, posée par
 *  `setzen` après chaque rendu (useLayoutEffect). */
function festeGesten(onHistorie) {
  let aktuell = {};
  const g = (n) => (...a) => aktuell[n](...a);
  return { setzen: (neu) => { aktuell = neu; }, onHistorie,
    onPraesenz: g("praesenzSetzen"), onIst: g("istSetzen"), onIstFreigeben: g("istFreigeben"),
    onDurchfuehrung: g("durchfuehrungSetzen"), onKorrektur: g("korrigieren"), onAbrechnen: g("abrechnen"),
    onAbrechnungZurueck: g("abrechnungZurueck"), onGesehen: g("alsGesehen"), onNachtrag: g("nachtragen") };
}

export default function Zeiterfassung({
  // La semaine, ou le mois : l'une des deux, jamais les deux à vide.
  week = null, wochen = null, monat = "",
  drole = "", schreibRechte = null, sicht = "durchfuehrung",
  // Les quatre magasins d'aujourd'hui, tels que l'hôte les tient déjà.
  anwesen = null, ist = null, durchfuehrung = null, antraege = null, conf = null,
  // Une liste DÉJÀ composée (l'intégrateur, ou un banc) court-circuite la
  // recomposition. `null` ne veut pas dire « vide » : voir plus bas.
  zeitbefunde = null,
  klaerungen = null,
  heute = "", eigenesTeam = "",
  // 30.09.2026 · update 16 — le taux horaire de chaque personne, EN CENTIMES,
  // indexé par `maId`. `null` veut dire « pas donné » : l'écart se dit alors
  // en minutes seules, et la case écrit « unbekannt » pour les euros. Un zéro
  // par défaut ferait lire « ça ne coûte rien » là où la vérité est
  // « on ne sait pas encore ».
  saetzeCent = null,
  onExport = null, onMonatAbschliessen = null, onKlaerung = null, toast = null,
  // Les sorties que l'hôte sait recevoir (`["lnw"]` au LN-Management) ;
  // `null` = toutes celles qu'`onExport` reçoit.
  exportZiele = null,
  // 27.10.2026 · R3.2 — ce que la suite d'une absence lit (Stammdaten, Schichten
  // touchées) et l'écrivain des messages du Mitarbeiter. Absents : la suite
  // joue le compte et les avis, sans message.
  data = null, setMsgs = null,
}) {
  const regel = sichtRegel(sicht); const klaerungErreichbar = ansichtenVon(drole).includes("ln");   // P022-2 : « Klärung » saute vers le LN-Management — fermé, avec son motif, pour un profil qui n'a pas cette vue (matrice vivante)
  const maSitzung = istMaRolle(drole); const darf = !maSitzung && rechteDienst.darf("zeitbefund", drole, schreibRechte);   // EXT-20 (ordre de Proprietaire, 28.10.2026) : le Mitarbeiter n'est pas dans la matrice — la lui demander à chaque rendu écrivait un « Zugriff verweigert » par rendu (l'Ereignis du Screenshot) ; sa règle est celle de la case (maRecht.js, `istSperreVon`), la même que la porte
  const refus = darf ? "" : maSitzung ? tt(ZEIT_MA_NUR_IST) : (rechteDienst.fehler("zeitbefund", drole, schreibRechte,
    "Zeiterfassung") || tt("Dieses Profil darf hier nicht schreiben"));
  // LE DÉCOMPTE RESSERRE LA GARDE, IL NE L'ÉLARGIT PAS (clause 223). Six
  // profils saisissent des heures ; trois seulement décomptent une paie.
  // L'écran n'invente pas ce refus : il pose la MÊME question que la porte,
  // pour pouvoir le DIRE avant le clic plutôt qu'après.
  const rolleFehler = abrechnungRolleFehler(drole);
  const darfAbrechnen = darf && !rolleFehler;
  const refusAbrechnen = !darf ? refus : (rolleFehler ? tt(rolleFehler) : ""); const rolleAus = rolleKnoepfeVerstecken(sicht, sakraRolleKnoepfeAn(), maSitzung);   // ze:sakra_rolle_knoepfe_aus — seulement le refus du RÔLE (session Mitarbeiter), jamais une Sperre
  const blickFehler = blickRolleFehler(drole);
  const darfSehen = !blickFehler;
  const refusSehen = blickFehler ? tt(blickFehler) : "";
  // QUI AGIT A UN NOM (n°159) : la personne de la session, jamais un libellé
  // de profil — `akteurPerson` écarte un rôle déguisé en quelqu'un.
  const akteur = akteurPerson(verlaufAkteur()) || null; const istSperreVon = (z) => { if (!maSitzung) return null; const o = z && z.ort; const w = o ? ((week && week.tag === o.weekTag) ? week : ((wochen || []).find((x) => x && x.tag === o.weekTag) || null)) : null; const a = verlaufAkteur() || {}; const f = maZeitFehler({ week: w, ort: o, vorher: z && z.ist, wer: { name: akteur || a.name || "", maId: a.maId || null } }); return f ? tt(f) : ""; };   // EXT-20 : le refus de la case Ist pour le Mitarbeiter ("" = il écrit), `null` pour un profil (la matrice parle)
  // Décision 40 : le Nachtrag est à la Geschäftsführung seule. L'écran pose
  // la MÊME question que la porte pour le DIRE avant le clic.
  const nachtragFehler = nachtragRolleFehler(drole);
  const darfNachtrag = darf && !nachtragFehler;
  // 02.10.2026 — LIBÉRER UNE IST-ZEIT. Même forme que le décompte : l'écran
  // pose la question de la porte pour DIRE le refus avant le clic.
  const freigabeFehler = istFreigabeRolleFehler(drole);
  const darfFreigeben = darf && !freigabeFehler;
  const refusFreigeben = !darf ? refus : (freigabeFehler ? tt(freigabeFehler) : "");
  // 16.10.2026, verdict corrigé de la campagne : LE JOUR VIENT DE L'HÔTE.
  // Le repli `isoDay(new Date())` rendait la garde SAKRA_OHNE_TAG
  // inatteignable depuis la production — un jour toujours plein ne peut pas
  // manquer, et une garde qui ne PEUT PAS rougir n'est pas une garde. La vue
  // qui exige le jour (`nurHeute`) reçoit donc la prop, ou l'obstacle nommé.
  // Le gel sous le doigt reste au bon endroit : l'hôte du Sakra passe un
  // jour VALIDÉ (`sakraHeute.tag`), qui ne bascule pas à minuit au milieu
  // d'une saisie ; les autres vues ignorent le jour dans la règle.
  const heuteIso = useMemo(() => clean(heute), [heute]);

  // ---- l'état de l'écran ----
  const [marken, setMarken] = useState(() => (sicht === "lohn" && lohnZeitWunsch() && !lohnZeitIds() ? ["abweichung"] : [])); const [nur, setNur] = useState(() => (sicht === "lohn" ? lohnZeitIds() : null)); const zuDenFaellen = useRef(!!nur);   // A2-TERRAIN 1223 : la liste exacte d'une cause (zeitLage.js)
  const [wahl, setWahl] = useState({ baustelle: "", person: "", kanal: "" });
  const [zelle, setZelle] = useState("");            // la case au clavier
  const [offen, setOffen] = useState("");            // la case dépliée
  const [historie, setHistorie] = useState("");      // la ligne dont on lit l'historique
  const [verlauf, setVerlauf] = useState(null); const [verlaufLiest, setVerlaufLiest] = useState(false), [verlaufTakt, setVerlaufTakt] = useState(0), verlaufNeuLesen = () => setVerlaufTakt((n) => n + 1);     // null = pas encore lu
  const [laeuft, setLaeuft] = useState(false);
  const [ruecknahmen, setRuecknahmen] = useState([]); // la pile d'annulation de la session
  const [meldung, setMeldung] = useState("");
  const gitterRef = useRef(null); const abwEingabe = useRef("");   // rev ③ : la ligne d'absence refusée revient pré-remplie

  /** La pile d'annulation de la session. Déclarée AVANT les gestes qui la
   *  nourrissent : l'ordre du fichier suit l'ordre de lecture, pas l'ordre
   *  d'exécution. */
  const merkeRuecknahme = (e) =>
    setRuecknahmen((l) => [{ ...e, ts: Date.now() }, ...l].slice(0, 12));

  // ---- le sidecar : provenances et corrections ----
  const zusatzQ = useQuery({ queryKey: ZEITBEFUND_QK, queryFn: () => zeitbefundRepository.list() });
  // ---- 01.10.2026 · clause 311 : la ligne qui ne relisait pas son état ----
  // Mesuré en démonstration : « Gespeichert. » s'affiche, la ligne reste
  // « noch offen ». Le dépôt écrit `state:anwesen`, `state:ist` et
  // `state:durchfuehrung` dans le stockage, mais l'écran lisait les copies que
  // l'hôte tient dans son état React, et seuls les écrivains de l'hôte les
  // relisent. L'écran relit donc lui-même les trois magasins, sous la clé que
  // CHAQUE écriture du dépôt invalide (`invalidiere`). La copie de l'hôte ne
  // sert que tant que la relecture n'a rien rendu. Une relecture qui a rendu
  // un objet EST une lecture : elle vaut aussi quand l'hôte ne passait rien
  // (mesuré : la porte Durchführung recevait `durchfuehrung = null`, l'hôte
  // ne le lui transmettait pas, et le constat posé restait invisible). Un
  // magasin absent du stockage laisse la valeur de l'hôte, `null` compris.
  const magazineQ = useQuery({ queryKey: [...ZEITBEFUND_QK, "magazine"],
    queryFn: async () => {
      const [a, i, d] = await Promise.all([sGet("state:anwesen", null),
        sGet("state:ist", null), sGet("state:durchfuehrung", null)]);
      return { anwesen: a, ist: i, durchfuehrung: d };
    } });
  const frisch = (prop, schluessel) => {
    const m = magazineQ.data && magazineQ.data[schluessel];
    return m && typeof m === "object" ? m : prop;
  };
  const anwesenL = frisch(anwesen, "anwesen");
  const istL = frisch(ist, "ist");
  const durchfuehrungL = frisch(durchfuehrung, "durchfuehrung");
  // ---- 01.10.2026 · décision 40 : quels mois sont clos ? ----
  // Lu pour DIRE, jamais pour décider : la porte relit le mois elle-même. Tant
  // que la lecture n'a rien rendu, `monatZu` répond `null` (« nicht gelesen »)
  // et l'écran ne prétend ni « ouvert » ni « clos ».
  // 01.10.2026 · invalidation ciblée (n°39, n°114) : la clé est celle de
  // l'ÉCRIVAIN. `abschlussRepository.schliessen` / `oeffnen` invalident
  // ["abschluss"] ; sous ["zeitbefund", "abschluesse"], un mois clos à
  // l'instant restait « ouvert » ici jusqu'au balayage global des 15 s. Même
  // clé et même lecture que DurchfuehrungBoard : une seule copie en cache.
  const abschlussQ = useQuery({ queryKey: ["abschluss"],
    queryFn: () => abschlussRepository.list() });

  // ------------------------------------------------------------
  //  LES ZEITBEFUNDE. Une liste passée en prop l'emporte ; sinon on recompose
  //  depuis les quatre magasins, semaine par semaine, par l'adaptateur de Z1 —
  //  jamais par une relecture maison des anciennes clés.
  //
  //  SANS SEMAINE, ON NE REND PAS `[]` : personne n'a regardé, et une grille
  //  vide se lirait « rien à saisir ». `null` traverse jusqu'à l'état vide,
  //  qui écrit alors son motif.
  // ------------------------------------------------------------
  const wochenListe = useMemo(() => {
    if (Array.isArray(wochen)) return wochen.filter(Boolean);
    return week ? [week] : null;
  }, [week, wochen]);

  const befunde = useMemo(() => {
    if (zeitbefunde != null) return zeitbefunde;
    if (!wochenListe || !wochenListe.length) return null;
    // LES QUATRE MAGASINS TOUS MUETS, C'EST « PAS LU », PAS « RIEN ». Un
    // magasin absent se lit `offen` par l'adaptateur — c'est juste, et c'est
    // sa règle ②. Mais les QUATRE absents à la fois ne disent pas que la
    // semaine est vide : ils disent que l'hôte n'a encore rien passé. Rendre
    // une grille de « offen » sur ce silence-là serait le n°450 une seconde
    // fois, à l'échelle d'un écran entier.
    if (anwesenL == null && istL == null && durchfuehrungL == null && antraege == null)
      return null;
    const zusatz = zusatzQ.data || null;
    const out = [];
    for (const w of wochenListe) {
      out.push(...zeitbefundAus({ anwesen: anwesenL, ist: istL,
        durchfuehrung: durchfuehrungL, antraege, conf,
        week: w, zusatz }));
    }
    const m = String(monat || "").slice(0, 7);
    return m ? out.filter((z) => String(z.tag || "").slice(0, 7) === m) : out;
  }, [zeitbefunde, wochenListe, anwesenL, istL, durchfuehrungL, antraege, conf,
    zusatzQ.data, monat, fichenStand()]);

  const hindernis = sichtHindernis({ sicht, heute: heuteIso, eigenesTeam });
  const alleZeilen = useAndereMinutenBezahlt(useMemo(() => zeilenAus({ zeitbefunde: befunde, klaerungen,
    sicht, heute: heuteIso, eigenesTeam, saetzeCent }),
  [befunde, klaerungen, sicht, heuteIso, eigenesTeam, saetzeCent]), { an: darfAbrechnen, weeks: wochenListe, magazine: { anwesen: anwesenL, ist: istL, durchfuehrung: durchfuehrungL, antraege, conf, zusatz: zusatzQ.data || null } });   // A6 1224 : le motif sous 8 h se juge sur le jour PAYÉ
  const zahlen = useMemo(() => zaehler(alleZeilen), [alleZeilen]);
  const werte = useMemo(() => filterWerte(alleZeilen), [alleZeilen]);
  const zeilen = useMemo(() => { const l = filtern(alleZeilen, { marken, ...wahl }); return nur && l ? l.filter((z) => nur.includes(z.id)) : l; },
    [alleZeilen, marken, wahl, nur]); const faelleDa = !!(zeilen && zeilen.length);
  useEffect(() => { if (!zuDenFaellen.current || !faelleDa) return undefined; const t = setTimeout(() => { zuDenFaellen.current = false; const e = typeof document === "undefined" ? null : document.querySelector(".ze-filter"); if (e) e.scrollIntoView({ block: "start" }); }, 60); return () => clearTimeout(t); }, [faelleDa]);   // MA-TELEFON 24.12 : venu du Lohn-Monat, l'écran s'ouvre sur les Schichten à régler, pas 5 000 px plus haut
  const gruppen = useMemo(() => gruppieren(zeilen), [zeilen]);
  const flach = useMemo(() => flachAusGruppen(gruppen) || [], [gruppen]);
  const kastenNr = useMemo(() => {
    const m = new Map(); let i = 0;
    for (const g of gruppen || []) for (const k of g.kaesten || []) m.set(k.id, i++);
    return m;
  }, [gruppen]);
  const sperre = useMemo(() => abschlussHindernis({ zeitbefunde: befunde, monat }),
    [befunde, monat]);

  // L'historique d'une case lit le journal — une seule fois, et seulement
  // quand on l'ouvre : le Verlauf est long, et personne ne le lit fermé.
  useEffect(() => {
    if (!historie) return undefined;
    let vivant = true;
    setVerlaufLiest(true);
    verlaufListe("zeitbefund").then((l) => { if (vivant) setVerlauf(istGefallen(l) ? null : l || []); })
      .catch(() => { if (vivant) setVerlauf(null); }).finally(() => { if (vivant) setVerlaufLiest(false); });
    return () => { vivant = false; };
  }, [historie, verlaufTakt]);

  const zeileVon = (id) => flach.find((z) => z.id === id) || null;

  const kommtNoch = (k) => (k.zeilen || []).length > 0 && k.zeilen.every((z) => z.zukunft);   /* A2-TERRAIN 1223 : un jour à venir n'offre aucun geste de masse */ const kastenZu = (k) => spaetGesperrt({ monatZu: monatZuIn(abschlussQ.data, k && k.tag), rolle: drole }); const sage = (text, art) => { setMeldung(text); if (toast) toast(text, art); }; const spaeterGrund = (z) => grundNachAbschluss({ monatZu: monatZuIn(abschlussQ.data, z && z.tag), rolle: drole, frage, tt, text: [z && z.person && z.person.name, z && z.baustelle, z && z.tag ? berlinDatum(z.tag) : ""].filter(Boolean).join(" · ") });   // audit 11.11 : sur un mois CLOS, le motif que la porte exige se demande ici (spaeteKorrektur.js)

  // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — LA CLEF DE
  // L'ENVOI. Elle est frappee UNE FOIS PAR GESTE, et elle VOYAGE DANS LA
  // CHARGE : c'est ce qui la rend utile ici. Les trois gestes de cet ecran
  // partent derriere une boite (`frage`), donc un double clic n'arrive pas a
  // la porte ; ce qui y arrive deux fois, c'est LE MEME ENVOI REJOUE — la file
  // hors-ligne qui repart a la reconnexion renvoie la charge telle quelle,
  // clef comprise, et la porte rend alors l'ecriture deja faite.
  //  Elle n'est PAS gardee dans un ref : un geste neuf passe par une boite
  // neuve, et reutiliser la clef du precedent ferait avaler une vraie seconde
  // saisie (deux corrections voulues, deux absences voulues, deux Nachtraege
  // voulus restent deux ecritures — c'est ce que le banc didem-17 exige).
  //  16.10.2026 · BUGS-947 — la frappe de la clef vit DESORMAIS AU NIVEAU DU
  // MODULE (`neuerRuf`, en tete de fichier). Ecrite ici, `react-hooks/purity`
  // la refusait : une fonction du corps du composant peut etre appelee pendant
  // le rendu, et `Math.random()` / `Date.now()` y sont interdits. Elle ne lit
  // rien du composant — le deplacement ne change pas un geste, et les deux
  // erreurs de lint que la base portait disparaissent.

  // rev-zeitbefund 1111 · ② : la course vit dans zeiterfassung.js#imLauf (même corps).
  // Un refus y est DIT et rend `null`, jamais relancé : un geste qui doit
  // annoncer « écrit » (abrechnen, nachtragen) rend `true`, et le formulaire
  // du décompte ne se vide que sur ce `true`.
  const mitLauf = (fn) => imLauf(fn, { setLaeuft, sage: (m, art) => sage(tt(m), art) });


  // ------------------------------------------------------------
  //  LES GESTES UNITAIRES. Chacun passe par UNE commande de Z1 : la porte
  //  tient les droits, le mois clos, la trace et la cloche. L'écran ne juge
  //  rien de tout cela — il montrerait sinon un « oui » que la porte refuse.
  //
  //  LA PORTE DE LA PRÉSENCE DÉPEND DE LA VUE, et c'est la DÉCISION 38 :
  //  le Sakra MELDE (sa propre équipe, le jour même, sans qualifier), les
  //  autres QUALIFIENT (motif obligatoire pour une absence).
  // ------------------------------------------------------------
  const tuer = (befehl, args) => zeitbefundZuerstLegen(befehl, args, (x) => zeitbefundRepository[befehl]({ ...args, ...x }));   // Z3 26.12 (netz:nicht_warten_1226) : der Druck liegt auf dem Gerät, bevor etwas gelesen wird
  const praesenzSetzen = (z, status, grund) => mitLauf(async () => {
    if (sicht === "sakra") {
      await tuer("melden", { sid: z.sid, tag: z.tag, person: z.person,
        ort: z.ort, status, melderTeam: eigenesTeam, schichtTeam: z.baustelle,
        heute: heuteIso, melder: akteur, rolle: drole });
    } else { const spaet = status === "abwesend" ? { ok: true, grund: "" } : await spaeterGrund(z); if (!spaet.ok) return;   // mois clos : le motif d'une absence EST son motif ; tout autre choix le demande
      await tuer("qualifizieren", { sid: z.sid, tag: z.tag, person: z.person,
        ort: z.ort, status, grund: spaet.grund || grund, akteur, rolle: drole, kanal: regel.kanal, erwartet: z.praesenz.status || "offen" });   // REV-ZB-19
      merkeRuecknahme({ art: "qualifizierung", zeilen: [z],
        label: tt("Präsenz") + " · " + z.person.name });
    }
    sage(tt("Gespeichert."));
  });

  const istSetzen = (z, von, bis) => mitLauf(async () => { const rueckfrage = istRueckfrage(z.plan, von, bis); if (rueckfrage && !await frage({ titel: tt("Ist-Zeit prüfen"), text: tt(rueckfrage), okLabel: tt("So speichern"), gefahr: false })) return; const spaet = sicht === "sakra" ? { ok: true, grund: "" } : await spaeterGrund(z); if (!spaet.ok) return;   // P092-2 / TRANCHÉ P062 : on demande, on ne refuse pas — la saisie reste
    // T41 · P1 P17 · ZF-m3 (sous read_from["zeit:zf_mineurs"]) : la pause saisie (`z.pauseEingabe`, minutes entières) ;
    // vide = pas de pause déclarée ; absente ou AUS = celle d'avant (aujourd'hui).
    const pauseE = zfMineursAn() ? z.pauseEingabe : undefined;
    const p = pauseE === undefined ? (z.ist ? z.ist.pause : null)
      : (String(pauseE).trim() === "" ? null : (Number.isInteger(+pauseE) && +pauseE >= 0 ? +pauseE : (z.ist ? z.ist.pause : null)));
    await tuer("istSetzen", { sid: z.sid, tag: z.tag, person: z.person,
      ort: z.ort, von, bis, pause: p,
      abgleich: abgleichBeimSpeichern(z.ist, von, bis, z.plan),   // ZF-04 : le plan dit s'il y a quelque chose à trancher
      planNetto: z.plan ? z.plan.netto : null,
      akteur, rolle: drole, kanal: regel.kanal, langBestaetigt: !!rueckfrage, erwartet: { von: (z.ist && z.ist.von) || "", bis: (z.ist && z.ist.bis) || "", pause: (z.ist && z.ist.pause) ?? null }, grund: spaet.grund });   // REV-ZB-19 : la case que l'écran voyait — un autre a écrit depuis : refus dit
    sage(tt("Gespeichert."));
  });

  // 02.10.2026 — LIBÉRER UNE IST-ZEIT. La même porte, la même ligne, les
  // mêmes bornes : seule la marque change, et elle vaut « ok ». C'est elle
  // que `istEinsatz` relit, et c'est elle qui fait tomber « geplant » sur le
  // Leistungsnachweis. Sans heure réelle saisie, rien à libérer : le bouton
  // est fermé, et il dit pourquoi.
  const istFreigeben = (z) => mitLauf(async () => {
    if (!z.ist || !z.ist.von || !z.ist.bis) return; const spaet = await spaeterGrund(z); if (!spaet.ok) return;
    const erg = await tuer("istSetzen", { sid: z.sid, tag: z.tag, person: z.person,
      ort: z.ort, von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null,
      abgleich: IST_MARKE_OK, erwartet: { von: z.ist.von, bis: z.ist.bis, pause: z.ist.pause ?? null },   // PR-dispo-c-12 : libérer les heures VUES, jamais l'ancienne heure sur une correction arrivée entre-temps
      planNetto: z.plan ? z.plan.netto : null,
      akteur, rolle: drole, kanal: regel.kanal, grund: spaet.grund });
    const fehlt = istDurchfuehrungHinweis(erg); sage(fehlt ? tt(fehlt) : tt("Ist-Zeit freigegeben — der Leistungsnachweis nimmt jetzt die Ist-Zeit."), fehlt ? "warn" : undefined);   // 18.11 : lohn:ist_durchfuehrung_schreiben_1118
  });

  const durchfuehrungSetzen = (z, status, grundId) => mitLauf(async () => { const mzv = monatZuIn(abschlussQ.data, z && z.tag) ? monatZuVorab(z.tag) : ""; if (mzv) { sage(mzv, "err"); return; }   /* T44 (c) w4il : ui:monat_zu_klartext_1119 (AUS) — pas de motif pour un geste que le serveur refuse */ const spaet = await spaeterGrund(z); if (!spaet.ok) return;
    const r = await mitAbsageFrage(`${z.person.name} · ${z.baustelle || "—"}`, (mit) => tuer("durchfuehrungSetzen", { ...mit, sid: z.sid, tag: z.tag,
      person: z.person, ort: z.ort, schichtDatum: z.tag, status, grundId,
      akteur, rolle: drole, baustelle: z.baustelle, maId: z.person.maId,
      kanal: regel.kanal, erwartet: (z.durchfuehrung && z.durchfuehrung.status) || "offen", ...(spaet.grund ? { notiz: spaet.grund } : {}) })); if (r && r.nein) return;   // REV-ZB-19
    const km = r && r.eintrag && r.eintrag.krankmeldung; if (km && !km.angelegt) sage(tt(KRANKMELDUNG_NICHT_ANGELEGT), "err"); else if (km && km.benachrichtigt === false) sage(tt(KRANK_DF_GLOCKE_NICHT_GESENDET), "warn"); else sage(tt("Gespeichert."));   // P051-F3 : la Krankmeldung manquée se DIT
  });

  // ------------------------------------------------------------
  //  29.09.2026 · Z4, n°145 — CHAQUE BOÎTE NOMME SON ACTE.
  //
  //  `Bestaetigen.jsx` rend `okLabel || tt("OK, löschen")`. Sans `okLabel`,
  //  les cinq boîtes de cet écran proposaient donc « OK, löschen » à
  //  quelqu'un qui corrige une heure, pose une absence ou reprend un plan :
  //  un bouton qui annonce une suppression qui n'a pas lieu. Celui qui hésite
  //  lit le bouton, pas le titre — et il recule devant un geste inoffensif,
  //  ou clique sur ce qu'il croit annuler.
  //
  //  Les libellés sont ceux de l'acte, et ils existent dans les cinq langues
  //  (digue n°337) : un bouton qui reste allemand ne se corrige pas.
  // ------------------------------------------------------------
  const korrigieren = (z) => mitLauf(async () => {
    const kat = await frage({ titel: tt("Korrektur"), gefahr: false,   // P012-4 : rien n'est effacé — pas de corbeille, pas de bouton rouge
      text: tt("Welche Kategorie? Ohne Kategorie lässt sich die Korrektur später nicht einordnen."),
      okLabel: tt("Weiter"),
      eingabe: { label: KORREKTUR_KATEGORIEN.map((k) => tt(k.label)).join(" · "), pflicht: true } });   // P012-4 : les libellés, pas les codes
    if (!kat || !kat.ok || !clean(kat.text)) return; const katId = korrekturKategorieAus(kat.text); if (!katId) { sage(`${tt(KORREKTUR_KATEGORIE_UNBEKANNT)}: ${clean(kat.text)}`, "err"); return; }   // rev-zeitbefund 1111 : jugée AVANT le texte, qui ne se perd plus
    const txt = await frage({ titel: tt("Korrektur"), gefahr: false,
      text: tt("Die Kategorie sagt was, der Text sagt warum."),
      okLabel: tt("Korrektur eintragen"),
      eingabe: { label: tt("Begründung"), pflicht: true, mehrzeilig: true } });
    if (!txt || !txt.ok || !clean(txt.text)) return;
    await zeitbefundRepository.korrigieren({ sid: z.sid, tag: z.tag, person: z.person,
      ort: z.ort, kategorie: katId, text: clean(txt.text), akteur, rolle: drole,
      clientRequestId: neuerRuf() });
    sage(tt("Korrektur eingetragen."));
  });

  // ------------------------------------------------------------
  //  30.09.2026 · UPDATE 16 (clauses 222 et 223) — LES TROIS GESTES DU
  //  DÉCOMPTE.
  //
  //  Aucun d'eux ne juge quoi que ce soit : la porte tient le profil, la
  //  catégorie, le texte, le mois clos, la trace et la cloche. L'écran
  //  PRÉPARE l'argument et MONTRE le refus quand la porte le rend ; il ne se
  //  donne jamais raison à sa place. La proposition du système part avec le
  //  décompte, telle qu'elle est à cette seconde, pour que l'écart reste
  //  celui que l'auteur a expliqué même si le relevé arrive plus tard.
  // ------------------------------------------------------------
  // Décision 40 : LE NACHTRAG. Même argument que le décompte, plus le motif
  // d'après la clôture ; la porte tient le profil, le mois et la trace.
  const nachtragen = (z, { minuten, kategorie, text, grund, beleg = null, mindestGrund = "" }) => mitLauf(async () => {
    const d = z.doppel;
    await zeitbefundRepository.abrechnungNachtragen({
      sid: z.sid, tag: z.tag, person: z.person, ort: z.ort,
      minuten: minutenAmTag(minuten, z), kategorie, text, grund, beleg, mindestGrund, funktion: (z.plan && z.plan.funktion) || "", andereMinuten: z.andereMinutenTag || 0,
      vorschlagMinuten: d && d.vorschlag ? d.vorschlag.minuten : null,
      satzCentProStunde: satzFuer(saetzeCent, z),
      akteur, rolle: drole, clientRequestId: neuerRuf() });
    sage(tt("Nachtrag eingetragen — der Monat bleibt geschlossen.")); return true;   // rev ② : le formulaire se vide sur ce `true`
  });

  const abrechnen = (z, { minuten, kategorie, text, beleg = null, mindestGrund = "" }) => mitLauf(async () => {
    const d = z.doppel;
    await zeitbefundRepository.abrechnungSetzen({
      sid: z.sid, tag: z.tag, person: z.person, ort: z.ort,
      minuten: minutenAmTag(minuten, z), kategorie, text, beleg, mindestGrund, funktion: (z.plan && z.plan.funktion) || "", andereMinuten: z.andereMinutenTag || 0,   // ⑨ : der Grund unter dem 8-h-Minimum
      vorschlagMinuten: d && d.vorschlag ? d.vorschlag.minuten : null, erwartetAbrechnung: (d && d.abrechnung && d.abrechnung.id) || null,   // REV-ZB-17 : le décompte que l'écran voyait
      // `satzFuer` lit la personne de la ligne exactement comme il lit celle
      // d'un Zeitbefund : une seule règle, deux appelants (doctrine S-072).
      satzCentProStunde: satzFuer(saetzeCent, z),
      // 16.10.2026 · BUGS-947 — LA CLEF DE L'ENVOI, comme pour le Nachtrag
      // juste au-dessus. Sans elle, un envoi rejoue ecrivait une SECONDE
      // ligne de decompte : deux clics, deux lignes de paie.
      akteur, rolle: drole, clientRequestId: neuerRuf() });
    sage(tt("Abrechnung eingetragen.")); return true;   // rev ② : le formulaire se vide sur ce `true`
  });

  const abrechnungZurueck = (z) => mitLauf(async () => {
    const a = z.doppel && z.doppel.abrechnung ? z.doppel.abrechnung : null;
    if (!a) return;
    const g = await frage({ titel: tt("Abrechnung zurücknehmen"),
      text: tt("Eine Rücknahme braucht einen Grund — ohne ihn verschwindet die Zahl unerklärt."),
      okLabel: tt("Abrechnung zurücknehmen"),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true } });
    if (!g || !g.ok || !clean(g.text)) return;
    await zeitbefundRepository.abrechnungZuruecknehmen({ id: z.id, abrechnungId: a.id,
      akteur, rolle: drole, grund: clean(g.text) });
    sage(tt("Abrechnung zurückgenommen."));
  });

  //  LE REGARD NE BLOQUE PAS LA PAIE, IL LA REND VISIBLE (le concept, mot
  //  pour mot). Le commentaire est donc FACULTATIF : exiger un mot pour dire
  //  « j'ai vu » ferait de la lecture une décision, et les trois regards
  //  cesseraient d'être posés.
  const alsGesehen = (z) => mitLauf(async () => {
    const a = z.doppel && z.doppel.abrechnung ? z.doppel.abrechnung : null;
    if (!a) return;
    const k = await frage({ titel: tt("Als gesehen markieren"),
      text: tt("Ein Kommentar ist möglich, aber nicht nötig — gesehen ist gesehen."),
      okLabel: tt("Als gesehen markieren"),
      eingabe: { label: tt("Kommentar"), pflicht: false, mehrzeilig: true } });
    if (!k || !k.ok) return;
    await zeitbefundRepository.korrekturAlsGelesen({ id: z.id, korrekturId: a.id,
      rolle: drole, akteur, kommentar: clean(k.text) });
    sage(tt("Als gesehen markiert."));
  });

  // ------------------------------------------------------------
  //  27.10.2026 · R3.4 LOHN-PERF (Proprietaire : « surtout ici … c'est très lent »,
  //  Lohn-Monat › Zeiterfassung, 413 lignes sur Staging). Chaque focus d'une
  //  case (`zelle`) et chaque saisie re-rendaient TOUTES les lignes : les
  //  gestes ci-dessus sont des fonctions neuves à chaque rendu, la ligne n'était
  //  pas mémorisée, et `zelle`/`offen` lui arrivaient entiers. Les lignes
  //  reçoivent désormais des gestes FIXES (qui appellent toujours la dernière
  //  version, posée après chaque rendu), seulement LEUR case et leur pli, et
  //  `ZeiterfassungZeile` est mémorisée : un focus re-rend deux lignes, plus
  //  l'écran. Rien ne change dans ce que fait un geste.
  // ------------------------------------------------------------
  const [fest] = useState(() => festeGesten((id) => { setVerlauf(null); setHistorie(id); }));
  useLayoutEffect(() => {
    fest.setzen({ praesenzSetzen, istSetzen, istFreigeben, durchfuehrungSetzen, korrigieren,
      abrechnen, abrechnungZurueck, alsGesehen, nachtragen });
  });
  // `monatZu` est lu PENDANT le rendu de la ligne (AbrechnungZelle) : il suit
  // la lecture des clôtures, pas une référence posée après coup.
  const refusNachtrag = !darf ? refus : (nachtragFehler ? tt(nachtragFehler) : "");
  const abschluesse = abschlussQ.data;
  const nachtragFest = useMemo(() => ({ darf: darfNachtrag, refus: refusNachtrag,
    monatZu: (tag) => monatZuIn(abschluesse, tag), onNachtrag: fest.onNachtrag }),
  [darfNachtrag, refusNachtrag, abschluesse, fest]);

  // ------------------------------------------------------------
  //  LES GESTES EN MASSE. Chacun MONTRE d'abord ce qu'il va écrire ET ce
  //  qu'il saute, avec le motif de chaque saut ; puis il demande. Un geste de
  //  masse qui avale ses exceptions en silence est exactement le défaut que
  //  [[le-garde-fou-qui-cache-le-manque]] a payé.
  // ------------------------------------------------------------
  //  LE LIBELLÉ DE L'ACTE EST UN PARAMÈTRE, et non un défaut maison : les
  //  trois gestes de masse ne font PAS la même chose, et un bouton commun
  //  (« Bestätigen ») rendrait « tous présents » et « reprendre le plan comme
  //  réel » indiscernables au moment précis où on les confirme.
  //
  //  Il s'écrit `okLabel: tatLabel` et jamais en abrégé (`okLabel`). La garde
  //  du n°145 LIT LE TEXTE du fichier : elle cherche `okLabel:` dans chaque
  //  `frage({…})`. Un abrégé passerait le scan sans qu'aucun œil, ni humain
  //  ni banc, ne puisse vérifier que la variable porte vraiment un mot — et
  //  une garde statique ne doit pas avoir à deviner.
  const bestaetige = async (titel, text, auftraege, uebersprungen, tatLabel) => {
    const details = [
      `${tt("Betroffen")}: ${auftraege.length}`,
      ...(uebersprungen.length
        ? [`${tt("Übersprungen")}: ${uebersprungen.map((u) => `${u.name} (${u.grund})`).join(" · ")}`]
        : []),
    ].join("\n");
    return frage({ titel, text, details, okLabel: tatLabel });
  };

  const nurZukunft = (u) => u.length > 0 && u.every((x) => x.grund === BEFUND_IN_DER_ZUKUNFT); const kastenAnwesend = (k) => mitLauf(async () => {   // P022-1 : un Kasten entier à venir dit POURQUOI rien n'est posé
    const { auftraege, uebersprungen } = kastenAnwesendAuftrag(k,
      { akteur, rolle: drole, kanal: regel.kanal, heute: heuteIso });
    if (!auftraege.length) {
      sage(nurZukunft(uebersprungen) ? tt(BEFUND_IN_DER_ZUKUNFT) : tt("Nichts zu setzen — jede Zeile ist schon qualifiziert."), "err");
      return;
    }
    if (!await bestaetige(tt("Alle anwesend"),
      tt("Für diesen Kasten wird jede noch offene Zeile auf „anwesend“ gesetzt."),
      auftraege, uebersprungen, tt("Alle anwesend"))) return; const spaet = await spaeterGrund(k); if (!spaet.ok) return; if (spaet.grund) for (const a of auftraege) a.grund = spaet.grund;   // mois clos : le motif part avec chaque ordre
    // 16.10.2026 · BUGS-947 S206-2 — CE QUI A ETE POSE RESTE REPRENABLE, MEME
    // SI LA BOUCLE CASSE EN CHEMIN. Un refus sur la troisieme ligne (mois
    // clos, reseau) sautait `merkeRuecknahme` : les deux premieres etaient
    // bien qualifiees, et la pile ne les connaissait pas — plus aucun moyen
    // d'annuler depuis l'ecran. On note donc ce qui est VRAIMENT passe, et on
    // le pose a la pile dans tous les cas.
    let gelegt = []; const verpasst = [];   // REV-ZB-19 : les lignes qualifiées par un autre depuis l'écran
    try {
      const r = await zeitbefundReiheLegen("qualifizieren", auftraege, (a, x) => zeitbefundRepository.qualifizieren({ ...a, ...x }), (e, a) => { if (!e || e.message !== tt(PRAESENZ_INZWISCHEN)) return false; verpasst.push(a.person.name); return true; });
      gelegt = r.gelegt; if (r.fehler) throw r.fehler;
    } finally {
      // Ce qui part à la pile, ce sont les ORDRES PASSÉS — pas les lignes de
      // l'écran. Les sautées n'y entrent donc jamais, et une annulation ne
      // peut pas reprendre ce que ce geste n'a pas posé.
      if (gelegt.length) {
        merkeRuecknahme({ art: "qualifizierung", zeilen: gelegt, label: tt("Alle anwesend") });
      }
    }
    sage(`${tt("Gesetzt")}: ${gelegt.length}` + (verpasst.length ? ` · ${tt("inzwischen von jemand anderem gesetzt, nicht geändert")}: ${verpasst.join(", ")}` : ""), verpasst.length ? "err" : undefined);
  });

  const kastenNachPlan = (k) => mitLauf(async () => {
    const { eintraege, uebersprungen } = kastenNachPlanAuftrag(k);
    if (!eintraege.length) {
      sage(tt("Nichts zu übernehmen — keine Zeile ohne Ist-Zeit mit Planzeit."), "err");
      return;
    }
    // La confirmation EXPLICITE que `nachPlanFehler` exige : reprendre le plan
    // comme réel fabrique un Befund à partir d'un Plan (fondation F2), et
    // jamais par défaut.
    if (!await bestaetige(tt("Planzeiten als Ist übernehmen"),
      tt("Planzeiten als Ist übernehmen ist eine Entscheidung — die Quelle heißt „nach Plan“."),
      eintraege, uebersprungen, tt("Übernehmen"))) return; const spaet = await spaeterGrund(k); if (!spaet.ok) return;
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege, akteur, rolle: drole, grund: spaet.grund });
    // Lot H4 (U-ZE-05) : ce que le geste n'a PAS touché voyage avec la pile, pour se dire au retrait.
    if (r && r.anzahl) merkeRuecknahme({ art: "nach_plan", eintraege,
      unberuehrt: ruecknahmeUebersprungen(uebersprungen, r.uebersprungen),
      label: tt("Planzeiten als Ist übernehmen") });
    sage(`${tt("Übernommen")}: ${(r && r.anzahl) || 0}`
      + ((r && r.uebersprungen && r.uebersprungen.length)
        ? ` · ${tt("Übersprungen")}: ${r.uebersprungen.map((u) => `${u.name} (${u.grund})`).join(" · ")}`
        : ""));
  });

  const kastenDurchfuehrung = (k) => mitLauf(async () => {
    const { auftraege, uebersprungen } = kastenDurchfuehrungAuftrag(k,
      { status: "durchgefuehrt", akteur, rolle: drole, kanal: regel.kanal, heute: heuteIso });
    if (!auftraege.length) {
      sage(nurZukunft(uebersprungen) ? tt(BEFUND_IN_DER_ZUKUNFT) : tt("Nichts zu befunden — jede Zeile ist schon befundet."), "err");
      return;
    }
    if (!await bestaetige(tt("Kasten als durchgeführt befunden"),
      tt("Jede noch offene Zeile dieses Kastens wird als durchgeführt befundet."),
      auftraege, uebersprungen, tt("Befunden"))) return; const spaet = await spaeterGrund(k); if (!spaet.ok) return;
    const verpasst = [], abgesagt = [], r = await zeitbefundReiheLegen("durchfuehrungSetzen", spaet.grund ? auftraege.map((a) => ({ ...a, notiz: spaet.grund })) : auftraege, (a, x) => zeitbefundRepository.durchfuehrungSetzen({ ...a, ...x }), (e, a) => { if (e && e.message === tt(DURCHFUEHRUNG_INZWISCHEN)) { verpasst.push(a.person.name); return true; } if (e && e.absage) { abgesagt.push(a.person); return true; } return false; }); if (r.fehler) throw r.fehler;   // REV-ZB-19 : une ligne constatée par un autre depuis l'écran reste telle quelle
    sage(`${tt("Befundet")}: ${auftraege.length - verpasst.length - abgesagt.length}` + (verpasst.length ? ` · ${tt("inzwischen von jemand anderem gesetzt, nicht geändert")}: ${verpasst.join(", ")}` : "") + (abgesagt.length ? ` · ${abgesagtSatz(abgesagt)}` : ""), verpasst.length || abgesagt.length ? "err" : undefined);
  });

  const abwesenheitEintragen = () => mitLauf(async () => {
    const p = await frage({ titel: tt("Abwesenheit über einen Zeitraum"), gefahr: false,   // P015-F9 : rien n'est effacé
      text: tt("Name, Art, von und bis — durch Semikolon getrennt."),
      okLabel: tt("Abwesenheit eintragen"),
      eingabe: { label: "Name; Urlaub|Krank; 2026-09-21; 2026-09-25", pflicht: true, vorgabe: abwEingabe.current } });
    if (!p || !p.ok) return; abwEingabe.current = String(p.text || "");   // rev ③ : gardée tant que la porte n'a pas écrit
    const [eingabeName, art, von, bis] = String(p.text || "").split(";").map((x) => clean(x));
    // R3.3 : la graphie et l'identifiant de la fiche — le Wochenplan lit par la graphie.
    const person = abwesenheitPerson(data && data.stammdaten, eingabeName);
    if (person.fehler) { sage(`${tt(person.fehler)}: ${eingabeName}`, "err"); return; }
    const name = person.name;
    // CE QUI MANQUE SE DIT AVANT LA PORTE, ET SE NOMME. La porte refuserait
    // elle aussi — c'est elle qui tient la règle — mais elle ne peut pas dire
    // LAQUELLE des quatre parties a été oubliée dans une ligne saisie à la
    // volée, et un refus qui ne nomme pas déplace la question (§5.2).
    const fehlt = [!name && tt("Name"), !art && tt("Art"),
      !von && tt("von"), !bis && tt("bis")].filter(Boolean);
    if (fehlt.length) { sage(`${tt("Es fehlt")}: ${fehlt.join(", ")}`, "err"); return; }
    const e = await zeitbefundRepository.abwesenheitEintragen({ person: { name }, maId: person.maId, art,
      von, bis, akteur, rolle: drole, kanal: regel.kanal, clientRequestId: neuerRuf() });
    if (e && e.id) merkeRuecknahme({ art: "abwesenheit", antragId: e.id, eintrag: e,
      label: `${tt("Abwesenheit")} · ${name}` });
    // 27.10.2026 · R3.2 — la MÊME suite que l'Antrag accordé : compte d'Urlaub,
    // libération par l'Einsatzleitung, Krank im Urlaub, message au Mitarbeiter.
    // Un rejeu (même clientRequestId) rend l'entrée déjà posée : la suite est
    // idempotente (compte par antragId, avis et message par clef).
    if (e && e.id) await abwesenheitWirkung({ vorher: null, nachher: e, data,
      antraege: [...(Array.isArray(antraege) ? antraege : []).filter((x) => x && x.id !== e.id), e],
      akteur, sage, setMsgs, herkunft: "zeiterfassung" });
    sage(e && e.status === "eingereicht" ? tt("Urlaub als Antrag eingetragen — die Lohnbuchhaltung genehmigt ihn und bucht ihn vom Urlaubskonto ab.") : tt("Abwesenheit eingetragen.")); abwEingabe.current = "";   // rev ③ : écrite → la boîte suivante repart vide
  });

  // ------------------------------------------------------------
  //  L'ANNULATION DANS LA SESSION.
  //
  //  Elle passe par les portes SŒURS de Z1 — jamais par une réécriture à
  //  blanc. Chacune exige un MOTIF (« une rücknahme sans motif est une
  //  disparition ») : l'écran le demande, et refuse en le disant si la
  //  personne n'en donne pas.
  //
  //  LA DURCHFÜHRUNG N'EST PAS DANS CETTE PILE, et c'est dit : son constat n'a
  //  pas de porte de retour dans Z1 ; l'annuler ici reviendrait à réécrire le
  //  magasin par-dessus une règle qui ne l'a pas prévu.
  // ------------------------------------------------------------
  const zurueck = (e) => mitLauf(async () => {
    const g = await frage({ titel: tt("Rücknahme"),
      text: tt("Eine Rücknahme braucht einen Grund."),
      okLabel: tt("Zurücknehmen"),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true } });
    if (!g || !g.ok || !clean(g.text)) {
      sage(tt("Eine Rücknahme braucht einen Grund."), "err");
      return;
    }
    const grund = clean(g.text);
    // 01.10.2026 · clause 310, constat ② : le retrait « nach Plan » rend les
    // lignes qu'il a SAUTÉES (`uebersprungen`, avec leur motif), et l'écran
    // disait « Zurückgenommen. » sans les nommer. Elles se disent maintenant.
    let uebersprungen = [];
    if (e.art === "nach_plan") {
      const r = await zeitbefundRepository.kastenNachPlanZuruecknehmen({ eintraege: e.eintraege,
        akteur, rolle: drole, grund });
      uebersprungen = ruecknahmeUebersprungen(r && r.uebersprungen, e.unberuehrt);
    } else if (e.art === "qualifizierung") {
      for (const z of e.zeilen || []) {
        await zeitbefundRepository.qualifizierungZuruecknehmen({ sid: z.sid, tag: z.tag,
          person: z.person, ort: z.ort, akteur, rolle: drole, grund });
      }
    } else if (e.art === "abwesenheit") {
      const weg = await zeitbefundRepository.abwesenheitZuruecknehmen({ antragId: e.antragId,
        akteur, rolle: drole, grund });
      // 27.10.2026 · R3.2 : la reprise rend les jours au compte (elle les
      // effaçait sans storno) et le dit au Mitarbeiter ; le motif suit.
      await abwesenheitWirkung({ vorher: weg || e.eintrag || null, nachher: null, data,
        akteur, sage, setMsgs, herkunft: "zeiterfassung", grund,
        korrektur: { rolle: drole, grund } });
    }
    setRuecknahmen((l) => l.filter((x) => x.ts !== e.ts));
    if (uebersprungen.length) {
      sage(tt("Zurückgenommen.") + " " + tt("Nicht zurückgenommen") + ": "
        + uebersprungen.map((u) => u.name + " (" + tt(u.grund) + ")").join(", "), "warn");
    } else {
      sage(tt("Zurückgenommen."));
    }
  });

  // ------------------------------------------------------------
  //  LES DEUX SORTIES ET LA CLÔTURE.
  //
  //  Ce sont les fonctions pures qui composent ; l'écran les remet à son hôte
  //  (`onExport`). Sans hôte, le bouton REFUSE et dit pourquoi — il n'invente
  //  pas une destination.
  // ------------------------------------------------------------
  const wo = (ziel) => exportWo({ ziel, hatExport: !!onExport, ziele: exportZiele });
  // 01.10.2026 · tranché par la fenêtre 1 : au Lohn-Monat (la porte qui a un
  // mois), « An den Nachweis » renverrait au Lohn-Monat lui-même — un
  // mensonge poli. Sans consommateur de `fuerNachweis`, le bouton n'y figure
  // pas ; il reviendra avec son consommateur.
  const nachweisKnopf = !(sicht === "lohn" && monat);
  const exportieren = (ziel) => {
    if (wo(ziel)) { sage(tt(wo(ziel)), "err"); return; }
    const daten = ziel === "nachweis"
      ? fuerNachweis(befunde, { monat })
      : fuerLnwVorbereitung(befunde);
    if (daten == null) { sage(tt("Noch nicht gemessen — es gibt nichts zu übergeben."), "err"); return; }
    onExport(ziel, daten);
    sage(tt("Übergeben."));
  };

  /** La clôture du mois. Le MOTIF du refus vient de la logique pure (quatre
   *  causes distinctes, §5.2), et il sert au `disabled` comme au `title` : une
   *  règle écrite deux fois finit par se contredire. On ne l'appelle jamais
   *  sans mois — un `null` remis à l'hôte fermerait « le mois de personne ». */
  const abschlussSperre = (() => {
    const s = abschlussSperrGrund({ hatZiel: !!onMonatAbschliessen,
      darf, refus, monat, hindernis: sperre });
    if (!s.grund) return "";
    // La clé se traduit, les NOMS s'accrochent après : une clé qui porterait
    // les noms ne se retrouverait dans aucun dictionnaire (S74).
    return s.namen.length ? `${tt(s.grund)}: ${s.namen.join(", ")}` : tt(s.grund);
  })();

  const abschliessen = () => {
    if (abschlussSperre) { sage(abschlussSperre, "err"); return; }
    onMonatAbschliessen(sperre.monat);
  };

  // ------------------------------------------------------------
  //  30.09.2026 · I1 (update 16) — LA CLÔTURE LISTE CE QUE LES TROIS N'ONT
  //  PAS ENCORE VU, ET NE BLOQUE RIEN.
  //
  //  Le concept, mot pour mot : « La clôture du mois montre les écarts que les
  //  trois n'ont pas encore vus » — et, deux phrases plus haut : « Ce regard
  //  ne bloque pas la paie ; il la rend visible. » Les deux tiennent ensemble
  //  ici : la liste s'affiche À CÔTÉ du bouton, et `abschlussSperre` n'est pas
  //  touché. Un écran qui empêcherait de clore pour un regard manquant
  //  contredirait la clause qu'il prétend servir.
  //
  //  POURQUOI ICI ET PAS DANS `src/modules/abschluss`. Cet écran tient DÉJÀ
  //  `befunde` (les Zeitbefunde composés du mois) et `monat` ; c'est aussi lui
  //  qui porte le bouton qui ferme le mois. Le brancher dans `abschluss`
  //  aurait obligé cet autre module à recomposer les mêmes Zeitbefunde —
  //  une seconde source pour un seul fait, et le premier correctif les aurait
  //  fait diverger (c'est exactement le défaut que l'update 10 répare côté
  //  Lohn).
  //
  //  `null` NE SE LIT PAS « RIEN À VOIR ». Tant que `befunde` n'a pas été
  //  mesuré, `ungeseheneAbrechnungen` rend `null` et la bande dit
  //  « nicht gemessen » au lieu d'un silence qu'on prendrait pour un feu vert.
  // ------------------------------------------------------------
  const ungesehen = useMemo(
    () => ungeseheneAbrechnungen(befunde, { monat }),
    [befunde, monat]);

  // ------------------------------------------------------------
  //  LE CLAVIER. Les flèches déplacent le regard, Entrée déplie la case,
  //  Échap la replie. La décision est pure (`tastenZiel`) ; ici, seul le
  //  focus est posé.
  // ------------------------------------------------------------
  const aufTaste = (ev) => {
    // UN CHAMP DE SAISIE GARDE SES FLÈCHES. Sans cette borne, une flèche
    // gauche dans un champ d'heure déplacerait le regard au lieu du curseur —
    // et la saisie deviendrait impossible au clavier, ce qui est l'inverse du
    // but. Échap, lui, ferme toujours : c'est le geste de sortie.
    const cible = ev.target && ev.target.tagName;
    const saisie = cible === "INPUT" || cible === "SELECT" || cible === "TEXTAREA";
    if (saisie && ev.key !== "Escape") return;
    const ziel = tastenZiel({ zeilen: flach, aktuell: zelle, taste: ev.key });
    if (!ziel) return;
    ev.preventDefault();
    if (ziel.art === "schliessen") { setOffen(""); return; }
    if (ziel.art === "oeffnen") { setOffen(ziel.ziel); return; }
    setZelle(ziel.ziel);
    const el = gitterRef.current && gitterRef.current.querySelector(`[data-zelle="${ziel.ziel}"]`);
    if (el && el.focus) el.focus();
  };

  const markeUm = (id) => setMarken((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  // ------------------------------------------------------------
  //  LE RENDU.
  // ------------------------------------------------------------
  const zusatzFehlt = zusatzQ.isError;

  return (
    <div className="ze" data-anker="ze-schirm" onKeyDown={aufTaste}>
      <header className="schirm-kopf ze-kopf" data-anker="ze-kopf">
        <div className="ze-kopf-t">
          <h2>{tt(regel.titel)}</h2>
          <p className="schirm-sub schirm-lese">{tt(regel.zweck)}</p>
        </div>
        <div data-anker="U-ZE-12" className="schirm-akt ze-akt">
          {rolleAus && wo("nachweis") ? null : <>{nachweisKnopf && <button type="button" className="btn-ghost" data-anker="ze-export-nachweis" data-woanders={wo("nachweis") ? "" : undefined}
            disabled={!!wo("nachweis") || befunde == null}
            title={wo("nachweis") ? tt(wo("nachweis"))
              : befunde == null ? tt("Noch nicht gemessen — es gibt nichts zu übergeben.") : ""}
            onClick={() => exportieren("nachweis")}>{tt("An den Nachweis")}</button>}</>}
          {!(rolleAus && wo("lnw")) && <button type="button" className="btn-ghost" data-anker="ze-export-lnw" data-woanders={wo("lnw") ? "" : undefined}
            disabled={!!wo("lnw") || befunde == null}
            title={wo("lnw") ? tt(wo("lnw"))
              : befunde == null ? tt("Noch nicht gemessen — es gibt nichts zu übergeben.") : ""}
            onClick={() => exportieren("lnw")}>{tt("An die LNW-Vorbereitung")}</button>}
          {!rolleAus && <button type="button" className="btn-prim" data-anker="ze-abschluss" data-woanders={onMonatAbschliessen ? undefined : ""}
            disabled={!!abschlussSperre} title={abschlussSperre}
            onClick={abschliessen}>{tt("Monat abschließen")}</button>}<IstOhnePerson drole={drole} toast={toast} />
        </div>
        {(() => {
          // Ce que cette porte ne fait pas, et OÙ cela se fait — écrit, pas
          // seulement au survol : au téléphone, un title ne se lit pas.
          const ailleurs = [nachweisKnopf ? wo("nachweis") : "", wo("lnw"),
            onMonatAbschliessen ? "" : ABSCHLUSS_OHNE_ZIEL].filter(Boolean);
          return ailleurs.length && sicht !== "sakra" && !rolleAus ? (   // MA-TELEFON 23.12 : les boutons cachés au Sakra n'ont plus de phrase qui les explique
            <p className="ze-wo" data-anker="ze-wo">
              {ailleurs.map((t) => <span key={t}>{tt(t)}</span>)}
            </p>
          ) : null;
        })()}
      </header>{zeitLageAn() && !maSitzung && sicht !== "sakra" && alleZeilen && <LageZuerst lage={zeitLage(alleZeilen, { darfFreigeben })} onListe={(f) => { setMarken([]); setWahl({ baustelle: "", person: "", kanal: "" }); setNur(f.eintraege); setTimeout(() => { const e = document.querySelector(".ze-filter"); if (e) e.scrollIntoView({ block: "start", behavior: "smooth" }); }, 60); }} />}<ZeitbefundAbgleichPanel zeilen={alleZeilen} darf={darfFreigeben} refus={refusFreigeben} onFreigeben={rolleAus ? null : istFreigeben} sicht={sicht} />

      {/* ============================================================
          30.09.2026 · I1 (update 16, clause 222) — CE QUE LA CLÔTURE MONTRE
          SANS L'EMPÊCHER.

          « La clôture du mois montre les écarts que les trois n'ont pas
          encore vus » · « Ce regard ne bloque pas la paie ; il la rend
          visible. » La bande NOMME chaque écart — la personne, le jour, le
          chantier, et QUI manque encore — et le bouton « Monat abschließen »
          reste exactement aussi actif qu'avant. Elle ne paraît que sur un
          mois : sur une semaine, « les écarts non vus du mois » n'aurait pas
          de sujet.
          ============================================================ */}
      {monat ? (
        <div className="ze-ungesehen" data-anker="ze-abschluss-ungesehen">
          {ungesehen == null ? (
            <span className="ze-unbekannt" data-anker="ze-abschluss-ungesehen-ungemessen">
              {tt("Noch nicht gemessen — offene Blicke sind nicht gezählt.")}</span>
          ) : ungesehen.length === 0 ? (
            <span className="wchip green ze-chip" data-anker="ze-abschluss-ungesehen-keine">
              {tt("Alle Abrechnungen sind angesehen")}</span>
          ) : (<>
            <span className="wchip amber ze-chip" data-anker="ze-abschluss-ungesehen-zahl">
              {`${ungesehen.length} ${tt("Abrechnungen noch nicht von allen angesehen")}`}</span>
            <span className="ze-abr-q" data-anker="ze-abschluss-ungesehen-frei">
              {tt("Der Blick hält den Abschluss nicht auf.")}</span>
            <ul className="ze-ungesehen-liste">
              {ungesehen.map((u) => (
                <li key={u.abrechnungId || u.id} data-anker="ze-abschluss-ungesehen-zeile">
                  <b>{u.person.name || tt("ohne Namen")}</b>
                  <span className="ze-abr-q">
                    {[u.tag ? berlinDatum(u.tag) : "", u.baustelle, u.label].filter(Boolean).join(" · ")}</span>
                  <span className="ze-abr-q" data-anker="ze-abschluss-ungesehen-offen">
                    {`${tt("Offen")}: ${u.offen.map((r) => tt(ROLLE_WORT[r] || r)).join(", ")}`}</span>
                </li>
              ))}
            </ul>
          </>)}
        </div>
      ) : null}

      {/* Les filtres COLLENT sous l'en-tête : au téléphone, on descend une
          longue liste et on doit pouvoir la resserrer sans remonter. Chaque
          marque montre ce qu'elle retiendrait SEULE. */}
      <div className="ze-filter" data-anker="ze-filter" role="group"
        aria-label={tt("Filter")}>{nur && <button type="button" className="ze-f ze-f-an" aria-pressed="true" data-anker="ze-nur-weg" onClick={() => setNur(null)}>{tt("Alle Personentage zeigen")}</button>}
        {FILTER_MARKEN.map((f) => (
          <button key={f.id} type="button" data-anker={`ze-filter-${f.id}`}
            className={`ze-f${marken.includes(f.id) ? " ze-f-an" : ""}`}
            aria-pressed={marken.includes(f.id)}
            disabled={zahlen == null}
            title={zahlen == null ? tt("Noch nicht gemessen — der Filter hat nichts zu zählen.") : ""}
            onClick={() => markeUm(f.id)}>
            {tt(f.label)}
            <span className="ze-f-z" data-voll={zahlen != null && zahlen[f.id] > 0 ? "" : undefined}>{zahlen == null ? tt("nicht gemessen") : zahlen[f.id]}</span>
          </button>
        ))}
        <label className="ze-f-feld">
          <span className="lbl">{tt("Baustelle")}</span>
          <JosanWahl className="inp" data-anker="ze-filter-baustelle" value={wahl.baustelle}
            onChange={(e) => setWahl({ ...wahl, baustelle: e.target.value })}>
            <option value="">{tt("Alle")}</option>
            {(werte ? werte.baustellen : []).map((b) => <option key={b} value={b}>{b}</option>)}
          </JosanWahl>
        </label>
        <label className="ze-f-feld">
          <span className="lbl">{tt("Person")}</span>
          <JosanWahl className="inp" data-anker="ze-filter-person" value={wahl.person}
            onChange={(e) => setWahl({ ...wahl, person: e.target.value })}>
            <option value="">{tt("Alle")}</option>
            {(werte ? werte.personen : []).map((p) => <option key={p} value={p}>{p}</option>)}
          </JosanWahl>
        </label>
        <label className="ze-f-feld">
          <span className="lbl">{tt("Erfasst von")}</span>
          <JosanWahl className="inp" data-anker="ze-filter-kanal" value={wahl.kanal}
            onChange={(e) => setWahl({ ...wahl, kanal: e.target.value })}>
            <option value="">{tt("Alle")}</option>
            {(werte ? werte.kanaele : []).map((k) =>
              <option key={k} value={k}>{tt(KANAL_WORT[k] || k)}</option>)}
          </JosanWahl>
        </label>
      </div>

      {meldung ? <p className="ze-meldung" data-anker="ze-meldung" role="status">{meldung}</p> : null}
      {zusatzFehlt ? (
        <p className="ze-warnung" data-anker="ze-zusatz-fehlt">
          {tt("Die Herkunft der Werte konnte nicht gelesen werden — sie steht auf „nicht gemessen“, nicht auf „keine“.")}
        </p>
      ) : null}

      {/* L'ÉTAT VIDE DIT POURQUOI. Trois motifs distincts, jamais confondus :
          la vue ne peut rien montrer, la lecture n'a pas eu lieu, ou le filtre
          a tout écarté. Un « keine » unique les mélangerait. */}
      {hindernis ? (
        <div className="empty" data-anker="ze-leer-sicht">
          {tt("Diese Ansicht zeigt nichts.")}
          <span className="empty-grund">{tt(hindernis)}</span>
        </div>
      ) : zeilen == null ? (
        <div className="empty" data-anker="ze-leer-ungemessen">
          {tt("Noch nicht gemessen.")}
          <span className="empty-grund">
            {tt("Ohne Woche oder Monat wurde nichts gelesen — das ist kein leerer Tag.")}
          </span>
        </div>
      ) : !zeilen.length ? (
        <div className="empty" data-anker="ze-leer-filter">
          {tt("Keine Zeile in dieser Auswahl.")}
          <span className="empty-grund">
            {(marken.length || wahl.baustelle || wahl.person || wahl.kanal)
              ? tt("Die Filter schließen alles aus — einen davon lösen.")
              : tt("Für diesen Zeitraum liegt keine Schicht und keine Abwesenheit vor.")}
          </span>
        </div>
      ) : (
        <div className="ze-gitter" ref={gitterRef} data-anker="ze-gitter">
          {(gruppen || []).map((g) => (
            <section key={g.id} className="card ze-gruppe" data-anker="ze-gruppe">
              <div className="card-kopf ze-gruppe-kopf">
                <span className="ze-gruppe-name">
                  {g.ohneBaustelle ? tt("Ohne Baustelle (Abwesenheit)") : g.baustelle}
                </span>
                <span className="n">{g.offen
                  ? `${g.offen} ${tt("offen")}`
                  : tt("nichts offen")}</span>
              </div>
              {/* R3.4 · un Kasten loin de l'écran attend sous un gabarit
                  (SichtbarBlock) : un mois de 400 lignes ne pose plus 400 × 5
                  champs avant le premier dessin. Les trois premiers d'emblée. */}
              {g.kaesten.map((k) => (
                <SichtbarBlock key={k.id} sofort={(kastenNr.get(k.id) || 0) < 3}
                  hoehe={90 + Math.min(600, 190 * k.zeilen.length)}>
                <div className="ze-kasten" data-anker="ze-kasten">
                  <div className="ze-kasten-kopf">
                    <span className="ze-kasten-tag">{k.tag ? berlinDatum(k.tag) : tt("ohne Datum")}{kommtNoch(k) ? <span className="wchip slate ze-chip" data-anker="ze-kommt-noch">{tt("kommt noch")}</span> : null}</span>
                    {!rolleAus && <div className="ze-kasten-akt">
                      <button type="button" className="btn-ghost" data-anker="ze-alle-anwesend"
                        disabled={!darf || !k.kasten || laeuft || !!kastenZu(k) || kommtNoch(k)}
                        title={!darf ? refus : kastenZu(k) ? tt(kastenZu(k)) : kommtNoch(k) ? tt(BEFUND_IN_DER_ZUKUNFT) : !k.kasten
                          ? tt("Ohne Schicht gibt es keine Kastenzelle.") : ""}
                        onClick={() => kastenAnwesend(k)}>{tt("Alle anwesend")}</button>
                      <button type="button" className="btn-ghost" data-anker="ze-nach-plan"
                        disabled={!darf || !k.kasten || laeuft || !!kastenZu(k) || kommtNoch(k)}
                        title={!darf ? refus : kastenZu(k) ? tt(kastenZu(k)) : kommtNoch(k) ? tt(BEFUND_IN_DER_ZUKUNFT) : !k.kasten
                          ? tt("Ohne Schicht gibt es keine Kastenzelle.") : ""}
                        onClick={() => kastenNachPlan(k)}>{tt("Planzeiten übernehmen")}</button>
                      <button type="button" className="btn-ghost" data-anker="ze-kasten-durchgefuehrt"
                        disabled={!darf || !k.kasten || laeuft || !!kastenZu(k) || kommtNoch(k)}
                        title={!darf ? refus : kastenZu(k) ? tt(kastenZu(k)) : kommtNoch(k) ? tt(BEFUND_IN_DER_ZUKUNFT) : !k.kasten
                          ? tt("Ohne Schicht gibt es keine Kastenzelle.") : ""}
                        onClick={() => kastenDurchfuehrung(k)}>{tt("Kasten durchgeführt")}</button>
                    </div>}
                  </div>
                  <div className="tbl-wrap ze-tbl-wrap">
                    <table className="tbl ze-tbl">
                      <thead>
                        <tr>
                          <th>{tt("Person")}</th>
                          <th>{tt("Plan")}</th>
                          {sicht !== "sakra" ? <th>{tt("Ist (Sakra/Team)")}</th> : null}<th>{sicht === "lohn" ? tt("Ist (Lohn-Manager)") : tt("Ist")}</th>{/* Proprietaire, 28.10.2026 : Soll (Plan), Ist du Sakra et de son équipe, Ist du Lohn-Manager — côte à côte */}
                          <th className="num">{tt("Abweichung")}</th>
                          {/* UPDATE 16 : la double valeur. L'en-tête nomme
                              QUI décompte — « Abrechnung » seul laisserait
                              croire à un calcul, alors que c'est une
                              décision signée. */}
                          <th data-anker="ze-kopf-abrechnung">{tt("Abrechnung (Lohn-Manager)")}</th>
                          <th>{tt("Präsenz")}</th>
                          <th>{tt("Durchführung")}</th>
                          <th>{tt("Mehr")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {k.zeilen.map((z) => (
                          <ZeiterfassungZeile key={z.id} z={z} darf={darf} refus={refus} istSperre={istSperreVon(z)} spaetSperre={kastenZu(z)}
                            laeuft={laeuft} sicht={sicht} rolleAus={rolleAus}
                            zelle={zelle.startsWith(`${z.id}::`) ? zelle : ""} setZelle={setZelle}
                            offen={String(offen || "").startsWith(`${z.id}::`) ? offen : ""} setOffen={setOffen}
                            onPraesenz={fest.onPraesenz} onIst={fest.onIst}
                            onIstFreigeben={fest.onIstFreigeben} darfFreigeben={darfFreigeben}
                            refusFreigeben={refusFreigeben}
                            onDurchfuehrung={fest.onDurchfuehrung}
                            onKorrektur={fest.onKorrektur}
                            darfAbrechnen={darfAbrechnen} refusAbrechnen={refusAbrechnen}
                            darfSehen={darfSehen} refusSehen={refusSehen} eigeneRolle={drole}
                            onAbrechnen={fest.onAbrechnen} onAbrechnungZurueck={fest.onAbrechnungZurueck}
                            onGesehen={fest.onGesehen}
                            nachtrag={nachtragFest}
                            onHistorie={fest.onHistorie}
                            onKlaerung={klaerungErreichbar ? onKlaerung : null} klaerungGrund={onKlaerung && !klaerungErreichbar ? tt(KLAERUNG_OHNE_LN) : ""} />
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                </SichtbarBlock>
              ))}
            </section>
          ))}
        </div>
      )}

      {historie ? (
        <HistorieTafel zeile={zeileVon(historie)} verlauf={verlauf} liest={verlaufLiest} onErneut={verlaufNeuLesen} onMehr={(z) => setVerlauf((l) => dazu(l || [], z))}
          onSchliessen={() => setHistorie("")} />
      ) : null}

      {/* LES ACTIONS AU POUCE. Sous 430 px, `.aktionen-unten` devient une
          colonne collante en bas : la pile d'annulation de la session est là
          où le pouce se trouve, pas en haut de page. */}
      {!rolleAus && <div className="aktionen-unten ze-unten" data-anker="ze-unten">
        <button type="button" className="btn-ghost" data-anker="ze-abwesenheit"
          disabled={!darf || laeuft}
          title={!darf ? refus : ""}
          onClick={abwesenheitEintragen}>{tt("Abwesenheit über einen Zeitraum")}</button>
        <button type="button" className="btn-danger" data-anker="ze-ruecknahme"
          disabled={!darf || !ruecknahmen.length || laeuft}
          title={!darf ? refus : !ruecknahmen.length
            ? tt("In dieser Sitzung wurde nichts gesetzt, das sich zurücknehmen ließe.") : ""}
          onClick={() => ruecknahmen[0] && zurueck(ruecknahmen[0])}>
          {tt("Letzten Schritt zurücknehmen")}
          {ruecknahmen.length ? <span className="ze-n">{ruecknahmen.length}</span> : null}
        </button>
      </div>}
    </div>
  );
}

// ============================================================
//  UNE LIGNE — UNE PERSONNE, UNE JOURNÉE.
//
//  Au téléphone, cette même ligne devient une CARTE d'une colonne : c'est le
//  bloc de styles qui la replie (`.ze-tbl` en `display:block` sous 430 px),
//  pas un second composant — deux rendus pour une ligne divergeraient.
// ============================================================
export const ZeiterfassungZeile = memo(function ZeiterfassungZeile({ z, darf, refus, istSperre = null, spaetSperre = "", laeuft, sicht, zelle, setZelle, rolleAus = false,
  offen, setOffen, onPraesenz, onIst, onDurchfuehrung, onKorrektur, onHistorie, onKlaerung, klaerungGrund = "",
  onIstFreigeben = null, darfFreigeben = false, refusFreigeben = "",
  darfAbrechnen = false, refusAbrechnen = "", darfSehen = false, refusSehen = "",
  eigeneRolle = "", onAbrechnen = null, onAbrechnungZurueck = null, onGesehen = null,
  nachtrag = null }) {
  const [von, setVon] = useState((z.ist && z.ist.von) || "");
  const [bis, setBis] = useState((z.ist && z.ist.bis) || "");
  const zfm = zfMineursAn();   // T41 · P1 P17 · ZF-m3 : AUS, ni champ ni pause saisie (aujourd'hui)
  const [pause, setPause] = useState(((z.ist && z.ist.pause != null) ? String(z.ist.pause) : ""));   // ZF-m3 : la pause DÉCLARÉE (minutes), vide = la règle
  const pauseGleich = !zfm || pause === ((z.ist && z.ist.pause != null) ? String(z.ist.pause) : "");   // T41 P17 ZF-m3
  const [grund, setGrund] = useState(z.praesenz.grund || "");
  // 01.10.2026 · Wortlaut 311, constat ① de la clause 310 (VÉRIFIÉ À L'ÉCRAN :
  // build de démonstration, porte Durchführung › « zeit ») — LE VERROU MORT.
  // Choisir « abwesend » appelait la porte avec un motif vide ; la porte
  // refusait (« Grund ist Pflicht »), la liste revenait à l'état d'avant, et
  // le champ du motif n'apparaissait QUE sur une ligne déjà « abwesend » :
  // aucune absence ne pouvait être posée par cet écran. Désormais le choix
  // « abwesend » OUVRE le champ sans rien écrire, et c'est le motif saisi qui
  // pose l'absence par la même porte. Aucune règle n'est assouplie : sans
  // motif, rien ne part.
  const [abwesendOffen, setAbwesendOffen] = useState(false); const [ausfallOffen, setAusfallOffen] = useState(false);   // même verrou mort pour « nicht durchgeführt » : le choix ouvre les motifs, le motif écrit
  const zeigtAbwesend = z.praesenz.status === "abwesend" || abwesendOffen;
  // L'état dérivé se repose quand la ligne change de valeur en magasin, sans
  // effet : schéma « état dérivé du rendu précédent » (doc React), le même que
  // PraesenzKontrolle emploie depuis le 10.09.
  const marke = `${z.id}|${(z.ist && z.ist.von) || ""}|${(z.ist && z.ist.bis) || ""}|${z.praesenz.grund || ""}` + (zfm ? `|${(z.ist && z.ist.pause) ?? ""}` : "");   // T41 P17 ZF-m3 : AUS, la marque reste celle d'aujourd'hui
  const [letzte, setLetzte] = useState(marke); const [gesehen, setGesehen] = useState({ id: z.id, von, bis }); const [fremd, setFremd] = useState(false);   // PR-tl-c-03 : `gesehen` = la valeur du magasin que le champ montrait
  if (letzte !== marke) { const nVon = (z.ist && z.ist.von) || "", nBis = (z.ist && z.ist.bis) || "", neueZeile = gesehen.id !== z.id;
    setLetzte(marke); setGesehen({ id: z.id, von: nVon, bis: nBis });   // PR-tl-c-03 : seul un champ NON modifié suit le magasin ; une frappe en cours reste, et l'écran dit que la valeur a changé
    const vonBleibt = !neueZeile && von !== gesehen.von && von !== nVon, bisBleibt = !neueZeile && bis !== gesehen.bis && bis !== nBis; if (!vonBleibt) setVon(nVon);
    if (!bisBleibt) setBis(nBis); setFremd(vonBleibt || bisBleibt);
    setPause(((z.ist && z.ist.pause != null) ? String(z.ist.pause) : ""));   // T41 P17 ZF-m3
    setGrund(z.praesenz.grund || "");
  }

  const ohneSchicht = !z.ort;
  const zPlan = plage(z.plan);
  const zIst = plage(z.ist); const zMeldung = plage(z.ist && z.ist.meldung);   // EXT-20 : l'Ist MELDÉ par le Sakra/l'équipe, à côté de l'Ist corrigé
  const sperrGrund = !darf ? refus
    : ohneSchicht ? tt("Diese Zeile hat keine Schicht — hier gibt es keine Zelle zu füllen.") : (spaetSperre ? tt(spaetSperre) : "");   // M1.ba-03b : mois clos + profil que §5.2 écarte — le refus de la porte, avant le clic
  // R3.3 · F4 (Inhaber via Koordinator) : le Sakra MELDE la présence de son équipe
  // (clause 226, `melden` — la porte juge l'équipe et le jour, le serveur
  // `schicht_team`) sans le droit général d'écrire la Zeiterfassung. Ist,
  // Durchführung et les gestes de masse restent fermés pour lui.
  const sperrPraesenz = sicht === "sakra" && !darf
    ? (ohneSchicht ? tt("Diese Zeile hat keine Schicht — hier gibt es keine Zelle zu füllen.") : (spaetSperre ? tt(spaetSperre) : ""))
    : sperrGrund; const sperrIst = istSperre == null ? sperrGrund : (ohneSchicht ? tt("Diese Zeile hat keine Schicht — hier gibt es keine Zelle zu füllen.") : (istSperre || (spaetSperre ? tt(spaetSperre) : "")));   // EXT-20 : la case Ist du Mitarbeiter suit SA règle (sa case, la Schicht du Sakra, jamais une case geprüft)

  const IstFeld = ZeitFeld; const istKlasse = sicht === "sakra" ? "inp ze-zf" : "inp ze-inp";   // 09.11 2c (Sakra) · N4 13.12 (app-A MOYEN) : ZeitFeld dans TOUTES les vues — le navigateur ne peint plus « --:-- » dans sa langue au bureau
  const zid = (sp) => zellId(z.id, sp);
  const aktiv = (sp) => (zelle === zid(sp) ? " ze-zelle-an" : "");
  // La case DÉPLIÉE (Entrée) : elle appartient à cette ligne, et elle nomme
  // la colonne ouverte. Échap la replie (`tastenZiel` → « schliessen »).
  const offeneSpalte = String(offen || "").startsWith(`${z.id}::`)
    ? String(offen).slice(z.id.length + 2) : "";

  return (
    <tr className={`ze-zeile${z.fehlt.length && !z.zukunft ? " ze-zeile-offen" : ""}`} data-anker="ze-zeile">
      <th scope="row" className="ze-person" data-label={tt("Person")}>
        <span className="ze-name" title={z.person.name}>{z.person.name}</span>
        {z.abwesenheit ? (
          <span className="wchip blue ze-chip" data-anker="ze-chip-abwesenheit">
            {tt(z.abwesenheit.art || "Abwesenheit")}
          </span>
        ) : null}
      </th>
      <td className="ze-plan" data-label={tt("Plan")}>
        {zPlan || <span className="ze-unbekannt">{tt("nicht geplant")}</span>}
        {z.plan && z.plan.funktion ? <span className="ze-funktion">{z.plan.funktion}</span> : null}
        {Array.isArray(z.weitereFunktionen) && z.weitereFunktionen.length ? (
          <span className="wchip amber ze-chip" data-anker="ze-doppelt-eingeteilt"
            title={tt("Auf dieser Schicht zweimal eingeteilt — die Präsenz gilt einmal")}>
            {tt("auch als")} {z.weitereFunktionen.join(", ")}
          </span>
        ) : null}
      </td>
      {sicht !== "sakra" ? (<td className="ze-plan" data-label={tt("Ist (Sakra/Team)")} data-anker="ze-ist-gemeldet">{zMeldung || <span className="ze-unbekannt">{tt("nicht gemeldet")}</span>}{zMeldung && z.ist.meldung.wer ? <span className="ze-funktion">{tt("durch")} {z.ist.meldung.wer}</span> : null}</td>) : null}<td className={`ze-ist${aktiv("ist")}`} data-label={sicht === "lohn" ? tt("Ist (Lohn-Manager)") : tt("Ist")}>
        <div className="ze-zeit" data-zelle={zid("ist")} tabIndex={0}
          onFocus={() => setZelle(zid("ist"))}>
          {/* 09.11 MA-DESIGN-2c (APRÈS-A, recette MA réelle) : chez la Sakra (Plan MA), le champ d'heure de la maison
              (ZeitFeld : « 07:00 Uhr » + icône), jamais l'input[time] nu du navigateur. N4 (13.12) : les vues Dispo aussi. */}
          <IstFeld className={istKlasse} type="time" value={von} aria-label={tt("Ist von")} leerText={sicht === "sakra" ? tt("von") : ""}
            data-anker="ze-ist-von" disabled={!!sperrIst || laeuft}
            title={sperrIst} onChange={(e) => setVon(e.target.value)} />
          <IstFeld className={istKlasse} type="time" value={bis} aria-label={tt("Ist bis")} leerText={sicht === "sakra" ? tt("bis") : ""}
            data-anker="ze-ist-bis" disabled={!!sperrIst || laeuft}
            title={sperrIst} onChange={(e) => setBis(e.target.value)} />
          {/* 07.11.2026 · ZF-m3 (Wortlaut, réponse 24) — la pause réellement prise, en minutes. Vide : le LNW
              propose la règle, marquée « prévue » ; saisie et Ist libéré : elle fait foi sur le LNW signé. */}
          {zfm ? (
            <input className="inp ze-inp ze-pause" type="number" min="0" step="5" inputMode="numeric" value={pause}
              aria-label={tt("Tatsächliche Pause in Minuten — leer: Pausenregel")} placeholder={tt("Pause")} data-anker="ze-ist-pause"
              disabled={!!sperrIst || laeuft} title={sperrIst}
              onChange={(e) => setPause(e.target.value)} />
          ) : null}
          <button type="button" className="btn-ghost ze-mini" data-anker="ze-ist-speichern"
            disabled={!!sperrIst || laeuft || (!!von && von === bis) || (von === ((z.ist && z.ist.von) || "")
              && bis === ((z.ist && z.ist.bis) || "") && pauseGleich)}
            title={sperrIst || (!!von && von === bis ? tt(IST_DAUER_NULL) : "") || ((von === ((z.ist && z.ist.von) || "")
              && bis === ((z.ist && z.ist.bis) || "") && pauseGleich)
              ? tt("Nichts geändert — es gibt nichts zu speichern.") : "")}
            onClick={() => onIst(zfm ? { ...z, pauseEingabe: pause } : z, von, bis)}>{tt("Speichern")}</button>{fremd && (von !== ((z.ist && z.ist.von) || "") || bis !== ((z.ist && z.ist.bis) || "")) ? <span className="wchip amber ze-chip" role="status" data-anker="ze-ist-inzwischen">{tt("Inzwischen gespeichert:")} {(z.ist && z.ist.von) || "—"}–{(z.ist && z.ist.bis) || "—"} · {tt("Ihre Eingabe ist noch nicht gespeichert.")}</span> : null}   {/* passe 5 : après le bouton (la rangée se replie), en puce ambre — un avertissement, pas une légende grise */}
          {/* 02.10.2026 — LIBÉRER L'IST-ZEIT. Le geste qui faisait défaut : sans
              lui, la marque « ok » ne se posait jamais et le Leistungsnachweis
              gardait « geplant » pour toujours. Fermé, il dit toujours pourquoi :
              un droit qui manque, une heure pas encore enregistrée, ou une
              libération déjà faite. */}
          {onIstFreigeben && (() => {
            const frei = !!(z.ist && z.ist.abgleich === IST_MARKE_OK);
            const ohneZeit = !(z.ist && z.ist.von && z.ist.bis);
            const geaendert = von !== ((z.ist && z.ist.von) || "") || bis !== ((z.ist && z.ist.bis) || "");
            const grund = frei ? tt("Diese Ist-Zeit ist freigegeben.")
              : !darfFreigeben ? refusFreigeben
              : ohneZeit ? tt("Erst die Ist-Zeit speichern, dann freigeben.")
              : geaendert ? tt("Erst die geänderte Ist-Zeit speichern, dann freigeben.")
              : "";
            // Un seul nom pour le motif : la forme de la maison veut un title
            // de contrôle qui soit un identifiant, et qui vaille "" sans refus.
            const freigabeTitel = sperrGrund || grund; if (rolleAus) return frei ? <span className="wchip green ze-chip" data-anker="ze-ist-frei-lesen">{"✓ " + tt("Freigegeben")}</span> : null;   /* la VALEUR reste, le geste part */
            return (
              <button type="button" className={"btn-ghost ze-mini" + (frei ? " ze-frei" : "")}
                data-anker="ze-ist-freigeben"
                disabled={!!grund || laeuft || !!sperrGrund}
                title={freigabeTitel}
                onClick={() => onIstFreigeben(z)}>
                {frei ? "✓ " + tt("Freigegeben") : tt("Freigeben")}</button>);
          })()}
        </div>
        {!zIst ? <span className="ze-unbekannt">{tt("nicht erfasst")}</span> : null}{istGeprueft(z.ist) ? <span className="wchip slate ze-chip" data-anker="ze-ist-geprueft" title={tt("Vom Lohn-Manager geprüft")}>{"✓ " + tt("geprüft")}</span> : null}{zMeldung && zIst && zMeldung !== zIst ? <span className="wchip amber ze-chip" data-anker="ze-ist-korrigiert" title={tt("Gemeldet") + " " + zMeldung}>{tt("korrigiert")}</span> : null}
      </td>
      <td className="num ze-abw" data-label={tt("Abweichung")}>
        {z.abweichung
          ? <span className={`wchip ${z.abweichung.minuten === 0 ? "slate" : "amber"} ze-chip`}
            data-anker="ze-chip-abweichung">{z.abweichung.text}</span>
          : <span className="ze-unbekannt">{tt("nicht gemessen")}</span>}
      </td>
      <td className="ze-abr" data-label={tt("Abrechnung (Lohn-Manager)")}>
        <AbrechnungZelle z={z} laeuft={laeuft} rolleAus={rolleAus}
          darfAbrechnen={darfAbrechnen} refusAbrechnen={refusAbrechnen}
          darfSehen={darfSehen} refusSehen={refusSehen} eigeneRolle={eigeneRolle}
          onAbrechnen={onAbrechnen} onAbrechnungZurueck={onAbrechnungZurueck}
          onGesehen={onGesehen} nachtrag={nachtrag} details={abrechnungDetailsZeigen(sicht)} />{z.abrechnungNurFuerEine ? <span className="field-hilfe" data-anker="ze-abr-nur-eine">{tt("Zwei Personen haben diesen Namen. Die Abrechnung gilt nur für eine davon. Für die andere zählt ihre Ist-Zeit, sonst der Plan.")}</span> : null}
      </td>
      {/* LE STATUT SE LIT DANS SA PASTILLE. Le contrôle à côté ne porte aucune
          couleur d'état : charte 4B.6, [[faux-vert-picto-du-bouton]]. */}
      <td className={`ze-praesenz${aktiv("praesenz")}`} data-label={tt("Präsenz")}>
        <span className={`wchip ${z.praesenz.chip} ze-chip`} data-anker="ze-chip-praesenz">
          {tt(z.praesenz.wort)}
        </span>
        <div className="ze-zeit" data-zelle={zid("praesenz")} tabIndex={0}
          onFocus={() => setZelle(zid("praesenz"))}>
          <JosanWahl className="inp ze-inp" value={abwesendOffen ? "abwesend" : z.praesenz.status} aria-label={tt("Präsenz")}
            data-anker="ze-praesenz-wahl" disabled={!!sperrPraesenz || laeuft} title={sperrPraesenz}
            onChange={(e) => {
              const wert = e.target.value;
              // « abwesend » sans motif n'écrit rien : il ouvre le champ du motif.
              if (wert === "abwesend" && !clean(grund) && sicht !== "sakra") { setAbwesendOffen(true); return; }
              setAbwesendOffen(false);
              onPraesenz(z, wert, grund);
            }}>
            {PRAESENZ_STATUS.map((s) =>
              <option key={s} value={s}>{tt(praesenzMeta(s).wort)}</option>)}
          </JosanWahl>
          {zeigtAbwesend && sicht !== "sakra" ? (
            <input className="inp ze-inp" value={grund} data-anker="ze-praesenz-grund" autoFocus={abwesendOffen}
              aria-label={tt("Grund")} placeholder={tt("Grund (Pflicht)")}
              disabled={!!sperrGrund || laeuft} title={sperrGrund}
              onChange={(e) => setGrund(e.target.value)}
              onBlur={() => {
                if (!clean(grund) || clean(grund) === clean(z.praesenz.grund)) return;
                setAbwesendOffen(false);
                onPraesenz(z, "abwesend", grund);
              }} />
          ) : null}
        </div>
        {abwesendOffen && !clean(grund) ? (
          <span className="field-hilfe" data-anker="ze-praesenz-grund-hinweis">
            {tt("Grund eintragen — erst dann wird die Abwesenheit gesetzt.")}
          </span>
        ) : null}
        {z.praesenz.status === "abwesend" && !clean(z.praesenz.grund) ? (
          <span className="field-fehler" data-anker="ze-ohne-befund">
            {tt("Abwesend ohne Grund ist kein Befund.")}
          </span>
        ) : null}
        {z.praesenz.kanal ? (
          <span className="ze-kanal" data-anker="ze-kanal">{tt(kanalWort(z.praesenz.kanal))}</span>
        ) : null}
      </td>
      <td className={`ze-durch${aktiv("durchfuehrung")}`} data-label={tt("Durchführung")}>
        {rolleAus ? null : <span className={`wchip ${z.durchfuehrung.chip} ze-chip`} data-anker="ze-chip-durchfuehrung">
          {tt(z.durchfuehrung.label)}
        </span>}
        <div className="ze-zeit" data-zelle={zid("durchfuehrung")} tabIndex={0}
          onFocus={() => setZelle(zid("durchfuehrung"))}>
          {rolleAus ? <span className={`wchip ${z.durchfuehrung.chip} ze-chip ze-durch-lesen`} data-anker="ze-durch-lesen">{z.durchfuehrung.status === "offen" ? tt("trägt das Büro ein") : durchfuehrungLesen(z.durchfuehrung, tt)}</span> : <JosanWahl className="inp ze-inp" value={ausfallOffen ? "nicht_durchgefuehrt" : z.durchfuehrung.status}
            aria-label={tt("Durchführung")} data-anker="ze-durch-wahl"
            disabled={!!sperrGrund || laeuft} title={sperrGrund}
            onChange={(e) => { const wert = e.target.value, ohneGrund = wert === "nicht_durchgefuehrt" && !z.durchfuehrung.grundId; setAusfallOffen(ohneGrund); if (!ohneGrund && !(ausfallOffen && wert === z.durchfuehrung.status)) onDurchfuehrung(z, wert, z.durchfuehrung.grundId); }}>
            {DURCH_STATUS.map((s) =>
              <option key={s} value={s}>{tt(durchMeta(s).label)}</option>)}
          </JosanWahl>}
          {(z.durchfuehrung.status === "nicht_durchgefuehrt" || ausfallOffen) && !rolleAus ? (
            <JosanWahl className="inp ze-inp" value={z.durchfuehrung.grundId || ""}
              aria-label={tt("Grund")} data-anker="ze-durch-grund"
              disabled={!!sperrGrund || laeuft} title={sperrGrund}
              onChange={(e) => { if (ausfallOffen && !e.target.value) return; setAusfallOffen(false); onDurchfuehrung(z, "nicht_durchgefuehrt", e.target.value); }}>
              <option value="">{tt("Grund wählen")}</option>
              {AUSFALL_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}{z.durchfuehrung.grundId === GRUND_NEUTRAL.id ? <option value={GRUND_NEUTRAL.id} disabled>{tt(GRUND_NEUTRAL.label)}</option> : null}{/* 22.11 sakra:grund_neutral_1122 (serveur) : le motif neutre d'un collègue s'affiche, il ne se choisit pas */}
            </JosanWahl>
          ) : null}
        </div>
      </td>
      <td className="ze-mehr" data-label={tt("Mehr")}>
        <button type="button" className="btn-ghost ze-mini" data-anker="ze-historie"
          onClick={() => onHistorie(z.id)} title="">{tt("Verlauf")}</button>
        {!rolleAus && <button type="button" className="btn-ghost ze-mini" data-anker="ze-korrektur"
          disabled={!darf || laeuft || !!spaetSperre} title={!darf ? refus : spaetSperre ? tt(spaetSperre) : ""}
          onClick={() => onKorrektur(z)}>{tt("Korrektur")}</button>}
        <button type="button" className="btn-ghost ze-mini" data-anker="ze-klaerung"
          disabled={!onKlaerung || !z.ort}
          title={!onKlaerung ? (klaerungGrund || tt("Dieser Schirm ist ohne Klärungsfaden eingebunden."))
            : !z.ort ? tt("Ohne Schicht gibt es keinen Klärungsfaden.") : ""}
          onClick={() => onKlaerung && onKlaerung({ weekTag: z.ort.weekTag, bi: z.ort.bi,
            tag: z.ort.d, name: z.person.name })}>
          {tt("Klärung")}
          {z.klaerungUnbekannt
            ? <span className="ze-unbekannt">{tt("nicht gemessen")}</span>
            : z.klaerung && z.klaerung.offen
              ? <span className="ze-n" data-anker="ze-klaerung-n">{z.klaerung.offen}</span>
              : null}
        </button>
        {z.korrekturen.length ? (
          <span className="wchip slate ze-chip" data-anker="ze-chip-korrekturen"
            title={z.korrekturen.map((k) => korrekturKategorieLabel(k.kategorie)).join(" · ")}>
            {z.korrekturen.length}
          </span>
        ) : null}
        {/* ENTRÉE DÉPLIE LA CASE : la provenance de la colonne ouverte, en
            clair, sans quitter la ligne. Échap la replie. C'est la même
            intention que `tastenZiel` rend, et le banc mesure l'intention. */}
        {offeneSpalte ? (
          <div className="ze-detail" data-anker="ze-detail">
            <span className="ze-detail-feld">{tt(feldWort(offeneSpalte))}</span>
            {(() => {
              const q = offeneSpalte === "ist"
                ? (z.ist && z.ist.quelle)
                : (z[offeneSpalte] && z[offeneSpalte].quelle);
              return q && q.kanal
                ? <span data-anker="ze-detail-quelle">{tt(kanalWort(q.kanal))}
                  {q.wer ? ` · ${q.wer}` : ""}{q.wann ? ` · ${berlinZeit(q.wann)}` : ""}</span>
                : <span className="ze-unbekannt" data-anker="ze-detail-ohne-quelle">
                  {tt("Dieser Wert trägt keine Herkunft.")}</span>;
            })()}
            <button type="button" className="btn-ghost ze-mini" data-anker="ze-zelle-schliessen"
              onClick={() => setOffen("")} title="">{tt("Schließen")}</button>
          </div>
        ) : null}
      </td>
    </tr>
  );
});

// ============================================================
//  LA DOUBLE VALEUR — CE QUE LE SYSTÈME PROPOSE, CE QUE LE LOHN-MANAGER
//  DÉCOMPTE, ET L'ÉCART ENTRE LES DEUX.
//  30.09.2026 · update 16, clauses 222 et 223.
//
//  « il doitavoir ce que le systeme propose et ce que lui il abrechnen
//  aufinal..mais quand il s eloigne de ce que le systeme propose..il doit
//  pouvoir s expliquer sous l oeil attentif du geschaftfuhrer , teamleiter et
//  l admin »
//
//  CE QUE CETTE CASE MONTRE, DANS CET ORDRE, ET POURQUOI C'EST CET ORDRE :
//   ① LA PROPOSITION, toujours en premier et toujours visible, même après un
//     décompte. C'est la moitié de la phrase de Proprietaire : « avoir ce que le
//     système propose ET ce que lui il abrechnen ». Une case qui ne montre
//     que le résultat ne permet plus de voir qu'on s'en est éloigné.
//   ② LE DÉCOMPTE, s'il existe. Sinon le bouton qui l'ouvre.
//   ③ L'ÉCART, en minutes ET en euros. Sans taux connu, les euros disent
//     « unbekannt » ; ils ne disent jamais « 0,00 € ».
//   ④ LES TROIS REGARDS, un par rôle, et le sien à part.
//
//  AUCUNE SAISIE NE REFUSE LETTRE PAR LETTRE (clause 249) : les minutes et
//  le texte passent par `GeduldigesFeld`, qui juge à la sortie du champ et
//  dit son motif sous le champ. Le refus vient de la règle de la porte
//  (`abrechnungFehler`), jamais d'un « ungültig » nu.
// ============================================================
const MIN_JE_STUNDE = 60;

/** Les minutes en heures lisibles — « 7 h 30 », jamais « 7.5 ». Rend `null`
 *  quand il n'y a rien à lire : l'appelant écrit alors le mot de l'ignorance,
 *  et non un « 0 h 00 » qui se lirait « personne n'a travaillé ». */
function stundenWort(min, datum = null) {
  const m = minutenZahl(min == null ? null : Math.abs(min), datum);
  if (m == null) return null;
  const h = Math.floor(m / MIN_JE_STUNDE);
  const r = m % MIN_JE_STUNDE;
  return `${h}:${String(r).padStart(2, "0")} Std.`;
}

/** D'où vient la proposition, dit en un mot. `null` n'est pas « zéro heure » :
 *  c'est « le système ne sait rien de cette journée », et c'est précisément
 *  le premier des quatre motifs du décompte. */
const VORSCHLAG_WORT = { ist: "aus den Ist-Zeiten", plan: "aus dem Plan" };

/** Le mot d'un rôle pour la pastille du regard — le LIBELLÉ, jamais
 *  l'identifiant nu : `tt("chefin")` chercherait une clé qui n'existe pas et
 *  rendrait « chefin » à l'écran, dans les cinq langues. */
const ROLLE_WORT = {
  chefin: "Geschäftsführung", teamleiter: "Teamleiter", master: "Administrator",
};

/** 01.10.2026 · décision 41 — le dépôt se lit À LA DEMANDE, quand un
 *  formulaire s'ouvre : `lib/dokument/ablage.js` traîne le moteur PDF, et le
 *  charger avec la grille ferait payer à chaque ouverture de la Zeiterfassung
 *  une pièce que presque personne n'attache ([[chargement-95-morceaux-eager]]). */
//  K4-GPT-PERF-D2 (33-egress M) : über den Listen-Leser (`dokumenteListeAbfrage`), immer noch erst beim Öffnen —
//  kv/dual die Zeile wie bisher, tables die Köpfe (belegOptionen liest nur Kopf-Felder : id, wurzel, version, ausgabe, rueckgabe, vorlage, akte, baustelle).

function AbrechnungZelle({ z, laeuft, darfAbrechnen, refusAbrechnen, rolleAus = false,
  darfSehen, refusSehen, eigeneRolle, onAbrechnen, onAbrechnungZurueck, onGesehen,
  nachtrag = null, details = true }) {
  const d = z.doppel || null;
  // 27.10.2026 — Inhaber-QCM : l'euro d'une personne (ici l'écart du jour,
  // minutes × Grundlohn) ne se lit que par master / chefin / lohn. Les autres
  // profils de la Durchführung (QM, Einsatzleitung, Teamleiter) gardent les
  // MINUTES de l'écart, pas son prix. `eigeneRolle` vide : aucun € (liste blanche, Lücke 3).
  const euroJePerson = siehtLohnJePerson(eigeneRolle);   // W4 → hatRecht('sonder.verdienst_je_person')
  // `offen` : "" (fermé) | "abrechnung" | "nachtrag" — un seul formulaire,
  // deux portes ; le Nachtrag n'y ajoute que son motif.
  const [offen, setOffen] = useState("");
  const [minuten, setMinuten] = useState("");
  const [kategorie, setKategorie] = useState("");
  const [text, setText] = useState("");
  const [nachtragGrund, setNachtragGrund] = useState(""); const [mindestGrund, setMindestGrund] = useState("");   // ⑨
  const [belegId, setBelegId] = useState(""); const imFlug = useRef(false);   // BUGS-947 S206-1 : verrou d'envoi — hook REMONTÉ ici (il était après le retour anticipé `if (!d)` : React refuse un hook conditionnel)
  const dokQ = useQuery({ ...dokumenteListeAbfrage(), enabled: !!offen }); const sdQ = useQuery({ queryKey: MINDEST_SD_QK, queryFn: mindestStammdatenLesen, enabled: !!offen });   // ⑨ : Minijob (Vertrag) wie die Porte
  // (K4-GPT-PERF-D2 : vorher eigener Schlüssel und der ganze Katalog, unter tables die ganze Zeile state:dokumente)
  const baustelleKey = z.ort && z.ort.weekTag != null && z.ort.bi != null
    ? `${z.ort.weekTag}|${z.ort.bi}` : "";
  // `null` = le dépôt n'est pas lu (fermé, en cours ou illisible) — jamais
  // « keine Dokumente » à la place de « nicht gelesen ».
  const belegListe = dokQ.isSuccess ? belegOptionen(dokQ.data, { baustelle: baustelleKey }) : null;

  if (!d) {
    return <span className="ze-unbekannt" data-anker="ze-abr-ungemessen">
      {tt("nicht gemessen")}</span>;
  }
  const vor = d.vorschlag;
  const abr = d.abrechnung;
  const abw = d.abweichung;
  const blick = d.blick;
  const ohneSchicht = !z.ort;

  // LE REFUS SE DIT AVANT LE CLIC, ET IL DIT LAQUELLE DES CAUSES. Un bouton
  // grisé muet est un mur (règle de la maison, 09.08).
  // Décision 40 : un mois CLOS refuse le décompte, et le refus nomme sa
  // sortie (le Nachtrag). `null` = mois non lu : la porte tranchera.
  const zu = nachtrag && nachtrag.monatZu ? nachtrag.monatZu(z.tag) : null;
  const sperre = !darfAbrechnen ? refusAbrechnen
    : ohneSchicht ? tt("Diese Zeile hat keine Schicht — hier gibt es nichts abzurechnen.")
      : zu === true ? tt(ABRECHNUNG_NACH_ABSCHLUSS) : "";
  // Le Nachtrag ne s'offre QUE sur un mois clos, et ne se montre qu'à qui
  // peut le poser : sur un mois ouvert il n'a pas lieu d'être.
  const nachtragZeigen = zu === true && !!(nachtrag && nachtrag.darf) && !ohneSchicht;
  // Ce que la PORTE refuserait de ce formulaire, posé par la même règle
  // pure : l'écran ne se donne pas raison à sa place.
  const formFehler = abrechnungFehler({ kategorie, text, minuten, datum: z.tag })
    || (offen === "nachtrag" && !clean(nachtragGrund) ? NACHTRAG_OHNE_GRUND : "") || mindestGrundFehler({ tag: z.tag, minuten, funktion: z.plan && z.plan.funktion, sd: sdQ.data || null, name: z.person && z.person.name, mindestGrund, andereMinuten: z.andereMinutenTag || 0 });   // ⑨ · audit 10.11 Lohn m2 : par jour
  // MA-TELEFON 24.12 : le champ s'ouvre avec le nombre déjà écrit à côté (l'Abrechnung en place, sinon le Vorschlag) ; un Vorschlag inconnu reste vide, une saisie gardée reste.
  const oeffnen = (art) => { const m = abr && abr.minuten != null ? abr.minuten : vor.minuten; if (minuten === "" && m != null) setMinuten(String(m)); setOffen(art); };
  // LE REGARD DÉJÀ POSÉ, CALCULÉ ICI ET PAS DANS L'ATTRIBUT. Une flèche
  // (`=>`) écrite dans un `disabled` coupe la balise en deux pour tout
  // lecteur de texte — le banc de rendu de Z2 lit `<button …>` jusqu'au
  // premier « > » et ne verrait plus le `title` qui suit. Un motif qui
  // existe mais qu'aucun banc ne voit est un motif qui disparaîtra.
  const eigene = clean(eigeneRolle).toLowerCase();
  const schonGesehen = !!(blick && blick.gesehen.some((x) => x.rolle === eigene));
  const blickSperre = !darfSehen ? refusSehen
    : schonGesehen ? tt("Von diesem Profil bereits als gesehen markiert.") : "";

  // 16.10.2026 · BUGS-947 S206-1 — LA SAISIE N'EST VIDEE QU'APRES L'ECRITURE.
  // `onAbrechnen` / `onNachtrag` partaient sans `await`, et les six champs
  // etaient remis a zero dans la meme foulee : un refus de la porte (mois
  // clos, droit d'ecriture, reseau) laissait la personne devant un formulaire
  // vide, avec ses minutes, sa categorie, son texte et son motif a retaper.
  // Rien n'etait ecrit de faux — mais une saisie se perdait.
  const speichernGesperrt = async () => { if (formFehler || imFlug.current) return; imFlug.current = true; try { await speichern(); } finally { imFlug.current = false; } };   // AB-ZB2 (M1.ba-03b) : un double tap = UNE écriture, sans faux « inzwischen anders abgerechnet »
  const speichern = async () => {
    // Décision 41 : la pièce est une RÉFÉRENCE au dépôt (id + nom), jamais un
    // fichier ; facultative — sans choix, `null`.
    const wahl = belegId && Array.isArray(belegListe)
      ? belegListe.find((b) => b.id === belegId) || null : null;
    const beleg = wahl ? { id: wahl.id, name: wahl.name } : null;
    try {
      if (offen === "nachtrag") {
        if (!nachtrag || !nachtrag.onNachtrag) return;
        if ((await nachtrag.onNachtrag(z, { minuten, kategorie, text, grund: nachtragGrund, beleg, mindestGrund })) !== true) return;   // rev ② : refus dit par `imLauf` → la saisie reste
      } else {
        if (!onAbrechnen) return;
        if ((await onAbrechnen(z, { minuten, kategorie, text, beleg, mindestGrund })) !== true) return;   // rev ② : refus dit par `imLauf` → la saisie reste
      }
    } catch {
      // Le motif est dit par la porte elle-meme (`mitLauf` toaste) : ici, on
      // garde seulement la saisie a l'ecran.
      return;
    }
    setOffen(""); setMinuten(""); setKategorie(""); setText("");
    setNachtragGrund(""); setBelegId(""); setMindestGrund("");
  };

  return (
    <div className="ze-abr-box" data-anker="ze-abr">
      <div className="ze-abr-paar">
        <span className="ze-abr-vor" data-anker="ze-abr-vorschlag">
          <span className="ze-abr-l">{tt("Vorschlag")}</span>
          {stundenWort(vor.minuten, z.tag) === null
            ? <span className="ze-unbekannt" data-anker="ze-abr-ohne-vorschlag">
              {tt("nicht erfasst")}</span>
            : <b>{stundenWort(vor.minuten, z.tag)}</b>}
          {vor.herkunft
            ? <span className="ze-abr-q">{tt(VORSCHLAG_WORT[vor.herkunft])}</span>
            : null}
        </span>
        <span className="ze-abr-end" data-anker="ze-abr-wert">
          <span className="ze-abr-l">{tt("Abrechnung")}</span>
          {abr && abr.minuten != null
            ? <b data-anker="ze-abr-minuten">{stundenWort(abr.minuten, z.tag)}</b>
            : <span className="ze-unbekannt" data-anker="ze-abr-offen">
              {tt("noch nicht abgerechnet")}</span>}
        </span>
      </div>

      {abw ? (
        <div className="ze-abr-diff" data-anker="ze-abr-abweichung">
          <span className={`wchip ${abw.minuten === 0 ? "slate" : "amber"} ze-chip`}>
            {abw.minuten === 0 ? tt("keine Abweichung")
              : `${abw.minuten > 0 ? "+" : "−"} ${stundenWort(abw.minuten, z.tag)}`}
          </span>
          {/* 30.09.2026 · I1 — L'EURO DIT SUR QUOI IL EST CALCULÉ.
              `satzFuer` n'indexe que par `maId` : UN taux par personne. Or le
              barème de la maison se compose (Grundlohn individuel + Zusatz du
              code de la Schicht, cahier §6) et le code appartient à la
              JOURNÉE. Le montant est donc calculé sur le Grundlohn. Le taire
              ferait lire ce chiffre comme un total — faux pour tout homme qui
              porte un Zusatz. Le title le nomme ; le chiffre reste. */}
          {euroJePerson ? <span data-anker="ze-abr-euro"
            title={abw.euroCent == null ? undefined
              : tt("Berechnet auf dem Grundlohn aus den Stammdaten — Funktionszuschläge sind nicht enthalten.")}>
            {abw.euroCent == null
              ? <span className="ze-unbekannt">{tt("unbekannt")}</span>
              : `${abw.euroCent > 0 ? "+" : abw.euroCent < 0 ? "−" : ""} ${euro(Math.abs(abw.euroCent) / 100)}`}
          </span> : null}
          {abw.vorschlagFehlt ? (
            <span className="ze-abr-q" data-anker="ze-abr-ohne-basis">
              {tt("Das System kannte diesen Tag nicht.")}
            </span>
          ) : null}
        </div>
      ) : null}

      {abr && details ? (   /* 18.11.2026 (Inhaber, option 2) : `details` faux = vue Sakra sous lohn:sakra_abrechnung_knapp_1118 — les heures restent, le détail du décompte non */
        <div className="ze-abr-grund" data-anker="ze-abr-grund">
          <span className="wchip slate ze-chip">{tt(abr.label || "Sonstiges")}</span>
          <span className="ze-abr-text">{abr.text}</span>{abr.mindestGrund ? <span className="ze-abr-q" data-anker="ze-abr-mindest-grund">{tt("8-h-Minimum")}: {abr.mindestGrund}</span> : null}
          <span className="ze-abr-q">
            {abr.akteur ? abr.akteur : tt("unbekannt")}
            {abr.ts ? ` · ${berlinZeit(abr.ts)}` : ""}{/* audit 10.11 (ln m6) : TT.MM.JJJJ, heure de Berlin (avant : ISO, heure UTC) */}
            {abr.version == null ? "" : ` · v${abr.version}`}
          </span>
          {abr.beleg ? (
            <span className="ze-abr-beleg" data-anker="ze-abr-beleg">
              {clean(abr.beleg.name) || tt("Beleg")}
            </span>
          ) : null}
          {/* Décision 40 : le Nachtrag a SA marque, dans sa pastille, et son
              motif d'après la clôture se lit à côté — jamais confondu avec
              un décompte ordinaire. */}
          {abr.nachtrag ? (
            <span className="ze-abr-nachtrag" data-anker="ze-abr-nachtrag-marke">
              <span className="wchip amber ze-chip">{tt("Nachtrag nach Monatsabschluss")}</span>
              <span className="ze-abr-q">{abr.nachtrag.grund || tt("unbekannt")}</span>
            </span>
          ) : null}
        </div>
      ) : null}

      {/* LES TROIS REGARDS. Chacun a sa pastille : vue ou en attente. Le
          compte n'est pas un jugement, c'est un état — et il ne bloque rien. */}
      {blick ? (
        <div className="ze-abr-blick" data-anker="ze-abr-blick">
          {BLICK_ROLLEN.map((r) => {
            const g = blick.gesehen.find((x) => x.rolle === r) || null;
            return (
              <span key={r} className={`wchip ${g ? "green" : "slate"} ze-chip`}
                data-anker={`ze-abr-blick-${r}`}
                title={g ? (details ? `${g.von || tt("unbekannt")}${g.kommentar ? " · " + g.kommentar : ""}` : tt("gesehen"))   /* 18.11 (M6) : vue Sakra, clé AN — ni nom ni commentaire */
                  : tt("Noch nicht angesehen")}>
                {tt(ROLLE_WORT[r])}
              </span>
            );
          })}
          {!rolleAus && <button type="button" className="btn-ghost ze-mini" data-anker="ze-abr-gesehen"
            disabled={!!blickSperre || laeuft} title={blickSperre}
            onClick={() => onGesehen && onGesehen(z)}>{tt("Gesehen")}</button>}
        </div>
      ) : null}

      {offen ? (
        // Clause 311 : chaque champ porte son étiquette au-dessus (la
        // charte des formulaires) ; le placeholder ne sert plus de nom. La
        // phrase du Nachtrag reste à l'écran, sous son ancre, mais en tête de
        // la carte et sur une ligne, plus entre deux champs.
        <div className={"ze-abr-form" + (offen === "nachtrag" ? " ze-abr-form-nachtrag" : "")} data-anker="ze-abr-form">
          {offen === "nachtrag" ? (
            <p className="ze-abr-q ze-abr-form-kopf" data-anker="ze-abr-nachtrag-hinweis">
              {tt("Der Monat bleibt geschlossen; der Nachtrag steht mit Grund im Verlauf und im Export.")}
            </p>
          ) : null}
          <label className="ze-abr-feld">
            <span className="ze-abr-l">{tt("Minuten")}</span>
            <GeduldigesFeld value={minuten} ankerName="ze-abr-eingabe-minuten" sichern pauseMs={300}
              className="inp ze-inp" inputMode="numeric"
              aria-label={tt("Abgerechnete Minuten")}
              placeholder={tt("Minuten")}
              pruefen={(v) => (minutenZahl(v, z.tag) == null
                ? minutenGrenzeText(tt("Abgerechnete Minuten müssen eine ganze Zahl zwischen 0 und 1440 sein"), z.tag) : "")}
              onCommit={setMinuten} />
          </label>
          <label className="ze-abr-feld">
            <span className="ze-abr-l">{tt("Kategorie")}</span>
            <JosanWahl className="inp ze-inp" value={kategorie} data-anker="ze-abr-eingabe-kategorie"
              aria-label={tt("Kategorie")} onChange={(e) => setKategorie(e.target.value)}>
              <option value="">{tt("Kategorie wählen")}</option>
              {ABRECHNUNG_KATEGORIEN.map((k) =>
                <option key={k.id} value={k.id}>{tt(k.label)}</option>)}
            </JosanWahl>
          </label>
          <label className="ze-abr-feld ze-abr-feld-breit">
            <span className="ze-abr-l">{tt("Was war vor Ort?")}</span>
            <GeduldigesFeld value={text} ankerName="ze-abr-eingabe-text" mehrzeilig sichern pauseMs={300}
              className="inp ze-inp" aria-label={tt("Was war vor Ort?")}
              placeholder={tt("Was war vor Ort? (Pflicht)")}
              onCommit={setText} />
          </label>
          {offen === "nachtrag" ? (
            <label className="ze-abr-feld ze-abr-feld-breit">
              <span className="ze-abr-l">{tt("Warum nach dem Monatsabschluss?")}</span>
              <GeduldigesFeld value={nachtragGrund} ankerName="ze-abr-eingabe-nachtrag-grund" mehrzeilig sichern pauseMs={300}
                className="inp ze-inp" aria-label={tt("Warum nach dem Monatsabschluss?")}
                placeholder={tt("Warum nach dem Monatsabschluss? (Pflicht)")}
                onCommit={setNachtragGrund} />
            </label>
          ) : null}
          {mindestGrundPflicht({ tag: z.tag, minuten, funktion: z.plan && z.plan.funktion, sd: sdQ.data || null, name: z.person && z.person.name, andereMinuten: z.andereMinutenTag || 0 }) ? <MindestGrundFeld value={mindestGrund} onCommit={setMindestGrund} /> : null}{/* Décision 41 : la pièce, CHOISIE dans le dépôt existant — aucun
              champ de fichier ici, donc aucun second magasin. Facultative. */}
          <label className="ze-abr-feld ze-abr-feld-breit">
          <span className="ze-abr-l">{tt("Beleg")}</span>
          <JosanWahl className="inp ze-inp" value={belegId} data-anker="ze-abr-eingabe-beleg"
            aria-label={tt("Beleg aus der Dokumentenablage (freiwillig)")}
            disabled={!Array.isArray(belegListe) || !belegListe.length}
            title={!Array.isArray(belegListe)
              ? tt("Dokumentenablage noch nicht gelesen")
              : (!belegListe.length ? tt("Keine Dokumente in der Ablage") : "")}
            onChange={(e) => setBelegId(e.target.value)}>
            <option value="">{tt("Ohne Beleg")}</option>
            {(Array.isArray(belegListe) ? belegListe : []).map((b) =>
              <option key={b.id} value={b.id}>{b.eigeneBaustelle ? `★ ${b.name}` : b.name}</option>)}
          </JosanWahl>
          </label>
          <div className="ze-abr-tat ze-abr-form-tat">
            <button type="button" className="btn-prim ze-mini" data-anker="ze-abr-speichern"
              disabled={!!formFehler || laeuft}
              title={formFehler ? minutenGrenzeText(tt(formFehler), z.tag) : ""}
              onClick={speichernGesperrt}>{offen === "nachtrag" ? tt("Nachtrag eintragen") : tt("Abrechnen")}</button>
            <button type="button" className="btn-ghost ze-mini" data-anker="ze-abr-abbrechen"
              title="" onClick={() => setOffen("")}>{tt("Schließen")}</button>
          </div>{formFehler ? <p className="fns" data-anker="ze-abr-fehlt" role="status">{minutenGrenzeText(tt(formFehler), z.tag)}</p> : null}
        </div>
      ) : (
        <div className="ze-abr-tat">
          {!rolleAus && <button type="button" className="btn-ghost ze-mini" data-anker="ze-abr-oeffnen"
            disabled={!!sperre || laeuft} title={sperre}
            onClick={() => oeffnen("abrechnung")}>
            {abr ? tt("Neu abrechnen") : tt("Stunden abrechnen")}
          </button>}
          {nachtragZeigen ? (
            <button type="button" className="btn-ghost ze-mini" data-anker="ze-abr-nachtrag"
              disabled={laeuft} title=""
              onClick={() => oeffnen("nachtrag")}>
              {tt("Nachtrag")}
            </button>
          ) : null}
          {abr && !rolleAus ? (
            <button type="button" className="btn-danger ze-mini" data-anker="ze-abr-zurueck"
              disabled={!!sperre || laeuft} title={sperre}
              onClick={() => onAbrechnungZurueck && onAbrechnungZurueck(z)}>
              {tt("Zurücknehmen")}
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}

// ============================================================
//  L'HISTORIQUE D'UNE CASE — LA PROVENANCE, LES CORRECTIONS, LE JOURNAL.
//
//  Trois sources, trois sections, et chacune dit quand elle n'a pas été lue.
//  Un panneau qui afficherait « aucune entrée » sur un journal illisible
//  serait le n°450 une seconde fois.
// ============================================================
export function HistorieTafel({ zeile, verlauf, onSchliessen, liest = false, onErneut = null, onMehr = null }) {
  const h = historieVon(zeile, verlauf);
  return (
    <aside className="card hoch ze-historie" data-anker="ze-historie-tafel"
      role="dialog" aria-label={tt("Verlauf dieser Zelle")}>
      <div className="card-kopf">
        <span>{tt("Verlauf dieser Zelle")}</span>
        <button type="button" className="btn-ghost ze-mini" data-anker="ze-historie-zu"
          onClick={onSchliessen} title="">{tt("Schließen")}</button>
      </div>
      {!h ? (
        <p className="ze-unbekannt">{tt("Diese Zelle gibt es in dieser Auswahl nicht mehr.")}</p>
      ) : (
        <>
          <h4 className="ze-h4">{tt("Herkunft")}</h4>
          {h.quellen.length ? (
            <ul className="ze-liste">
              {h.quellen.map((q, i) => (
                <li key={`${q.feld}-${i}`}>
                  <b>{tt(feldWort(q.feld))}</b>{" · "}{tt(kanalWort(q.kanal))}
                  {q.wer ? ` · ${q.wer}` : ""}{q.wann ? ` · ${berlinZeit(q.wann)}` : ""}
                </li>
              ))}
            </ul>
          ) : (
            <p className="ze-unbekannt">
              {tt("Kein Wert dieser Zelle trägt bisher eine Herkunft.")}
            </p>
          )}
          <h4 className="ze-h4">{tt("Korrekturen")}</h4>
          {h.korrekturen.length ? (
            <ul className="ze-liste">
              {h.korrekturen.map((k) => (
                <li key={k.id}>
                  <b>{tt(korrekturKategorieLabel(k.kategorie) || k.kategorie)}</b>{" · "}{k.text}
                  {k.gesehen ? <span className="wchip green ze-chip">{tt("gesehen")}</span> : null}
                </li>
              ))}
            </ul>
          ) : <p className="ze-unbekannt">{tt("Keine Korrektur auf dieser Zelle.")}</p>}
          {/* LE FIL DE KLÄRUNG EST MONTRÉ ICI, PAS RECOPIÉ. Les questions et
              les réponses viennent de `modules/ln/klaerung.js` ; on les LIT
              dans la case, et c'est son module qui les écrit — clause 226,
              « référence au fil, jamais une copie ». */}
          <h4 className="ze-h4">{tt("Klärung")}</h4>
          {h.klaerungUnbekannt ? (
            <p className="ze-unbekannt" data-anker="ze-klaerung-ungemessen">
              {tt("Die Klärungen konnten nicht gelesen werden — nicht gemessen, nicht „keine“.")}
            </p>
          ) : !h.klaerung ? (
            <p className="ze-unbekannt">{tt("Ohne Schicht gibt es keinen Klärungsfaden.")}</p>
          ) : h.klaerung.fils.length ? (
            <ul className="ze-liste" data-anker="ze-klaerung-liste">
              {h.klaerung.fils.map((f) => (
                <li key={f.id}>
                  <span className={`wchip ${f.status === "offen" ? "amber" : "slate"} ze-chip`}>
                    {tt(f.status === "offen" ? "offen"
                      : f.status === "beantwortet" ? "beantwortet" : "abgeschlossen")}
                  </span>{" "}
                  {f.frage}{f.von ? ` — ${f.von}` : ""}
                  {f.antwort ? <div className="ze-unbekannt">{f.antwort}
                    {f.antwortVon ? ` — ${f.antwortVon}` : ""}</div> : null}
                </li>
              ))}
            </ul>
          ) : <p className="ze-unbekannt">{tt("Keine Klärung auf dieser Zelle.")}</p>}
          <h4 className="ze-h4">{tt("Journal")}{!h.verlaufUnbekannt && h.verlauf.length ? <span className="ze-zahl"> ({h.verlauf.length})</span> : null}</h4>
          {onMehr && <VerlaufFrisch domaene="zeitbefund" liste={verlauf} gefallen={verlauf == null} bereit={!liest} neuLesen={onErneut} mehr={onMehr} />}
          {h.verlaufUnbekannt && liest ? <p className="ze-unbekannt">{tt("Wird geladen …")}</p> : h.verlaufUnbekannt ? (
            <p className="ze-unbekannt" data-anker="ze-journal-ungemessen">
              {tt("Das Journal konnte nicht gelesen werden — nicht gemessen, nicht „keine“.")}
              {onErneut && <> <button type="button" className="btn-ghost ze-mini" onClick={onErneut} title="">{tt("Erneut laden")}</button></>}
            </p>
          ) : h.verlauf.length ? (
            <ul className="ze-liste">
              {h.verlauf.map((e, i) => (
                <li key={`${e.ts}-${i}`}>{e.ts ? berlinZeit(e.ts) : tt("unbekannt")} · {aktionLabel(e.aktion, tt)}
                  {e.akteur ? ` · ${e.akteur}` : ""}{e.grund ? ` · ${e.grund}` : ""}</li>
              ))}
            </ul>
          ) : <p className="ze-unbekannt">{tt("Keine Journalzeile zu dieser Zelle.")}</p>}
        </>
      )}
    </aside>
  );
}
