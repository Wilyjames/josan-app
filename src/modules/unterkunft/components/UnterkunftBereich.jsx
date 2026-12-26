// ============================================================
//  UNTERKUNFT-BEREICH — le cockpit du Konzept 07.08 (§9), quatre vues :
//    ① Übersicht   — capacité, coûts du mois, Leerstand, fristes
//    ② Unterkünfte — les maisons, Belegungen, Zahlungsstand (Wortlaut 45)
//    ③ Baustellen  — le besoin par chantier et les Zuordnungen (§5B/§6)
//    ④ Verträge    — contrats, échéancier de Zahlungen, Regeln (§5C/§5D/§17)
//  Les loyers remontent au Statistiker (sammler) — éclatés par Baustelle
//  quand des Zuordnungen existent, Leerstand toujours VISIBLE. La colonne
//  🏠 vit dans l'Einsatztabelle (App.jsx), le bloc « Meine Unterkunft »
//  chez le Mitarbeiter (sans finances).
// ============================================================
import "../rundeUk1226.css"; import { zielWunsch } from "../../../lib/navigation/zielWunsch1226.js"; import { useMemo, useState } from "react"; import { useReiterSichtbar } from "../../../lib/reiterSichtbar.js"; import FallNacht from "./FallNacht.jsx"; /* audit 10.4 E-7 : concept:v2_audit_10_4_1219 (AUS : rien) */ import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { unterkunftSuchQuellen } from "../sucheQuellen.js";   /* SUCHE-MODULE L3 */ import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx"; import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js"; import { UK_BEREICHE, UK_REITER_LABEL } from "../ukBereiche.js"; import UnterkunftPostfach from "./UnterkunftPostfach.jsx"; import { ukPostfachAn } from "../unterkunftPostfach.js"; import { readFromKarte } from "../../../data/backendFlag.js"; import { enteteAlleAn, enteteModellAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js"; /* n°1055 · ui:entete_modell_1123 */ // M2.reste-non-fait 12.11 : Wortlaut 525 Unterkunft-Postfach (collé)
import { useQuery } from "@tanstack/react-query"; import UnterkunftZwillingPanel from "../../zwillingRegler/verhalten/UnterkunftZwilling.jsx";   /* Z1 F5b (13.12) : bezahltes leeres Bett, Kapazität, Buchungen gegen den Plan, clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { tt } from "../../../i18n.js"; import { reiterEmoji } from "../../../lib/ohneEmoji1222.js";
import { unterkunftRepository, unterkunftZuordnungRepository,
  unterkunftVertragRepository, unterkunftZahlungRepository,
  unterkunftRegelnRepository, unterkunftEntscheidungRepository, UNTERKUNFT_QK, UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_REGELN_KEY } from "../repository.js"; import { planFreigaben, sucheSichtbarFuer } from "../planFreigabe.js"; import { ortDesDossiers } from "../planFreigabe.js"; import { mitElBerechtigung } from "../elPrime.js"; import { unterkunftElMarkeRepository, UK_EL_MARKE_QK } from "../elMarke.js";
// 01.10.2026 — `bettFuerBaustelle` remplace `maUnterkunftAm` NU : un lit
// rattaché à un AUTRE chantier n'est pas un lit ici, et cet écran le prenait
// pour tel (le dossier sortait en « Unterkunft vorhanden » sans comparaison).
import { REGELN_STANDARD } from "../logic.js"; import { ukSchreibRechte } from "../ukSchreibRechte.js";   /* UK-07 · 14.11.2026 : la surcharge des Stammdaten descend aux onglets (AUS unterkunft:schreibrechte) */
import { niemandVorOrt } from "../../../lib/woche.js";
import { gleicherName } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js"; import { leseZustand } from "../../../lib/leseZustand.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { useLeseFehler, quelleNeuLaden } from "../../../lib/leseFehlerHook.js";
// F2 (update 13, Wortlaut 219) : la Schicht de nuit se lit dans l'horaire du
// plan, et pas ailleurs. La règle est pure, donc le banc la joue telle quelle.
// WORTLAUT 269 — « le module unterkunft doit être également lié au
// carburant ». Les demandes de Tank sont lues par la MÊME clé que le
// Leitstand : une seule lecture, un seul cache, aucun second magasin.
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
// REVUE DU 30.09 : « celui-ci habite où ? La Baustelle est où ? » La
// matrice de distances du Wochenplan le sait souvent déjà ; l'onglet
// Entscheidung ne la lisait pas, et 17 dossiers de la démo sur 21 restaient
// « Entfernung unbekannt ». Même porte de lecture que le Wochenplan.
import { distanzRepository, DISTANZ_QK } from "../../einsatzsteuerung/repository.js";
import { MATRIX_ART, darfRanken } from "../../einsatzsteuerung/logic.js";
import { holenMitQuelle } from "../../einsatzsteuerung/strecke-holen.js";
// 01.10.2026 : le rôle du jour dans la voiture — un passager ne paie pas le
// carburant de celui qui conduit (concept Unterkunft et Tankgeld, §8). La
// SOURCE est celle de la pastille F / M du Wochenplan : les Fahrgemeinschaften
// VALIDÉES, plus les propositions pour les distinguer d'un covoiturage
// confirmé. Pas de second magasin, pas de second avis.
import { fahrgemeinschaftenRepository, fgVorschlagRepository } from "../../fahrgemeinschaft/repository.js";
// Concept §8 : plusieurs Baustellen proches appartenant au même séjour.
import { verbundeBilden, verbundVon, verbundTank } from "../verbund.js";
// WORTLAUT 322 — la Prüfung, pure et appelable d'ailleurs que d'un rendu.
import { faelleAusPlan } from "../pruefung.js";
// WORTLAUT 273 ② : la consommation programmée du Fuhrpark, la même que
// lit la demande de carburant (KraftstoffAnfrage).
import { useVerbrauchEinstellungen } from "../../fuhrpark/hooks.js";
import UnterkunftUebersicht from "./UnterkunftUebersicht.jsx"; import UkProbleme from "./UkProbleme.jsx"; import { ukProblemFallAn } from "../problemFall.js"; import { UK_ENTSCHEIDUNG_ROH_QK, ukKandidatenAus, ukEntscheidungenAus } from "../entscheidungRoh.js";   // UK-08 (même ligne : le banc sim5-a15 ⑤ épingle les 362 lignes de ce fichier)   // M1.ba-01 12.11 : Gemeldete Probleme (même ligne : fichier tenu 1:1, sim5-a15)
import { kopfWocheVon } from "../../kraftstoff/kopfWoche1225.js"; import UnterkunftHaeuser from "./UnterkunftHaeuser.jsx";
import UnterkunftZuordnungen from "./UnterkunftZuordnungen.jsx"; import ImVorschlag from "../../zwillingRegler/q3/ImVorschlag.jsx";
import UnterkunftVertraege from "./UnterkunftVertraege.jsx"; import UnterkunftBuchhaltung, { WochenBedarfTafel } from "./UnterkunftBuchhaltung.jsx";
import UnterkunftEntscheidung from "./UnterkunftEntscheidung.jsx"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js"; import UnterkunftWoche from "./UnterkunftWoche.jsx"; import BaustellenAdressenPanel from "../../stammdaten/BaustellenAdressenPanel.jsx"; import UnterkunftBedarf, { NeueAnfragen } from "./UnterkunftBedarf.jsx"; /* r363.6 K1-UNTERKUNFT-NAVI : Arbeitssicht Bedarf + Block « Neue Anfragen » */   /* K1 30.10 : KW für KW + zentrales Adressen-Panel */   // EXT-15 : Büro-Personal wohnt nicht auf Montage

const MIT_WOCHE = new Set(["entscheidung", "zuordnungen", "vertraege"]); export default function UnterkunftBereich({ mitarbeiter = [], baustellen = [],
  baustellenAdr = {}, weeks = [], toast, akteur = "Verwaltung", drole = "verwaltung",
  kraftstoffStamm = null, stammdaten = null, mutiereStammdaten = null, week = null, wochenWahl = null, schreibRechte = null }) { const kopf = kopfWocheVon(week), [kwBedarf, setKwBedarf] = useState(null); const ukRechte = ukSchreibRechte(schreibRechte);   /* UK-07 (08-B7/B8) : AUS → null, l'onglet juge comme hier */
  // DÉCISION 51 du 01.10.2026 — L'ATTERRISSAGE SE FAIT SUR LA DÉCISION.
  // C'est le premier onglet, c'est l'objet du module, et l'Übersicht se
  // rejoint d'un clic. Une ligne, et le retour en arrière est la même ligne.
  const [seg, setSeg] = useState(() => (zielWunsch("unterkunft") || {}).reiter || "entscheidung"), reiterRef = useReiterSichtbar(seg);   // A6 23.12 : der offene Reiter bleibt im Bild
  // L'ordre de KraftstoffAnfrage : réglages Fuhrpark, sinon Stammdaten. Le
  // prix du litre vient des Stammdaten seuls ; absent, il reste absent.
  const einst = useVerbrauchEinstellungen();
  const kraftstoffWerte = {
    verbrauchL100: einst && einst.verbrauchAuto != null ? +einst.verbrauchAuto
      : (kraftstoffStamm && kraftstoffStamm.verbrauchL100) || null,
    preisEurL: (kraftstoffStamm && kraftstoffStamm.preisEurL) || null,
  };
  // ============================================================
  //  04.09.2026 · RÈGLE (2) DE PROPRIETAIRE, audit C-10 — LA PORTE DES ALERTES.
  //  L'Übersicht nomme des maisons et des montants ; le cockpit est le seul
  //  qui sache où elles vivent. Il ouvre l'onglet « Unterkünfte » ET dit
  //  LAQUELLE — sans le second, on retombe sur une liste à parcourir.
  // ============================================================
  const [fokusHaus, setFokusHaus] = useState(null);
  const oeffneHaus = (id) => { setFokusHaus(id); setSeg("haeuser"); };   // SUCHE-MODULE L3 : la recherche ouvre une maison par la MÊME porte (beimZiel, plus bas)

  // Les cinq clés du module — invalidées ensemble par le préfixe "unterkunft".
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qZ = useQuery({ queryKey: ["unterkunft", "zuordnungen"], queryFn: () => unterkunftZuordnungRepository.liste() });
  const qV = useQuery({ queryKey: ["unterkunft", "vertraege"], queryFn: () => unterkunftVertragRepository.liste() });
  const qZa = useQuery({ queryKey: ["unterkunft", "zahlungen"], queryFn: () => unterkunftZahlungRepository.liste() });
  const qR = useQuery({ queryKey: ["unterkunft", "regeln"], queryFn: () => unterkunftRegelnRepository.lesen() }); const qEnt = useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, select: ukEntscheidungenAus, queryFn: () => unterkunftEntscheidungRepository.beides() }); const qEl = useQuery({ queryKey: UK_EL_MARKE_QK, queryFn: () => unterkunftElMarkeRepository.liste() });
  const unterkuenfte = useMemo(() => qU.data || [], [qU.data]);
  const zuordnungen = useMemo(() => qZ.data || [], [qZ.data]);
  const vertraege = useMemo(() => qV.data || [], [qV.data]);
  const zahlungen = useMemo(() => qZa.data || [], [qZa.data]);
  const regeln = qR.data || REGELN_STANDARD;
  // `null` tant que la lecture n'a pas abouti : « pas encore lu » n'est pas
  // « aucun Tank », et la ligne Tankgeld le dira au lieu d'afficher un vide.
  const qK = useQuery({ queryKey: ["kraftstoff", "leitstand"], queryFn: () => kraftstoffRepository.leitstand() });
  const tankAnfragen = qK.isSuccess && qK.data && Array.isArray(qK.data.anfragen) ? qK.data.anfragen : null;
  const qD = useQuery({ queryKey: DISTANZ_QK, queryFn: () => distanzRepository.lesen() });
  const distanzMatrix = qD.data || null;
  // 01.10.2026 — LES VOITURES DU COVOITURAGE (concept §8 : « carburant par
  // véhicule et trajet, hébergement selon les personnes »). Les MÊMES clés que
  // la pastille F / M du Wochenplan, pour qu'un seul avis existe sur « qui
  // conduit ». `null` tant que la lecture n'a pas abouti : sans elle on ne
  // conclut pas qu'un homme conduit lui-même, et `rolleAufTagen` rend alors
  // `gemessen: false`.
  const qFG = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"],
    queryFn: () => fahrgemeinschaftenRepository.liste() });
  const qFGV = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"],
    queryFn: () => fgVorschlagRepository.liste() });
  const fgListe = qFG.isSuccess && Array.isArray(qFG.data) ? qFG.data : null;
  const fgVorschlaege = useMemo(() => (qFGV.data || []), [qFGV.data]);
  // Concept du 30.09, §3 : « Ajouter manuellement un candidat ». Ils vivent
  // dans la clé des décisions, et rejoignent les cas tirés du plan.
  const qKand = useQuery({ queryKey: UK_ENTSCHEIDUNG_ROH_QK, select: ukKandidatenAus,   // UK-08 : une seule lecture de la clé, partagée avec l'onglet et le veilleur
    queryFn: () => unterkunftEntscheidungRepository.beides() });
  const kandidaten = useMemo(() => (qKand.data || []).filter((k) => k && !k.entfernt), [qKand.data]);

  // ============================================================
  //  05.09.2026, ronde PREMIUM — LE VIDE QUI RESSEMBLAIT À UN FAIT.
  //  Tant que les cinq clés n'ont pas abouti, les quatre vues se peignaient
  //  quand même : « 0 Plätze », « 0,00 € », « keine Unterkünfte » — des
  //  affirmations, pas une attente. Le squelette du socle (`.skel-karte`) dit
  //  « ça arrive » sans rien affirmer. AUCUNE donnée ne change : c'est le même
  //  calcul, seulement montré quand il est vrai.
  //  (Ce drapeau est distinct de la prop `geladen` de l'Übersicht, qui garde
  //   l'ÉMISSION des avis — n°316 — et compte cinq sources différentes.)
  // ============================================================
  const suchQuellen = useMemo(() => unterkunftSuchQuellen({ unterkuenfte, zuordnungen, vertraege, oeffnen: (zielSeg, k, hausId) => zuSchirm("unterkunft", k, { extra: { seg: zielSeg, hausId }, aktuelleView: "unterkunft" }) }), [unterkuenfte, zuordnungen, vertraege]);   /* SUCHE-MODULE L3 */ const lese = leseZustand([qU, qZ, qV, qZa, qR]); const alleGeladen = lese.zustand === "bereit"; const ukQuellen = [UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY, UNTERKUNFT_VERTRAG_KEY, UNTERKUNFT_ZAHLUNG_KEY, UNTERKUNFT_REGELN_KEY]; const lf = useLeseFehler(ukQuellen); const ukErneut = () => Promise.all([quelleNeuLaden(ukQuellen), lese.erneut()]); // W1-j (08-B1): `isSuccess` allein liess das Skelett OHNE ENDE stehen; Fehler → Text und „Erneut versuchen“, offline → letzter Stand

  // §6 — qui est planifié où : l'Einsatzplanung nourrit le calcul du besoin.
  // {baustelle: [{name, start}]} à partir des semaines du plan, sans doublon.
  const planVon = (wochen) => {
    const je = {};
    // n°319 — balayage de famille. Le nom vient du PLAN (`pd.abgerechnet ||
    // pd.gemeldet`), donc d'une saisie humaine ; l'égalité stricte rendait
    // `start = ""` pour un homme parfaitement connu dont le nom porte un
    // espace en trop, et `maBedarfStufe` répond alors « pruefen » faute
    // d'adresse. Même question, même autorité que partout ailleurs.
    const startVon = (n) => {
      const m = mitarbeiter.find((x) => gleicherName(x.name, n));
      return (m && m.start) || "";
    };
    for (const w of wochen || [])
      for (const b of w.blocks || [])
        for (let d = 0; d < 7; d++) {
          const titel = (b.titles && b.titles[d]) || "";
          if (!titel) continue;
          // n°185 — un lit ne se reserve pas pour un jour ou personne n ira.
          // Cette boucle lisait le plan sans jamais regarder le statut du
          // jour : une Schicht STORNIERT comptait encore ses gens dans
          // « BEDARF JE BAUSTELLE ». Mesure : 2 personnes annoncees comme
          // ayant besoin d un lit sur une journee annulee.
          if (niemandVorOrt((b.days && b.days[d] && b.days[d].status) || "")) continue;
          for (const p of b.pers || []) {
            const pd = p.perDay && p.perDay[d];
            const name = pd && (pd.abgerechnet || pd.gemeldet);
            if (!name) continue;
            (je[titel] = je[titel] || new Map()).set(name, { name, start: startVon(name) });
          }
        }
    return Object.fromEntries(Object.entries(je).map(([k, m]) => [k, [...m.values()]]));
  }; const planEintraege = useMemo(() => planVon(weeks), [weeks, mitarbeiter]), planWoche = useMemo(() => (kopf && kopf.andere ? planVon([week]) : null), [week, mitarbeiter, kopf && kopf.andere]); // eslint-disable-line react-hooks/exhaustive-deps -- 25.12 : planWoche = der Plan der gewählten Woche

  // ============================================================
  //  F2 (update 13 du concept, Wortlaut 219) — LES CAS À DÉCIDER.
  //
  //  Le même balayage du plan que `planEintraege` juste au-dessus, avec deux
  //  faits de plus que la décision réclame et que le besoin nah/mittel/fern
  //  n'a jamais lus : LES JOURS (pour savoir combien se suivent) et
  //  L'HORAIRE (pour savoir si l'on dort le jour ou la nuit).
  //
  //  LA DISTANCE N'EST PAS DEVINÉE ICI. Le plan ne la porte pas, et
  //  l'heuristique PLZ de `lib/geo.js` n'est pas une route : elle entre comme
  //  `plzStufe`, que l'écran nomme « geschätzt ». La distance `berechnet`
  //  vient du bouton de mesure, un itinéraire à la fois, sur demande.
  // ============================================================
  const [gemessen, setGemessen] = useState({});
  // ============================================================
  //  WORTLAUT 322 — LA PRÜFUNG N'HABITE PLUS CE RENDU.
  //
  //  Proprietaire : « le prüfung doit se faire tout seul...pas manuellement..en
  //  hintergrund ». Ces cent soixante lignes de calcul pur vivaient ICI, dans
  //  un `useMemo` : elles ne s'exécutaient donc que si quelqu'un OUVRAIT
  //  l'écran. Elles sont passées telles quelles dans `pruefung.js`, pour que
  //  le veilleur d'arrière-plan appelle LA MÊME fonction et non une seconde
  //  écriture du même calcul — deux calculs d'un même fait divergent au
  //  premier correctif.
  //
  //  L'écran ne change pas d'un signe, et ses bancs de rendu le prouvent :
  //  verts avant l'extraction, verts après.
  // ============================================================
  const faelle = useMemo(() => faelleAusPlan({
    weeks, mitarbeiter, baustellenAdr, unterkuenfte, zuordnungen, kandidaten,
    tankAnfragen, distanzMatrix, fahrgemeinschaften: fgListe, fgVorschlaege, gemessen,
  }), [weeks, mitarbeiter, baustellenAdr, unterkuenfte, zuordnungen, gemessen, tankAnfragen, kandidaten, distanzMatrix, fgListe, fgVorschlaege]);

  // ============================================================
  //  01.10.2026 — PLUSIEURS BAUSTELLEN PROCHES, UN SEUL SÉJOUR (concept §8).
  //
  //  Le groupement se fait APRÈS la construction des dossiers, parce qu'il a
  //  besoin de les voir TOUS pour un même homme. Il n'en fusionne aucun :
  //  chaque dossier garde sa Baustelle, sa décision et sa Zuordnung, et reçoit
  //  en plus le FAIT du séjour. Mesuré avant d'être écrit : deux et trois jours
  //  sur deux chantiers du même code postal n'atteignaient ni le seuil de
  //  repos (cinq jours) ni celui de l'urgence (400 € dans la semaine) ; vus
  //  d'un bloc, cinq jours et 500 €.
  // ============================================================
  const faelleMitVerbund = useMemo(() => {
    const verbunde = verbundeBilden({ faelle, baustellenAdr });
    if (!verbunde.length) return faelle;
    return faelle.map((f) => {
      const v = verbundVon(verbunde, f);
      if (!v) return f;
      // Le Tank de TOUT le séjour : `null` tant que les demandes n'ont pas
      // été lues, et `null` n'est pas « zéro euro ».
      const t = verbundTank({ verbund: v, anfragen: tankAnfragen, weeks,
        maId: f.mitarbeiterId, maName: f.mitarbeiterName });
      return { ...f, verbund: v, verbundTank: t ? t.summe : null };
    });
  }, [faelle, baustellenAdr, tankAnfragen, weeks]);

  /** La mesure d'UN itinéraire, sur demande. Un échec ne fabrique pas un
   *  chiffre : il laisse `unbekannt` et le dit. */
  // ============================================================
  //  CE QU'UN HOMME RELÈVE ICI S'ENREGISTRE — Wortlaut 341.
  //
  //  Proprietaire a répondu « oui » à la question que j'avais laissée ouverte le
  //  02.10 : ce relevé ne vivait que dans l'état de ce composant, donc le
  //  veilleur d'arrière-plan — qui ne lit que des magasins — ne le voyait
  //  JAMAIS. Un homme pouvait lire 78 km à l'écran sur un dossier que la
  //  Prüfung automatique tenait pour « nicht beurteilbar », et recommencer le
  //  même clic le lendemain.
  //
  //  IL N'Y A PAS DE MAGASIN NEUF. La maison a déjà celui des distances
  //  relevées — la matrice et sa porte — avec sa garde du droit « plan », sa
  //  trace au Verlauf (avant → après, motif) et son refus du doublon. Un
  //  second magasin aurait été un second endroit où chercher la même chose.
  //
  //  ET LA SOURCE SE DIT. `distanceKm` rend un nombre nu et retombe en
  //  silence sur la ligne droite ×1,3 : l'écrire comme un relevé promouvrait
  //  une devinette au rang de mesure, et `darfRanken` la laisserait alors
  //  décider qui part sur quel chantier. `holenMitQuelle` nomme ce qu'il a
  //  obtenu, et la case porte `route` ou `luftlinie`.
  //
  //  L'AFFICHAGE NE DÉPEND PAS DE L'ÉCRITURE. Le relevé se montre tout de
  //  suite ; s'il ne peut pas s'enregistrer (pas le droit d'écrire au plan),
  //  l'homme garde son chiffre à l'écran et le refus se dit avec son motif.
  // ============================================================
  const messen = async (fall) => {
    const k = `${fall.baustelle}\u0000${fall.mitarbeiterName}`;
    if (!fall._start || !fall._ziel) {
      if (toast) toast(tt("Start- oder Baustellenadresse fehlt — Entfernung bleibt unbekannt."));
      return;
    }
    let gefunden = null;
    try {
      gefunden = await holenMitQuelle({ von: fall._start, nach: fall._ziel });
    } catch { gefunden = null; }
    if (!gefunden || gefunden.km == null) {
      if (toast) toast(tt(gefunden && gefunden.grund
        ? gefunden.grund : "Entfernung konnte nicht berechnet werden."));
      return;
    }
    // LE RELEVÉ GARDE SA SOURCE JUSQUE DANS L'AFFICHAGE : sans elle, l'écran
    // jugerait sur une ligne droite que le tour automatique refuse, et les
    // deux se contrediraient sur le même dossier (c'est ce que la clause 341
    // vient fermer).
    setGemessen((g) => ({ ...g,
      [k]: { km: gefunden.km, quelle: gefunden.quelle, lage: gefunden.lage } }));
    if (!darfRanken(gefunden.lage) && toast) {
      toast(tt("Entfernung nur geschätzt (Luftlinie) — sie entscheidet nicht."), "warn");
    }
    try {
      await distanzRepository.setzen(
        { art: MATRIX_ART.MA_BAU, von: fall._start, nach: fall._ziel },
        { km: gefunden.km, quelle: gefunden.quelle, lage: gefunden.lage, am: heuteIso() },
        akteur, { grund: "Am Unterkunft-Schirm berechnet" });
    } catch (e) {
      // Le refus de la porte porte son texte (torWache le rédige) : on le
      // montre tel quel plutôt qu'une phrase de circonstance.
      if (toast) toast((e && e.message)
        || tt("Entfernung angezeigt, aber nicht gespeichert."), "warn");
    }
  }; const ukRest = enteteModellAn() && enteteAlleAn(); useModulBandMelden("unterkunft", enteteModellAn() ? { bereiche: UK_BEREICHE, aktiv: bereichVonSeg(UK_BEREICHE, seg, "entscheiden"), onWahl: (x) => { if (x === "haeuser") setFokusHaus(null); setSeg(x); } } : null);   // n°1055 : sous AN, les Bereiche passent dans la bande du Ressort

  return (
    /* 05.09.2026, ronde PREMIUM — `uk-bereich` n'est pas un renommage : c'est
       la POIGNEE du territoire. `.uk-karte`, `.uk-akt`, `.uk-fakten` vivent
       aussi chez Lohn, Projekte et Statistik ; sans cette poignee, la matiere
       posee ici pour l'Unterkunft repeindrait leurs ecrans. Aucune classe
       existante ne bouge, aucune sonde ne perd sa prise. */
    <div className="kf-lt stk uk-bereich rf-log rf-log-uk" data-uk-zentrale="ja" data-uk-gruppe={bereichVonSeg(UK_BEREICHE, seg, "entscheiden")}><UnterkunftZwillingPanel unterkuenfte={unterkuenfte} weeks={weeks} oeffnen={oeffneHaus} /><FallNacht unterkuenfte={unterkuenfte} geladen={alleGeladen} oeffneHaus={oeffneHaus} />{enteteModellAn() ? null : <><ModulKopf anker="unterkunft" ueber={tt("Unterkunft")} titel="Unterkunft" satz={alleGeladen ? [`${unterkuenfte.length} ${tt(unterkuenfte.length === 1 ? "Unterkunft" : "Unterkünfte")}`, `${zuordnungen.filter((z) => z && !z.beendet).length} ${tt("Zuordnungen")}`, `${vertraege.length} ${tt("Verträge")}`].join(" · ") : tt("Wird geladen …")} kennzahl={alleGeladen ? { wert: faelleMitVerbund.length, label: "Bedarf" } : null} aktionen={[alleGeladen && faelleMitVerbund.length > 0 && { text: `${tt("Bedarf entscheiden")} →`, onClick: () => setSeg("entscheidung"), anker: "unterkunft.kopf-entscheiden" }, { text: tt("Unterkünfte"), art: "ghost", onClick: () => { setFokusHaus(null); setSeg("haeuser"); }, anker: "unterkunft.kopf-haeuser" }]} /><ModulBereiche anker="unterkunft" bereiche={UK_BEREICHE} aktiv={bereichVonSeg(UK_BEREICHE, seg, "entscheiden")} onWahl={(x) => { if (x === "haeuser") setFokusHaus(null); setSeg(x); }} reiterLabel={UK_REITER_LABEL} /><ImVorschlag modul="unterkunft" /></>}{alleGeladen && !ukRest && <NeueAnfragen weeks={weeks} unterkuenfte={unterkuenfte} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} onOeffnen={() => setSeg("bedarf")} />}
      <SucheKopf modulId="unterkunft" quellen={suchQuellen} views={["unterkunft"]} view="unterkunft" beimZiel={(z) => { const x = (z && z.extra) || {}; if (x.hausId) oeffneHaus(x.hausId); else if (x.seg) setSeg(x.seg); }} label={tt("Unterkunft durchsuchen")} platzhalter={tt("Unterkunft, Adresse, Baustelle, Eigentümer oder Vertrag suchen")} kurz={tt("Unterkunft durchsuchen")} /><div ref={reiterRef} className="seg2 wide no-print" data-reiter="uk" style={{ marginBottom: 12 }}>
        {/* F2 (update 13, Wortlaut 219) : « Unterkunft-Entscheidung entre dans
            Unterkunft comme premier onglet ». Il est PREMIER ; l'écran
            d'arrivée reste l'Übersicht tant que Proprietaire n'a pas tranché où
            l'on atterrit, parce que déplacer un atterrissage sans le dire
            ferait passer un choix pour une conséquence. */}
        <button className={seg === "entscheidung" ? "on" : ""} data-gruppe="entscheiden" data-anker="unterkunft.seg-entscheidung" onClick={() => setSeg("entscheidung")}>{reiterEmoji("🧭 ")}{tt("Entscheidung")}</button>
        <button className={seg === "uebersicht" ? "on" : ""} data-gruppe="bestand" data-anker="unterkunft.seg-uebersicht" onClick={() => setSeg("uebersicht")}>{reiterEmoji("📊 ")}{tt("Übersicht")}</button>
        <button className={seg === "haeuser" ? "on" : ""} data-gruppe="bestand" data-anker="unterkunft.seg-haeuser" onClick={() => { setFokusHaus(null); setSeg("haeuser"); }}>{reiterEmoji("🏠 ")}{tt("Unterkünfte")}</button>
        <button className={seg === "zuordnungen" ? "on" : ""} data-gruppe="baustellen" data-anker="unterkunft.seg-zuordnungen" onClick={() => setSeg("zuordnungen")}>{reiterEmoji("🏗 ")}{tt("Baustellen")}</button>
        <button className={seg === "vertraege" ? "on" : ""} data-gruppe="vertraege" data-anker="unterkunft.seg-vertraege" onClick={() => setSeg("vertraege")}>{reiterEmoji("📄 ")}{tt("Verträge & Zahlungen")}</button> <button className={seg === "woche" ? "on" : ""} data-gruppe="bestand" data-anker="unterkunft.seg-woche" onClick={() => setSeg("woche")}>{reiterEmoji("📅 ")}{tt("Woche")}</button> <button className={seg === "adressen" ? "on" : ""} data-gruppe="baustellen" data-anker="unterkunft.seg-adressen" onClick={() => setSeg("adressen")}>{reiterEmoji("📍 ")}{tt("Baustellen-Adressen")}</button> <button className={seg === "bedarf" ? "on" : ""} data-gruppe="entscheiden" data-anker="unterkunft.seg-bedarf" onClick={() => setSeg("bedarf")}>{reiterEmoji("🛏 ")}{tt("Bedarf")}</button> {ukPostfachAn(readFromKarte()) && <button className={seg === "postfach" ? "on" : ""} data-gruppe="entscheiden" data-anker="unterkunft.seg-postfach" onClick={() => setSeg("postfach")}>{reiterEmoji("📥 ")}{tt("Postfach")}</button>}{/* K1 30.10 (Inhaber 22:55) : KW für KW + Baustellen-Adressen aus dem Modul ; 1:1 (sim5-a15 ⑤) */}
      </div>{wochenWahl && MIT_WOCHE.has(seg) && <div className="wo-wahl no-print">{wochenWahl}</div>}{alleGeladen && ukRest && bereichVonSeg(UK_BEREICHE, seg, "entscheiden") === "entscheiden" && <NeueAnfragen weeks={weeks} unterkuenfte={unterkuenfte} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} onOeffnen={() => setSeg("bedarf")} />/* n°1058-b : sous ui:entete_alle_1123 AN, le bloc « Neue Anfragen » ne coiffe plus l'écran : il suit les onglets, dans « Entscheidung & Bedarf » seulement */}

      {lese.zustand === "fehler" && <LeseFehlerHinweis fehler onErneut={ukErneut} className="hint" text={tt("Die Unterkünfte konnten nicht geladen werden — die Liste ist also nicht unbedingt leer.")} />}{alleGeladen && (lese.veraltet || !!lf) && <LeseFehlerHinweis fehler onErneut={ukErneut} className="hint" text={tt("Nicht alle Unterkunfts-Daten wurden gelesen — angezeigt wird der zuletzt bekannte Stand.")} />}{lese.zustand === "laedt" &&
        <div className="skel-karte" role="status" aria-busy="true" aria-label={tt("Lädt …")}>
          <div className="skel skel-z lang" />
          <div className="skel skel-z mittel" />
          <div className="skel skel-z kurz" />
        </div>}

      {seg === "postfach" && ukPostfachAn(readFromKarte()) && <UnterkunftPostfach qZahlungen={qZa} qVertraege={qV} qEntscheidungen={qEnt} unterkuenfte={unterkuenfte} onSeg={setSeg} />/* M2.reste-non-fait : Wortlaut 525, AUS postfach:unterkunft */}{ukProblemFallAn() && <UkProbleme toast={toast} akteur={akteur} drole={drole} schreibRechte={ukRechte} />}{/* M1.ba-01 12.11 : signalements MA (interrupteur unterkunft:meldung_status) */}{alleGeladen && seg === "entscheidung" &&
        <UnterkunftEntscheidung faelle={mitElBerechtigung(faelleMitVerbund, { marken: qEl.isSuccess ? qEl.data : null, dossiers: qEnt.isSuccess ? qEnt.data : null })} unterkuenfte={unterkuenfte}
          kopf={kopf} messen={messen} toast={toast} akteur={akteur} geladen={alleGeladen}
          mitarbeiterNamen={baustellenPersonal(mitarbeiter || []).map((m) => m && m.name).filter(Boolean)}
          baustellenNamen={(baustellen || []).map((b) => (typeof b === "string" ? b : b && (b.name || b.titel))).filter(Boolean)}
          /* Wortlaut 271 : les adresses de BAUSTELLE (jamais un domicile) pour
             dire « près de », le Tank engagé et le plan pour le bilan. */
          baustellenAdr={baustellenAdr} tankAnfragen={tankAnfragen} weeks={weeks}
          /* CONCEPT §8 : juger si la maison choisie est encore disponible demande
             ses affectations. La lecture non aboutie passe en null, jamais en
             tableau vide : sinon la reevaluation dirait « la maison a disparu »
             alors qu elle n a rien lu. */
          zuordnungen={qZ.isSuccess ? zuordnungen : null}
          schreibRechte={ukRechte} kraftstoffWerte={kraftstoffWerte} drole={drole} />}
      {alleGeladen && seg === "uebersicht" &&
        <UnterkunftUebersicht schreibRechte={ukRechte} unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
          vertraege={vertraege} zahlungen={zahlungen} regeln={regeln} baustellen={baustellen} sucheAufgaben={sucheSichtbarFuer(drole) && qEnt.isSuccess && Array.isArray(qEnt.data) ? planFreigaben({ entscheidungen: qEnt.data, tt, ortVon: (e) => ortDesDossiers(e, { faelle, baustellenAdr }) }).aufgaben : []}
          // n°316 — le garde du n°266 est chez l'APPELANT : lui seul sait si
          // ses sources ont abouti. `isSuccess` et non `!isLoading` : une
          // requête en erreur ne charge plus non plus, et rendrait un balayage
          // sur du vide. `regeln` en fait partie — `vertragWarnTage` décide la
          // fenêtre d'alarme, donc la liste même que le retrait compare.
          geladen={qU.isSuccess && qZ.isSuccess && qV.isSuccess && qZa.isSuccess && qR.isSuccess && !lf /* S2 24.12 : gefallen ist nicht leer, sonst räumt das Abgleichen echte Glocken weg */}
          /* 05.09.2026 · S98 — l'Übersicht ne faisait que LIRE ; la relance
             168 h s'y répond (`nachfassBestaetigen`). Le geste a besoin de
             qui parle (Verlauf) et sous quel rôle (garde de la porte), et
             le toast dit ce qui vient de se passer — les trois mêmes props
             que les trois autres vues reçoivent déjà. */
          toast={toast} akteur={akteur} drole={drole}
          oeffneHaus={oeffneHaus} />}
      {alleGeladen && seg === "haeuser" &&
        <UnterkunftHaeuser unterkuenfte={unterkuenfte} zuordnungen={zuordnungen} vertraege={vertraege}
          zahlungen={zahlungen}
          mitarbeiter={mitarbeiter} baustellen={baustellen} baustellenAdr={baustellenAdr}
          toast={toast} akteur={akteur} drole={drole} schreibRechte={ukRechte}
          fokusHaus={fokusHaus} fokusLoeschen={() => setFokusHaus(null)} zuVertraegen={() => setSeg("vertraege")} />}
      {alleGeladen && seg === "zuordnungen" &&
        <UnterkunftZuordnungen kopf={kopf} planWoche={planWoche} unterkuenfte={unterkuenfte} zuordnungen={zuordnungen}
          baustellen={baustellen} baustellenAdr={baustellenAdr} planEintraege={planEintraege} weeks={weeks}
          /* 04.09.2026, ronde ABC : la vue « beendete » et sa réouverture
             lisent la même matrice que les deux autres écrans. */
          regeln={regeln} toast={toast} akteur={akteur} drole={drole} schreibRechte={ukRechte} />}
      {alleGeladen && seg === "vertraege" &&
        <UnterkunftVertraege kopf={kopf} unterkuenfte={unterkuenfte} vertraege={vertraege} mitarbeiter={baustellenPersonal(mitarbeiter || [])}
          zahlungen={zahlungen} regeln={regeln} toast={toast} akteur={akteur}
          /* 04.09.2026, R7 : les gestes d'argent de cet écran (correction du
             versé, suppression d'une échéance, réouverture d'un contrat)
             consultent la même matrice que l'écran des maisons. */
          drole={drole} schreibRechte={ukRechte} />}{alleGeladen && seg === "vertraege" && <UnterkunftBuchhaltung kopf={kopf} unterkuenfte={unterkuenfte} vertraege={vertraege} zahlungen={zahlungen} weeks={weeks} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} />} {alleGeladen && seg === "woche" && <UnterkunftWoche unterkuenfte={unterkuenfte} zuordnungen={qZ.isSuccess ? zuordnungen : []} weeks={weeks} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} />}{seg === "adressen" && <BaustellenAdressenPanel weeks={weeks} stammdaten={stammdaten || { baustellenAdr }} mutiereStammdaten={mutiereStammdaten} drole={drole} toast={toast} />}{alleGeladen && seg === "bedarf" && <WochenBedarfTafel kw={kwBedarf} weeks={weeks} unterkuenfte={unterkuenfte} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} />}{alleGeladen && seg === "bedarf" && <UnterkunftBedarf onKw={setKwBedarf} unterkuenfte={unterkuenfte} zuordnungen={qZ.isSuccess ? zuordnungen : []} weeks={weeks} mitarbeiter={baustellenPersonal(mitarbeiter || [])} baustellenAdr={baustellenAdr} regeln={regeln} drole={drole} schreibRechte={ukRechte} akteur={akteur} toast={toast} onHaus={oeffneHaus} onNeu={() => { setFokusHaus(null); setSeg("haeuser"); }} onAdressen={() => setSeg("adressen")} />}
    </div>
  );
}
