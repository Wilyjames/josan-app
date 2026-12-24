// ============================================================
//  L'HÔTE DES ÉCRANS DE LA PHASE C — monté UNE fois par `App.jsx`.
//
//  MÊME MÉCANIQUE QUE `FrageHost` : `lib/phasec.js` tient la porte et ne
//  contient aucun JSX ; ce composant s'abonne et rend l'écran demandé. Six
//  appelants (Postfach, Datencenter, chantier, Schicht, Akte, ln) écrivent
//  une ligne chacun ; `App.jsx` gagne UN montage, pas six props.
//
//  CE QUI SE RE-DÉRIVE ICI, ET POURQUOI. Le descripteur ne porte que des
//  clés. Le document, le chantier, la semaine et le jour sont relus à
//  CHAQUE rendu depuis `data` et depuis le magasin des documents : un
//  panneau qui garderait une copie montrerait l'état d'avant dès que le plan
//  bouge sous lui — et c'est précisément le faux vert que la maison a
//  mesuré neuf fois.
//
//  CE QUI N'EST PAS ICI. Les deux autres livraisons de la phase C — la
//  LNW-Vorbereitung et les Kunden-Stammdaten — ne sont pas des panneaux
//  flottants : le concept les demande en ONGLET, dans le module ln et dans
//  les Stammdaten (section 4A). Les monter ici les aurait déracinées de
//  leur module.
// ============================================================
import { useBueroProjekte } from "../ln/useBueroProjekte.js"; import { lnDokumentAbrechenbar } from "../ln/abrechenbarGlocke.js"; import { lnwVarianteFuerDokument, bueroProjektFuerDokument } from "../ln/projektBuero.js"; import { freigabeFragen } from "../ln/freigabeVersand1223.js"; import { quittungSpeichern } from "../../lib/dokument/quittung.js";   // OF-1 (03.12, AUS)
import { useEffect, useMemo, useRef, useState } from "react"; import { useAutomatikDarf } from "../../lib/automatikTor.js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../i18n.js";
import { phaseCSchliessen, phaseCOeffnen, PHASEC_SCHIRME } from "../../lib/phasec.js"; import { vorDemSchliessen } from "../../lib/entwurfWache.js";
import { darfSchreiben, schreibRollen } from "../../lib/roles.js"; import { hatRecht } from "../../lib/rechte.js";
import { sGet, schreibFehlerText } from "../../lib/storage.js";
import { clean } from "../../lib/format.js";
// 16.10.2026 · BUGS-947 S183-4 / S182-4 — `berlinTag` est LE nom du jour
// calendaire de la maison. Cet écran s'en écrivait un second (getFullYear /
// getMonth / getDate), qui lit le fuseau de l'APPAREIL, et ailleurs il passait
// une Date à `clean`, qui en rend « Mon Sep 07 2026 ».
import { anzeigeTag, berlinTag, isoDay } from "../../lib/dates.js";
import { aktenRegisterAus, akteZuordnen } from "../../lib/akte.js";
// Les compteurs d'AKTE vivent au carnet des documentations (`akte|<année>`,
// lib/akte.js l.14) : la clé « dienste » lue ici jusqu'au 29.09 n'existait
// nulle part — lire une clé inconnue rendait « aucun numéro » comme un fait
// (gardes R25 et backup-portee).
import { DOKUMENTATIONEN_KEY } from "../dokumentation/archiv.js";
import { dokumentAblage, DOKUMENTE_QK } from "../../lib/dokument/ablage.js";
import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";   // DOKUMENTE-TETES : le geste « Checkliste mit Akte » lit les têtes
import { useVolleVersionsKette } from "../../lib/dokument/useVersionenArchiv.js";   // DOK-SCHLANK A : « Versionen » recharge ce qui a quitté la clé
import { baustelleAusKey } from "../dateien/logic.js";
import { checklisteAbgleich, checklisteAnrWahl, checklisteEntwurf, gruppenKaesten, postfachDerGruppe, CHECKLISTE_VORLAGE, pruefSchluessel, pruefungenDerAnr, verbrauchIndexFuer, istQuelle, checklisteNachfuehrBereit, checklistenZeitraeume, pruefAnr } from "../../lib/checkliste.js"; import { zeitraumKetteGleich, gewaehlterZeitraum, zeitraumMerkKey, zeitraumMerken, zeitraumGemerkt, gemerkteKettenAus } from "../../lib/dokument/zeitraumKette.js";
// Clause 236 — la Baustellenkontrolle : son modèle, et la période du chantier
// par la porte de L1. `lnwPerioden` est la SEULE règle de l'Einsatzzeitraum :
// la recalculer ici ferait dater deux documents différemment le même chantier.
import { KONTROLLE_VORLAGE_ID, KONTROLLE_INTERNE_VERSION, kontrolleBesuchZeitraum, KONTROLLE_JE_BESUCH_SCHALTER } from "../../lib/kontrolle.js"; import { schalterAn } from "../../data/backendFlag.js";   // P84 (T41) : QCM D8 derrière un Schalter (Standard AUS)
// Wortlaut 270 ④ — la QM-Freigabe du modèle : son magasin et sa porte.
import { aktenAbfrage, aktenGelesen, aktenGefallen, dokumenteOderFehler, AKTEN_LESEFEHLER, AKTEN_LAEDT } from "../projekte/aktenAbfrage.js"; import { qmFreigabeRepository, QM_FREIGABEN_QK, freigabeVon } from "../projekte/qmFreigabe.js"; import { gesperrteGeste } from "./freigabeSperre.js";   // n°241
import { lnwPerioden } from "../../lib/lnw.js";
// Wortlaut 248 — la sortie d'un document : le gabarit par son modèle, le
// message et les destinataires (pur), et la porte de l'appareil.
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { messeDokumentPdf, dokumentPdfDatei, dokumentPdfDrucken } from "../../lib/dokument/pdf.js"; import { gedruckterPlan } from "../../lib/dokument/ueberlaufSatz.js";
import {
  dokumentBetreff, teilenText, whatsappLink, versandSperre, dokumentEmpfaenger,
} from "../../lib/dokument/teilen.js";
// Wortlaut 258 : `pdfAnsehen` rend LE fichier à l'appareil, sans rien écrire.
import { pdfTeilen, pdfHerunterladen, pdfAnsehen, linkOeffnen } from "../../lib/dokument/geraet.js";
// Wortlaut 260 — la signature : la règle pure du droit d'une zone, et la
// personne de la session telle que le Verlauf la nomme.
import { darfZoneUnterschreiben } from "../../lib/dokument/unterschrift.js";
import { fassungUeberholt } from "../../lib/dokument/fassungStand.js";
import { sammelKandidaten } from "../../lib/dokument/vertrauen.js";
import { akteurPerson, verlaufAkteur } from "../../lib/verlauf.js"; import { zurUnterschriftMelden } from "../ln/zurUnterschrift.js";   // AUD E6 ③
// La grappe derrière une clé de Kasten vit dans son propre fichier : un
// fichier qui exporte à la fois un composant et une fonction perd le
// rechargement à chaud, et le lint de la maison le refuse.
import { gruppeAusBaustelleKey } from "./gruppe.js"; import { useMaterial } from "../material/hooks.js"; // R34 : l'IST de la Checkliste
import { projekteRepository, aktenRepository } from "../projekte/repository.js"; import { punktFolge, OK_OHNE_AKTE } from "../projekte/punktFolge.js";
import DokumentAnsicht from "../dateien/components/DokumentAnsicht.jsx"; import PlanAbgleich from "../ln/components/PlanAbgleich.jsx"; import { istLnwVorlage } from "../../lib/lnwVordruck.js";
// 08.10.2026 · Wortlaut 452 : la préparation suit le plan, en temps réel.
import {
  nachfuehrEntscheid, planStaendeDerGruppe, vorbereitungInhalt,
  NACHFUEHRUNG, NACHFUEHRUNG_GRUND, NACHFUEHRUNG_GRUND_OHNE_DATUM,
} from "../../lib/dokument/nachfuehrung.js";
import Checkliste from "../projekte/components/Checkliste.jsx";
import KontrolleVorbereiten from "../projekte/components/KontrolleVorbereiten.jsx"; import { kontrolleErfassungSpeichern } from "../projekte/kontrolleErfassungSpeichern.js"; import { nichtkonformitaetenRepository, NK_QK } from "../../lib/audit/nichtkonformitaeten.js"; import { saveFile } from "../../lib/files.js";
import AkteAnsicht from "../projekte/components/AkteAnsicht.jsx"; import { usePanelEscape } from "./escape.js";   // REV-PHASEC 2 : Échap ferme, le pad garde la priorité
import { eigeneGesteKennung } from "../../lib/dokument/eigeneGeste.js"; import { nachfuehrenAufKommandoAn } from "../../lib/dokument/nachfuehrenAufKommando.js"; const PHASEC_GESTEN = new Map(); const EINSAETZE_MERK = new WeakMap(); const einsaetzeGemerkt = (weeks, dok, lies) => { if (!dok || typeof dok !== "object" || !weeks || typeof weeks !== "object") return lies(dok); let m = EINSAETZE_MERK.get(weeks); if (!m) { m = new WeakMap(); EINSAETZE_MERK.set(weeks, m); } if (!m.has(dok)) m.set(dok, lies(dok)); return m.get(dok); };   // AUD-D08-420 (04.11.2026) : une Kennung par geste (document, zone, trait) · MOD-PHASEC 4 (11.11.2026) : UNE lecture du plan par document et par état du plan

/**
 *  `ziel` ARRIVE EN PROP, il n'est pas écouté ici — et c'est délibéré.
 *
 *  Ce fichier tire quatre écrans, leur moteur PDF et `jspdf` : il est chargé
 *  À LA DEMANDE. S'il portait lui-même l'abonnement, `App.jsx` devrait le
 *  monter en permanence pour que l'abonnement existe — donc le charger au
 *  démarrage, donc rendre le squelette de `faul` dans la coquille tant qu'il
 *  arrive. C'est `PhaseCTor.jsx`, minuscule et synchrone, qui écoute ; il ne
 *  monte celui-ci QUE lorsqu'un écran est demandé.
 */
export default function PhaseCSchirme({ ziel = null, data, drole = "", akteur = "", schreibRechte = null, toast, unterzeichner: unterzeichnerVonOben = null }) {
  const qc = useQueryClient();

  const weeks = useMemo(() => (data && data.weeks) || [], [data]); const mat = useMaterial(); const matQuelle = useMemo(() => istQuelle(mat), [mat.laedt, mat.nichtErhalten, mat.bewegungen, mat.verbrauch, mat.inventar]); // R34 : le Verbrauch confirmé, pour l'IST de la Checkliste (null tant qu'il n'est pas lu)
  const schirm = ziel && ziel.schirm;

  // LE DROIT VIENT DE LA MATRICE, jamais d'un `false` gravé ni d'un `true`
  // que le panneau se donnerait. `dateien` est le domaine du Postfach et des
  // documents — celui-là même que le Baustellen-Postfach consulte déjà, mot
  // pour mot : deux écrans qui parlent du même objet ne peuvent pas avoir
  // deux règles de droit.
  const kannSchreiben = darfSchreiben("dateien", drole, schreibRechte); const kannKontrolleVorbereiten = kannSchreiben || (!!drole && hatRecht("sonder.kontrolle_vorbereiten", drole));   // QCM C9 · Inhaber 30.10.2026 : « Nouveau droit pour EL, QM et chef de projet » — wer « Dateien & Postfach » schreibt (wie bisher) ODER das Einzelrecht trägt (20261031137000)

  // Le document n'est lu QUE quand un écran le demande : la liste entière
  // n'a pas à traverser l'app pour un panneau fermé.
  const dokQ = useQuery({
    queryKey: DOKUMENTE_QK,
    queryFn: dokumenteOderFehler,
    enabled: !!schirm,
  });
  // `undefined` = PAS ENCORE LU ; `[]` = lu et vide. La distinction est tout
  // le n°450 : un « aucun document » affiché sur une lecture qui n'a pas eu
  // lieu est un inconnu montré comme un fait. Le `useMemo` n'est pas du
  // confort : sans lui, un `[]` NEUF à chaque rendu relancerait les deux
  // mémos qui en dépendent à l'infini.
  const alleDok = useMemo(
    () => (dokQ.data === undefined ? null : (dokQ.data || [])),
    [dokQ.data]);

  // LES PROJETS, LUS À LEUR SOURCE. Premier jet : `data.projekte` — un champ
  // QUI N'EXISTE PAS ; les projets vivent dans `state:projekte`, derrière
  // `projekteRepository`. `checklisteAbgleich` ne regarde ses projets que
  // sous `Array.isArray(...)` : un `undefined` ne l'aurait pas fait crier,
  // il aurait simplement CESSÉ de vérifier, et le rapprochement « aucun
  // projet connu » que l'update 3 exige ne serait jamais apparu. Un contrôle
  // éteint est plus discret qu'une erreur, et coûte plus cher.
  const projekteQ = useQuery({
    queryKey: ["projekte"], queryFn: () => projekteRepository.liste(), enabled: !!schirm,
  });
  const projekte = useMemo(
    () => (projekteQ.data === undefined ? null : (projekteQ.data || [])),
    [projekteQ.data]);

  // Le registre des dossiers, pour la Checkliste : elle en tire le numéro
  // d'AKTE et l'état du rapprochement. Lui passer `null` l'aurait fait
  // afficher « sans Akte » pour une lecture NON FAITE — un inconnu rendu
  // comme un fait (n°450).
  const aktenQ = useQuery({ ...aktenAbfrage(), enabled: !!schirm });
  const diensteQ = useQuery({ queryKey: ["akten", "zaehler"], queryFn: () => sGet(DOKUMENTATIONEN_KEY, null), enabled: !!schirm });
  const aktenDa = aktenGelesen(aktenQ), aktenTot = aktenGefallen(aktenQ);
  const aktenRegister = useMemo(
    () => (!aktenDa ? null : aktenRegisterAus(aktenQ.data, diensteQ.data)),
    [aktenDa, aktenQ.data, diensteQ.data]);

  // 30.09.2026 · Wortlaut 270 ④ — LA QM-FREIGABE DU MODÈLE DE KONTROLLE, lue
  // à son magasin. `kontrolleVorbereiten` la recevait toujours `null` : aucune
  // Kontrolle ne pouvait partir ni se signer dans l'app. PAS ENCORE LUE n'est
  // pas « offen » (n°450) : l'écran attend la lecture avant de préparer, sans
  // quoi un bogen tiré dans la première seconde porterait un manque qui n'est
  // plus vrai. Une lecture qui échoue compte comme lue, et « offen » est alors
  // le parti prudent : rien ne part officiellement sur une libération qu'on
  // n'a pas pu voir.
  const qmQ = useQuery({ queryKey: QM_FREIGABEN_QK, queryFn: () => qmFreigabeRepository.liste(), enabled: !!schirm });
  const kontrollFreigabe = useMemo(() => freigabeVon(qmQ.data, KONTROLLE_VORLAGE_ID), [qmQ.data]);
  const freigabeGelesen = qmQ.data !== undefined || qmQ.isError;

  const gruppe = useMemo(
    () => (ziel && ziel.baustelleKey ? gruppeAusBaustelleKey(weeks, ziel.baustelleKey) : null),
    [weeks, ziel]);

  // 29.09.2026 · Wortlaut 246 — UNE CHECKLISTE PAR A-NUMMER. « le checkliste
  // ne se fait que sur un chantier qui a un A-Nummer unique ». La grappe se
  // forme aussi par le NOM : elle peut porter plusieurs A-Nummern, donc
  // plusieurs Baustellen. L'A-Nummer de la Checkliste est celle que le geste
  // désigne sans ambiguïté (le jour de la Schicht, sinon l'unique du Kasten ou
  // de la grappe) ; sinon, l'humain choisit — et rien n'est choisi pour lui.
  // Le choix ne vaut que pour CE panneau : un autre descripteur le remet à zéro.
  const [anrWahl, setAnrWahl] = useState(null); const [zrWahl, setZrWahl] = useState(null); // R35 : le Zeitraum choisi, pour CE panneau et CETTE A-Nummer
  const zielKennung = ziel
    ? [ziel.schirm, ziel.baustelleKey || "", ziel.tag === null || ziel.tag === undefined ? "" : ziel.tag].join("|")
    : "";
  const anrAuswahl = useMemo(
    () => (schirm === PHASEC_SCHIRME.CHECKLISTE && gruppe
      ? checklisteAnrWahl(weeks, gruppe, { baustelleKey: ziel.baustelleKey, tag: ziel.tag })
      : null),
    [schirm, gruppe, weeks, ziel]);
  const gewaehlteAnr = (anrWahl && anrWahl.fuer === zielKennung && anrWahl.anr)
    || (anrAuswahl && anrAuswahl.vorgabe) || null;
  const zrMerkKey = zeitraumMerkKey({ nutzer: akteur, akte: (aktenRegister && gruppe && (checklisteAbgleich(aktenRegister, gruppe, projekte).akte || {}).nummer) || zielKennung, anr: gewaehlteAnr }); const checklistenGruppe = useMemo(   // R35 28.10.2026 (décision 2) : sans choix dans CE panneau, la dernière chaîne de CETTE personne pour CETTE Akte (zeitraumGemerkt), si elle existe encore ; sinon la standard — lu au rendu, sans effet
    () => (gruppe && gewaehlteAnr ? { ...gruppe, nurAnr: gewaehlteAnr, zeitraum: zrWahl && zrWahl.fuer === zielKennung + "|" + gewaehlteAnr ? (zrWahl.zeitraum || null) : zeitraumGemerkt(zrMerkKey, gemerkteKettenAus(alleDok, { vorlage: CHECKLISTE_VORLAGE, anr: gewaehlteAnr })) } : null),
    [gruppe, gewaehlteAnr, zrWahl, zielKennung, zrMerkKey, alleDok]);

  const dokument = useMemo(() => {
    if (!ziel || !ziel.dokumentId || alleDok === null) return null;
    return alleDok.find((d) => d && d.id === ziel.dokumentId) || null;
  }, [ziel, alleDok]);

  const ketteRoh = useMemo(() => {
    if (!dokument || alleDok === null) return [];
    const wurzel = dokument.wurzel || dokument.id;
    return alleDok.filter((d) => (d.wurzel || d.id) === wurzel)
      .sort((a, b) => (a.version || 1) - (b.version || 1));
  }, [dokument, alleDok]);
  // DOK-SCHLANK A (#43 6533064417) — LA CHAÎNE ENTIÈRE, ARCHIVE COMPRISE.
  // Les versions dépassées quittent `state:dokumente` ; sans ce rechargement,
  // ce volet « Versionen » en montrerait une pour une chaîne de 71.
  // R3 (#36) : il lit l'archive SANS regarder l'interrupteur — le passage du script n'en dépend pas, donc éteint, l'archive peut être pleine. Rien à ajouter ⇒ la MÊME référence, aucun re-rendu.
  const kette = useVolleVersionsKette(ketteRoh, dokument && (dokument.wurzel || dokument.id));

  // 29.09.2026 · Wortlaut 248 — LE GABARIT D'UN DOCUMENT RANGÉ SE RECONSTRUIT
  // PAR SON MODÈLE. Cette branche passait `dokument.gabarit` : un champ que
  // `normDokument` ne nomme pas, donc TOUJOURS `null` — DokumentAnsicht
  // rendait un panneau vide, et le PDF n'avait rien à imprimer.
  const bueroProjekte = useBueroProjekte();   // OF-1 (ln:projekt_buero_1203) : AUS = null, le gabarit d'aujourd'hui ; AN = la variante Büro recalculée tant que le LN n'est pas signé
  const dokGabarit = useMemo(() => (dokument ? gabaritFuerDokument(dokument, { variante: lnwVarianteFuerDokument(dokument, bueroProjekte) }) : null), [dokument, bueroProjekte]);

  // LES CONCERNÉS D'UN DOCUMENT, lus au PLAN : les Schichten de son chantier
  // (sa grappe, son A-Nummer quand il en porte une), bornées à sa période
  // quand elle se lit, ou à ses jours de Kasten (Kontrolle). Le nom est celui
  // de « abgerechnet als » (weekEinsaetze, Wortlaut 245). `null` tant que le
  // document n'a pas de chantier : un inconnu n'est pas « personne ».
  //
  // 30.09.2026 · P5 (Wortlaut 251) — LE CALCUL EST LE MÊME POUR TOUT DOCUMENT.
  // Il ne lisait que celui de la branche DOKUMENT ; la Kontrolle montait le
  // même panneau SANS destinataires, si bien que « In der App senden » n'y
  // aurait trouvé personne à qui envoyer et aurait refusé un document qui a
  // pourtant toute son équipe. La règle est tirée dans une fonction, et
  // chaque branche l'appelle avec SON document.
  //
  // 30.09.2026 · Wortlaut 260 — LES MÊMES SCHICHTEN POUR SIGNER. Les Einsätze
  // du document sont tirés dans leur propre fonction : la zone d'une Sakra ou
  // d'une SA se juge sur les Schichten mêmes qui désignent les destinataires.
  // Deux lectures du plan pour un même document finiraient par diverger.
  const einsaetzeVon = useMemo(() => { const lies = (dok) => {   // MOD-PHASEC 4 (11.11.2026) : la lecture rebâtit le registre de toutes les semaines, et le panneau la demandait quatre fois par rendu — elle est gardée par document (einsaetzeGemerkt)
    if (!dok || !dok.baustelle) return null;
    const g = gruppeAusBaustelleKey(weeks, dok.baustelle);
    if (!g) return [];
    const bund = postfachDerGruppe(weeks, dok.anr ? { ...g, nurAnr: dok.anr } : g);
    const z = dok.zeitraum || null;
    // 16.10.2026 · BUGS-947 S182-4 — le jour d'un instant est celui de BERLIN,
    // jamais celui du fuseau de l'appareil : une tablette réglée sur un
    // fuseau à l'ouest de l'UTC datait les Einsätze de la veille.
    const tagVon = (x) => berlinTag(x);
    const von = tagVon(z && z.von), bis = tagVon(z && z.bis);
    const [wtag, biText] = String(dok.baustelle).split("|");
    const tage = z && Array.isArray(z.tage) ? z.tage.map(Number) : null;
    return bund.einsaetze.filter((e) => {
      if (tage) return e.weekTag === wtag && String(e.block) === String(biText) && tage.includes(e.tag);
      const t = tagVon(e.datum);
      return (!von || t >= von) && (!bis || t <= bis);
    });
  }; return (dok) => einsaetzeGemerkt(weeks, dok, lies); }, [weeks]);
  const empfaengerVon = useMemo(() => (dok) => {
    const eins = einsaetzeVon(dok);
    return eins === null ? null : dokumentEmpfaenger(eins, (data && data.stammdaten) || null);
  }, [einsaetzeVon, data]);
  const dokEmpfaenger = useMemo(() => empfaengerVon(dokument), [empfaengerVon, dokument]);

  const kasten = useMemo(
    () => (ziel && ziel.baustelleKey ? baustelleAusKey(weeks, ziel.baustelleKey) : null),
    [weeks, ziel]);
  const week = kasten ? weeks[kasten.wi] || null : null;

  const frisch = () => qc.invalidateQueries({ queryKey: DOKUMENTE_QK });
  const fondGeste = useRef(false); const zu = async () => { if (await vorDemSchliessen()) phaseCSchliessen(); }; usePanelEscape(!!schirm, zu); // AUDIT 14-H2 : une saisie non enregistrée demande avant de fermer · MOD-PHASEC 3 (11.11.2026, famille ABW-FUHRPARK-02) : le fond ne ferme que si le geste a COMMENCÉ et FINI sur lui

  // 29.09.2026 — LA CONSOLIDATION, BRANCHÉE. La Checkliste n'écrit rien : elle
  // rend son geste « Akte anlegen » à son appelant (en-tête de Checkliste.jsx),
  // et l'intégration C5 ne le lui passait pas. Le bouton n'existait donc
  // jamais à l'écran, et aucun dossier ne pouvait s'ouvrir. Le geste passe ici
  // la porte du registre (`aktenRepository.konsolidieren`), qui tire le numéro
  // au compteur de la maison et invalide la racine « akten » : la Checkliste
  // se relit et montre le numéro. Trois choses se règlent ICI :
  //   · le droit est celui de la porte, le domaine `akte`, ouvert aux
  //     quatorze profils sur décision de Proprietaire (« le bouton doit s'afficher
  //     pour tout le monde », 29.09, roles.js) ; sans lui, le geste n'est pas
  //     offert (la Checkliste ne montre le bouton que si on le lui passe) ;
  //   · la Checkliste appelle le geste sans l'attendre (`geste`) : la réponse
  //     et le refus se disent donc ici, par le toast, jamais en silence ;
  //   · un second clic pendant l'écriture ne part pas.
  // Les Kästen de la grappe — lus ICI, avant les deux gestes qui s'en
  // servent. Ils vivaient plus bas : `akteAnlegen`, qui engendre désormais la
  // Checkliste, les capturait avant leur déclaration, et le compilateur de
  // React cessait alors d'optimiser tout le composant plutôt que de garder
  // une mémoïsation qu'il ne pouvait plus prouver.
  const checklistenKaesten = useMemo(
    () => (gruppe ? gruppenKaesten(weeks, gruppe).map((x) => x.kasten.key).filter(Boolean) : []),
    [weeks, gruppe]);
  const kannAkteAnlegen = darfSchreiben("akte", drole, schreibRechte);
  const akteLaeuft = useRef(false);
  // A3-lib-08 (13.11) — « EIN MENSCH ENTSCHEIDET », ET IL A ENFIN UN GESTE. Le dossier choisi prend la grappe,
  // les autres la rendent ; l'écriture passe par la porte du registre (droit « projekte », trace au Verlauf avec son motif).
  const waehlenLaeuft = useRef(false);   // audit modA 08.12 : comme `akteAnlegen` — deux taps du même tour écrivaient deux fois le registre (et deux traces « Akte gewählt »)
  const akteWaehlen = (g, nr) => {
    if (waehlenLaeuft.current) return;
    waehlenLaeuft.current = true;
    const sag = (text, art) => { if (toast) toast(text, art); };
    aktenRepository.lesen()
      .then((reg) => { const r = akteZuordnen(reg, g, nr); if (!r.ok) throw new Error(r.grund);
        return aktenRepository.setzen(r.register, { drole, schreibRechte, akteur, grund: `Akte ${nr} gewählt (mehrere Akten berührt)` }); })
      .then(() => sag(`${tt("Akte gewählt")}: ${nr}`))
      .catch((e) => sag(tt(e && e.message ? e.message : "Unbekannter Fehler"), "warn"))
      .finally(() => { waehlenLaeuft.current = false; });
  };
  const akteAnlegen = (g) => {
    if (akteLaeuft.current) return;
    akteLaeuft.current = true;
    const sag = (text, art) => { if (toast) toast(text, art); };
    aktenRepository.konsolidieren({ gruppe: g, kunde: kasten ? clean(kasten.kunde) : "" }, { drole, schreibRechte, akteur })
      .then((r) => {
        if (r.mehrdeutig && r.mehrdeutig.length) {
          sag(`${tt("Diese Baustelle berührt mehrere Akten. Es wird nichts zusammengeführt: ein Mensch entscheidet.")} ${r.mehrdeutig.join(" · ")}`, "warn");
        } else if (!r.eintrag) {
          sag(tt("Diese Baustelle hat weder Namen noch A-Nr. noch Projekt-Nr. — eine Akte braucht mindestens eines davon."), "warn");
        } else if (r.neu) {
          sag(`${tt("Akte angelegt")}: ${r.eintrag.nummer}`);
        } else {
          sag(`${tt("Diese Baustelle hat bereits eine Akte")}: ${r.eintrag.nummer}`);
        }
        // 30.09.2026 · P5 (clause 235) — LA CHECKLISTE NAÎT AVEC LE DOSSIER.
        //
        // « chaque baustelle doit erzeugen automatiquement un baustelle
        // checkliste … c'est 1 par baustelle » (Proprietaire). Elle n'attendait
        // pourtant qu'un second clic sur un second bouton : un chantier
        // consolidé repartait SANS sa Checkliste, et rien ne le disait.
        // Elle naît donc ici, avec l'AKTE, par la porte idempotente : une
        // AKTE déjà dotée ne reçoit pas une seconde Checkliste, un plan
        // inchangé n'écrit rien, un plan qui a bougé relie une version.
        //
        // C'EST UN EFFET, PAS UN SILENCE. Le dépôt demande le domaine
        // « dateien », que l'AKTE ne demande pas : un profil qui ouvre un
        // dossier sans écrire les documents ne fait pas naître la pièce, et
        // on le lui DIT — c'est la différence entre « rien à faire » et
        // « je n'ai pas le droit », que la maison refuse de confondre.
        if (r.eintrag && !kannSchreiben) { sag(tt("Die Checkliste legt ein Profil mit dem Recht „Dateien & Postfach“ im Baustellen-Postfach ab."), "warn"); return null; } if (r.eintrag) return checklisteMitAkte(g, r.eintrag.nummer, sag);   // REV-PHASEC 1 (= parcours 089-1) : sans « dateien », le refus nomme le droit — pas un « dieses Dokument » invisible
        return null;
      })
      .catch((e) => sag(tt(schreibFehlerText(e)), "err"))
      .finally(() => { akteLaeuft.current = false; });
  };

  /** La Checkliste du chantier, engendrée pour l'A-Nummer choisie (clause
   *  235). Pure lecture du plan, puis UNE porte.
   *
   *  C'EST UNE NAISSANCE, PAS UN RECALCUL. Si ce chantier a déjà sa chaîne,
   *  ce geste ne la touche pas : relier une version neuve sans que personne
   *  l'ait demandé serait l'écriture muette que la maison refuse, et le
   *  recalcul a son bouton, qui dit ce qu'il a fait. La chaîne est relue
   *  FRAÎCHE à la porte — celle du rendu date d'avant la consolidation.
   *
   *  Sans A-Nummer choisie il n'y a rien à engendrer : la clause veut une
   *  Checkliste par A-Nummer, et en deviner une serait fabriquer un fait. */
  const checklisteMitAkte = async (g, nummer, sag) => {
    if (await (await import("../../lib/dokument/planFolger.js")).planFolgerAufKommando()) return;   // P3 P74 (T41, reprise de m2/hotfix-ln-zeitraum-1111) : interrupteur ln:auf_kommando EIN — la Checkliste naît du bouton, pas de l'Akte ; AUS = écran d'hier. Ligne posée par C-LN-a, accord écrit de C-QM (…093426Z-rufy).
    if (!g || !gewaehlteAnr) return;
    const nr = clean(gewaehlteAnr).toLowerCase();
    const kaesten = new Set(checklistenKaesten);
    const alle = await dokumenteListeAbfrage().queryFn();   // DOKUMENTE-TETES : les têtes (vorlage, akte, baustelle, anr, zeitraum)
    if (!Array.isArray(alle)) { if (typeof sag === "function") sag(tt("Die Dokumente konnten nicht gelesen werden — die Checkliste wurde nicht angelegt."), "warn"); return; }   // FAUTE-A2-partiels-32 (13.11) : « c'est un effet, pas un silence » (l.306)
    const schon = alle.some((d) => d && d.vorlage === CHECKLISTE_VORLAGE
      && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle))
      && clean(d.anr).toLowerCase() === nr && zeitraumKetteGleich(d.zeitraum, checklistenGruppe && checklistenGruppe.zeitraum));
    if (schon) return;
    const bund = postfachDerGruppe(weeks, { ...g, nurAnr: gewaehlteAnr, zeitraum: (checklistenGruppe && checklistenGruppe.zeitraum) || null });
    const entwurf = bund ? checklisteEntwurf(bund, { akte: nummer || null, verbrauchIndex: matQuelle ? verbrauchIndexFuer(bund, weeks, matQuelle) : null }) : null;
    if (!entwurf) { if (typeof sag === "function") sag(tt("Für diese A-Nummer liegt kein Plan vor — keine Checkliste angelegt."), "warn"); return; }   // FAUTE-A2-partiels-32 : le second retour muet se dit aussi
    const r = await dokumentAblage.nachfuehren({
      ...entwurf, akte: entwurf.akte || nummer || null,
      baustellen: checklistenKaesten, von: akteur,
      grund: "Mit der Akte automatisch erzeugt — eine Checkliste je Baustelle",
    });
    if (r && r.refus) sag(tt(r.refus.text), "warn");
    else if (r && r.art === "angelegt") sag(tt("Checkliste im Baustellen-Postfach abgelegt."));
  };

  // 29.09.2026 — LE SECOND GESTE DE LA CHECKLISTE, BRANCHÉ (« fais le
  // câblage », Proprietaire). « Entwurf in das Baustellen-Postfach legen » /
  // « Neue Version aus dem aktuellen Plan erzeugen » n'avait, lui non plus,
  // aucun fil. Il passe `dokumentAblage.nachfuehren`, qui tient UNE
  // Checkliste par dossier (Wortlaut 235) : la chaîne est ouverte si elle
  // n'existe pas, une version neuve se relie si le plan a changé, et rien
  // n'est écrit si rien n'a changé. Le droit est celui de la porte des
  // documents, `dateien`.
  //
  // LA CHAÎNE DE CETTE CHECKLISTE, ET ELLE SEULE. L'intégration C5 passait à
  // la Checkliste TOUS les documents de la maison : elle listait comme ses
  // versions les pièces des autres chantiers, et son bouton disait « nouvelle
  // version » dès qu'un document existait n'importe où. Elle reçoit ici les
  // seules pièces de son modèle, rattachées à son numéro d'AKTE ou à l'un des
  // Kästen de sa grappe. `null` tant que rien n'est lu (n°450).
  const kannEntwurfLegen = kannSchreiben;
  const checklistenKette = useMemo(() => {
    if (!gruppe || !gewaehlteAnr || alleDok === null) return null;
    const a = aktenRegister ? checklisteAbgleich(aktenRegister, gruppe, projekte).akte : null;
    const nummer = a ? a.nummer : "";
    const kaesten = new Set(checklistenKaesten);
    // …et de CETTE A-Nummer : deux A-Nummern d'une même AKTE font deux chaînes.
    const nr = clean(gewaehlteAnr).toLowerCase();
    return alleDok
      .filter((d) => d && d.vorlage === CHECKLISTE_VORLAGE && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle))
        && clean(d.anr).toLowerCase() === nr && zeitraumKetteGleich(d.zeitraum, checklistenGruppe && checklistenGruppe.zeitraum))
      .sort((x, y) => (x.version || 1) - (y.version || 1));
  }, [gruppe, gewaehlteAnr, alleDok, aktenRegister, projekte, checklistenKaesten, checklistenGruppe]); const checklistenKetten = useMemo(() => (gruppe && gewaehlteAnr && alleDok !== null ? checklistenZeitraeume(alleDok, { nummer: (aktenRegister && checklisteAbgleich(aktenRegister, gruppe, projekte).akte || {}).nummer || "", kaesten: checklistenKaesten, anr: gewaehlteAnr }) : null), [gruppe, gewaehlteAnr, alleDok, aktenRegister, projekte, checklistenKaesten]); // R35 : toutes les Checklisten (une par Zeitraum) de cette A-Nummer ; la chaîne retenue après un rechargement se lit dans checklistenGruppe (décision 2 du 28.10.2026)
  const entwurfLaeuft = useRef(false);
  const entwurfLegen = (entwurf, akte) => {
    if (entwurfLaeuft.current || !entwurf) return;
    entwurfLaeuft.current = true;
    const sag = (text, art) => { if (toast) toast(text, art); };
    dokumentAblage.nachfuehren({
      ...entwurf, akte: entwurf.akte || (akte && akte.nummer) || null,
      baustellen: checklistenKaesten, von: akteur, grund: "Aus dem aktuellen Plan neu erzeugt",
    })
      .then((r) => {
        if (r && r.refus) sag(tt(r.refus.text), "err");
        else if (r.art === "unveraendert") sag(tt("Keine Änderung seit der letzten Version — nichts neu erzeugt."));
        else if (r.art === "neue_version") sag(`${tt("Neue Version der Checkliste angelegt")}: ${tt("Version")} ${r.dokument.version}`);
        else sag(tt("Checkliste im Baustellen-Postfach abgelegt."));
      })
      .catch((e) => sag(tt(schreibFehlerText(e)), "err"))
      .finally(() => { entwurfLaeuft.current = false; });
  };

  // ------------------------------------------------------------
  //  08.10.2026 · Wortlaut 452 : « c est le dernier etat de modification qui
  //  est reel et tout doit se recalculer ». Tant que l'écran de la Checkliste
  //  est ouvert, la préparation se recalcule sur le plan (même calcul que
  //  l'écran, `checklisteEntwurf`) ; le dernier état daté est tranché par la
  //  fonction commune des trois documents (`dokumentLetzterStand`, lot 410,
  //  par `nachfuehrEntscheid`) sur les dates des Schichten de la grappe ;
  //  quand le plan est plus récent, la porte `nachfuehren` relie une version
  //  neuve, au nom de celui qui a fait le dernier changement, et le trace au
  //  Verlauf. Une version signée reste telle quelle avec son numéro : la porte
  //  relie la suivante après elle. Seule une chaîne qui existe déjà suit le
  //  plan ; la naissance reste le geste de la personne (ou de l'Akte).
  //  Un même contenu ne déclenche qu'une fois (`checklisteNachgefuehrt`).
  // ------------------------------------------------------------
  const checklisteLive = useMemo(() => {
    if (schirm !== PHASEC_SCHIRME.CHECKLISTE || !checklistenGruppe) return null;
    const a = aktenRegister ? checklisteAbgleich(aktenRegister, checklistenGruppe, projekte).akte : null;
    const bund = postfachDerGruppe(weeks, checklistenGruppe);
    return bund ? checklisteEntwurf(bund, { akte: a ? a.nummer : null, verbrauchIndex: matQuelle ? verbrauchIndexFuer(bund, weeks, matQuelle) : null }) : null;
  }, [schirm, checklistenGruppe, weeks, aktenRegister, projekte, matQuelle]);
  const checklisteNachgefuehrt = useRef(""); const automatik = useAutomatikDarf();   // 23.12 · C4-ABNAHME-3 : réglages pas lus = rien ne s'écrit seul (lib/automatikTor.js)
  useEffect(() => {
    if (nachfuehrenAufKommandoAn()) return; if (!checklisteNachfuehrBereit({ darf: kannEntwurfLegen, live: checklisteLive, kette: checklistenKette, matQuelle, aktenRegister })) return; if (!automatik) return; // R34 + R35 : sans Verbrauch NI registre des Akten lus, pas de suivi (sinon une version sans IST, ou sans Akte puis avec)
    const letzte = checklistenKette[checklistenKette.length - 1];
    const u = nachfuehrEntscheid({ letzte, entwurf: checklisteLive, planStaende: planStaendeDerGruppe(weeks, checklistenGruppe) });
    if (u.art !== NACHFUEHRUNG.NACHZIEHEN) return;
    const zeichen = letzte.id + "|" + vorbereitungInhalt(u.inhalt);
    if (checklisteNachgefuehrt.current === zeichen) return;
    checklisteNachgefuehrt.current = zeichen;
    dokumentAblage.nachfuehren({
      ...checklisteLive, ...u.inhalt, akte: checklisteLive.akte || letzte.akte || null,
      baustellen: checklistenKaesten, von: u.von || akteur,
      grund: u.ohneDatum ? NACHFUEHRUNG_GRUND_OHNE_DATUM : NACHFUEHRUNG_GRUND,
    }).then((r) => {   // MOD-PHASEC 2 (11.11.2026, = BUGS-947 S184-6) : rien d'écrit ⇒ la marque est rendue, et SEULEMENT la sienne (un appel plus récent garde la sienne) — le rendu suivant réessaie
      if (r && r.art === "neue_version" && toast) {
        toast(`${tt("Checkliste dem Wochenplan nachgeführt")}: ${tt("Version")} ${r.dokument.version}`);
      } else if (r && r.refus && checklisteNachgefuehrt.current === zeichen) checklisteNachgefuehrt.current = "";
    }).catch(() => { if (checklisteNachgefuehrt.current === zeichen) checklisteNachgefuehrt.current = ""; /* le bouton « Neue Version » reste là, et dira le motif */ });
    // `toast` et `akteur` ne déclenchent pas un recalcul : seul le plan le fait.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checklisteLive, checklistenKette, kannEntwurfLegen, checklistenKaesten, matQuelle, aktenRegister, automatik]);

  // ------------------------------------------------------------
  //  30.09.2026 · P5 (Wortlaut 236) — LA BAUSTELLENKONTROLLE DU CHANTIER.
  //  Cet hôte EST la preuve de cette règle : la Kontrolle naît sur pression
  //  d'un bouton, une par chantier, datée de son Einsatzzeitraum, et un
  //  second appui ne fait jamais une seconde Kontrolle vivante.
  //
  //  UNE par chantier, datée de son Einsatzzeitraum. Les trois pièces que
  //  l'écran attendait et que personne ne lui passait : le numéro d'AKTE, le
  //  document déjà préparé pour CE chantier, et sa chaîne de versions.
  //
  //  `null` TANT QUE RIEN N'EST LU. `alleDok === null` veut dire « la
  //  Dokumentenablage n'a pas encore répondu » — pas « il n'y a rien ». Rendre
  //  `[]` ici ferait dire à l'écran qu'aucune Kontrolle n'existe pour ce
  //  chantier, ce qui est un fait qu'il n'a pas mesuré (n°450).
  // ------------------------------------------------------------
  // Les Kästen de la grappe sont DÉJÀ calculés pour la Checkliste, et c'est
  // la même grappe : en refaire un second calcul serait une seconde règle,
  // qui finirait par diverger de la première.
  const kontrollKaesten = checklistenKaesten;
  // ------------------------------------------------------------
  //  A14 · 22.10.2026 — ABZEICHNEN EINES PUNKTES DER CHECKLISTE.
  //  Note 29 du Wortlaut, amendée sur la parole de Proprietaire : « oui, la
  //  personne qui a contrôlé peut cocher elle-même dans l'app avec son nom et
  //  l'heure ». Le geste vit ICI, avec ses frères `akteAnlegen` et
  //  `entwurfLegen`, chacun sous SON droit — l'écran n'écrit pas, il rend.
  //  Le droit est celui de la porte : le domaine `projekte`.
  //
  //  27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, point 2) : le paragraphe
  //  ci-dessous est DEPASSE. Le domaine est devenu `checkliste_abzeichnen`
  //  (QM inclus) et le QM perd `akte` : sans `|| kannPunktPruefen` dans le
  //  `darfSchreiben` passe a la Checkliste, ses cases redevenaient des images.
  //  Les autres gestes restent gardes par LEUR callback, passe sous leur droit.
  //  IL N'ENTRE PAS DANS `darfSchreiben` de l'écran, et c'est MESURÉ, pas
  //  supposé : aucun des quatorze profils n'a `projekte` sans avoir aussi
  //  `dateien` ou `akte` — ni d'usine, ni avec une surcharge qui retire les
  //  deux. Un `|| kannPunktPruefen` de plus là-haut serait donc du code mort,
  //  et il aurait fait rougir la clause ⑧ du banc f1-der-knopf pour rien.
  const kannPunktPruefen = darfSchreiben("checkliste_abzeichnen", drole, schreibRechte);   // 27.10.2026 A14 : projekte + QM (Note 29), le domaine de la porte
  //  L'ÉTAT DES CONTRÔLES vit sur l'entrée de l'AKTE, rangé sous la CLÉ
  //  STABLE : l'écran la retrouve par `z.schluessel`, la porte écrit dessus.
  //  Rien n'est deviné ici — sans dossier, il n'y a pas de contrôle à montrer.
  const checklistenPruefungen = useMemo(() => {
    const a = aktenRegister && checklistenGruppe
      ? (checklisteAbgleich(aktenRegister, checklistenGruppe, projekte).akte || null) : null;
    // 27.10.2026 — les coches de CETTE A-Nummer seulement (pruefungenDerAnr).
    return a && a.pruefungen && typeof a.pruefungen === "object"
      ? pruefungenDerAnr(a.pruefungen, pruefAnr(gewaehlteAnr, checklistenGruppe.zeitraum), { einzigeAnr: !!anrAuswahl && anrAuswahl.anrs.length === 1 && !gewaehlterZeitraum(checklistenGruppe.zeitraum) }) : null;
  }, [aktenRegister, checklistenGruppe, projekte, gewaehlteAnr, anrAuswahl]);
  const [punktKette] = useState(punktFolge);   // R35 C2 : une file (créée une fois, sans ref lue au rendu), plus un verrou qui avale
  //  Le geste est SYNCHRONE et avale sa promesse lui-même, comme ses frères :
  //  le `geste()` de l'écran est synchrone, un rejet d'`async` lui échapperait
  //  et le refus de la porte n'arriverait jamais à celui qui a cliqué.
  const punktPruefen = (schluessel, geprueft) => {
    // R35 C2 : aucun clic n'est avalé — chaque coche attend son tour (punktFolge).
    const a = aktenRegister && checklistenGruppe
      ? (checklisteAbgleich(aktenRegister, checklistenGruppe, projekte).akte || null) : null;
    const sag = (text, art) => { if (toast) toast(text, art); };
    if (!a || !a.nummer) {
      sag(tt(aktenRegister ? OK_OHNE_AKTE : aktenTot ? AKTEN_LESEFEHLER : AKTEN_LAEDT), "warn");
      return;
    }
    // L'Akte et la clé sont celles DU CLIC (fermeture de ce rendu) : une coche en file les garde.
    punktKette.anstellen(() => aktenRepository.punktGeprueft(a.nummer, pruefSchluessel(pruefAnr(gewaehlteAnr, checklistenGruppe.zeitraum), schluessel), geprueft, { drole, schreibRechte, akteur }))
      .then(() => { sag(geprueft ? tt("Punkt abgezeichnet") : tt("Prüfung zurückgenommen")); })
      .catch((e) => sag(tt(schreibFehlerText(e)), "err"));
    //  Chaque geste rend SON refus : l'échec d'une coche n'arrête pas les suivantes.
  };

  const kontrollAkte = useMemo(
    () => (gruppe && aktenRegister ? (checklisteAbgleich(aktenRegister, gruppe, projekte).akte || null) : null),
    [gruppe, aktenRegister, projekte]);
  const kontrollKette = useMemo(() => {
    if (alleDok === null) return null;
    const nummer = kontrollAkte ? kontrollAkte.nummer : "";
    const kaesten = new Set(kontrollKaesten.length ? kontrollKaesten : [ziel && ziel.baustelleKey].filter(Boolean));
    return alleDok
      .filter((d) => d && d.vorlage === KONTROLLE_VORLAGE_ID
        && ((nummer && d.akte === nummer) || kaesten.has(d.baustelle)))
      .sort((a, b) => (a.version || 1) - (b.version || 1));
  }, [alleDok, kontrollAkte, kontrollKaesten, ziel]);
  // La Kontrolle VIVANTE du chantier : la dernière de sa chaîne. Une chaîne
  // vide rend `null`, et l'écran montre alors son seul bouton.
  const kontrollDokument = useMemo(
    () => (kontrollKette && kontrollKette.length ? kontrollKette[kontrollKette.length - 1] : null),
    [kontrollKette]);
  // L'EINSATZZEITRAUM DU CHANTIER, par la porte de L1 (`lnwPerioden`) : du
  // premier au dernier jour de la grappe. `null` quand aucune borne ne se lit.
  const kontrollZeitraum = useMemo(() => {
    if (!gruppe) return null;
    // 16.10.2026 · BUGS-947 S183-4 — CHAQUE KONTROLLE NAISSAIT SANS SA
    // PÉRIODE. `einsaetze[].datum` est TOUJOURS une Date (`dayDate`), et
    // `clean(Date)` en rend « Mon Sep 07 2026 ... » : le filtre AAAA-MM-JJ ne
    // retenait donc jamais rien, `kontrollZeitraum` valait toujours `null`, et
    // la Kontrolle se préparait sans son Einsatzzeitraum — sans un mot.
    const tage = postfachDerGruppe(weeks, gruppe).einsaetze
      .map((e) => berlinTag(e.datum)).filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s)).sort();
    if (!tage.length) return null;
    const p = lnwPerioden({ von: tage[0], bis: tage[tage.length - 1] })[0] || null;
    return p ? { von: p.von, bis: p.bis, label: p.label, monate: p.monate } : null;
  }, [weeks, gruppe]);
  const kontrollLaeuft = useRef(false);
  const kontrolleVorbereitenGeste = async (entwurf, o = {}) => {
    if (kontrollLaeuft.current || !entwurf) return null;
    kontrollLaeuft.current = true;
    try {
      // La période du CHANTIER remplace celle de la portée choisie à l'écran
      // (clause 236 : « sa date est la période d'intervention du chantier »).
      // Les jours restent, parce que c'est eux que l'écran a mesurés ; seules
      // les bornes deviennent celles de la grappe entière.
      // QCM D8 (30.10.2026) : « par visite » — die Kette schlüsselt der BESUCH (Tage des Entwurfs) ;
      // der Einsatzzeitraum der Baustelle reist daneben mit (lib/kontrolle.js#kontrolleBesuchZeitraum).
      // P84 (T41) : nur unter read_from["qm:kontrolle_je_besuch"] = "an" ; AUS (Standard) = wie bisher, eine Kette je Baustelle.
      const jeBesuch = (() => { try { return schalterAn(KONTROLLE_JE_BESUCH_SCHALTER); } catch { return false; } })(); const zeitraum = jeBesuch ? kontrolleBesuchZeitraum(entwurf.zeitraum || null, kontrollZeitraum) : (kontrollZeitraum ? { ...(entwurf.zeitraum || {}), von: kontrollZeitraum.von, bis: kontrollZeitraum.bis, monate: kontrollZeitraum.monate, art: "einsatzzeitraum" } : (entwurf.zeitraum || null));
      const r = await dokumentAblage.nachfuehren({
        ...entwurf, zeitraum,
        akte: entwurf.akte || (kontrollAkte && kontrollAkte.nummer) || null,
        baustellen: kontrollKaesten, von: (o && o.von) || akteur,
        // Wortlaut 452 : la version reliée d'elle-même dit d'où elle vient.
        grund: (o && o.grund) || "Baustellenkontrolle aus dem aktuellen Plan erzeugt",
      });
      frisch();
      if (r && r.refus) return r;
      if (toast) {
        if (r.art === "unveraendert") toast(tt("Keine Änderung seit der letzten Version — nichts neu erzeugt."));
        else if (r.art === "neue_version") toast(`${tt("Neue Version des Kontrollbogens angelegt")}: ${tt("Version")} ${r.dokument.version}`);
      }
      return r;
    } catch (e) {
      return { refus: { text: schreibFehlerText(e) } };
    } finally { kontrollLaeuft.current = false; }
  };

  // ------------------------------------------------------------
  //  29.09.2026 · Wortlaut 248 — LES GESTES DE LA SORTIE.
  //  Télécharger, imprimer et partager N'ÉCRIVENT RIEN : la pièce se rend dans
  //  l'appareil, à la volée, pour tous les profils qui voient le document.
  //  L'envoi dans l'app est UN acte, sous SON domaine (Wortlaut 251 :
  //  « oui pour tous les profils ») : `dokumentAblage.versenden` range la
  //  pièce, sonne chez chaque destinataire et marque « gesendet » avec les
  //  noms. Un profil sans « dateien » envoie ; il ne range ni ne versionne.
  // ------------------------------------------------------------
  // Le droit d'envoyer se lit dans la matrice, sous son domaine à lui
  // (Wortlaut 251, 252) : il couvre l'envoi dans l'app et le constat d'un
  // partage mené à son terme.
  const kannSenden = darfSchreiben("dokument-senden", drole, schreibRechte);
  // 01.10.2026 . décision 21-57 n°26 — l archivage a son propre droit, étroit :
  // la matrice ne nomme que la Geschäftsführung et l Administrator. L écran ne
  // montre le geste que si la personne l a, et la porte le rejuge derrière.
  const kannArchivieren = darfSchreiben("dokument_archivieren", drole, schreibRechte);
  const dokVon = (id) => (alleDok || []).find((x) => x && x.id === id) || null;
  // 30.09.2026 · P5 (clause 248) — LE GABARIT VIENT DU DOCUMENT, PAS DE LA
  // BRANCHE. Ces quatre gestes lisaient `dokGabarit`, c'est-à-dire le gabarit
  // du document de la branche DOKUMENT : appelés depuis la Kontrolle ou le
  // LNW, ils auraient imprimé le modèle d'un AUTRE document, ou refusé en
  // disant « dieses Dokument gibt es nicht » alors qu'il existe. Le gabarit
  // se relit donc par le modèle du document qu'on lui passe — pour la branche
  // DOKUMENT c'est exactement `dokGabarit`, rien ne change pour elle.
  const gabaritVon = (dok) => (dok ? gabaritFuerDokument(dok, { variante: lnwVarianteFuerDokument(dok, bueroProjekte) }) : null); const pruefungenFuer = (dok) => { if (!dok || dok.vorlage !== CHECKLISTE_VORLAGE || !aktenRegister) return null; const g = checklistenGruppe || (dok.baustelle ? gruppeAusBaustelleKey(weeks, dok.baustelle) : null); const a = (dok.akte && aktenRegister.eintraege.find((e) => e && e.nummer === dok.akte)) || (g ? checklisteAbgleich(aktenRegister, g, projekte).akte : null) || null; const wahl = anrAuswahl || (g ? checklisteAnrWahl(weeks, g, { baustelleKey: dok.baustelle }) : null); return a && a.pruefungen && typeof a.pruefungen === "object" ? pruefungenDerAnr(a.pruefungen, pruefAnr(dok.anr || gewaehlteAnr, dok.zeitraum), { einzigeAnr: !!wahl && wahl.anrs.length === 1 && !gewaehlterZeitraum(dok.zeitraum) }) : null; }; // R34 : Note 29 — les coches de SA Checkliste vont sur le PDF · MOD-PHASEC 1 (11.11.2026) : le dossier et la grappe se lisent du DOCUMENT (son numéro d'Akte, son Kasten) — le panneau DOKUMENT, seul à tirer ce PDF, n'a pas de grappe d'écran
  const pdfErzeugen = async (dok, gab = null) => {
    const g = gab || gabaritVon(dok);
    const plan = await messeDokumentPdf(g, dok);
    const { datei, gekuerzt, original } = await dokumentPdfDatei(g, dok, { plan, pruefungen: pruefungenFuer(dok) });
    return { plan: gedruckterPlan(plan, { original, gekuerzt }), datei, gekuerzt }; // R34 : `gekuerzt` — le texte entier de ce que le formulaire a coupé
  };
  const herunterladenGeste = async (id) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const { plan, datei } = await pdfErzeugen(dok, gab);
    await pdfHerunterladen(datei);
    return { plan };
  };
  // ============================================================
  //  30.09.2026 · WORTLAUT 258 — LE PDF SE VOIT AVANT DE DESCENDRE.
  //
  //  « ca doi etre pouvoir visible avant de tellecharger » « en pdf ». Le
  //  panneau montrait un aperçu HTML ; Proprietaire demande LE fichier, celui qui
  //  part. Le geste fabrique donc exactement la même pièce que
  //  `herunterladenGeste` — MÊME `pdfErzeugen`, même gabarit, même plan — et
  //  la rend à l'appareil sans rien écrire (`pdfAnsehen`, geraet.js).
  //
  //  ET C'EST LA PIÈCE VUE QUI DESCEND. `pdfAnsehen` rend `herunterladen()` :
  //  le panneau ne refabrique pas la pièce après l'avoir montrée. jsPDF DATE
  //  chaque tirage — deux fabrications donnent deux fichiers différents, et
  //  « le PDF vu = le PDF téléchargé, octet pour octet » deviendrait faux.
  // ============================================================
  const ansehenGeste = async (id) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const { plan, datei, gekuerzt } = await pdfErzeugen(dok, gab);
    return { ...(await pdfAnsehen(datei)), plan, gekuerzt };
  };
  const druckenGeste = async (id) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    await dokumentPdfDrucken(gab, dok, { pruefungen: pruefungenFuer(dok) });
    return null;
  };
  const teilenGeste = async (id, { tel = "" } = {}) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const sperre = versandSperre(dok);
    if (sperre) return { refus: sperre };
    const { datei } = await pdfErzeugen(dok, gab);
    const r = await pdfTeilen(datei, { titel: dokumentBetreff(dok, gab), text: teilenText(dok, gab, { mitDatei: true }) });
    if (r.art === "nicht_moeglich") {
      // Le partage simple, sans fenêtre de partage : la pièce descend, et
      // WhatsApp s'ouvre avec un message qui dit qu'elle suit à part.
      await pdfHerunterladen(datei);
      linkOeffnen(whatsappLink(teilenText(dok, gab, { mitDatei: false }), tel));
      return { art: "wa_link" };
    }
    // Wortlaut 252 (« oui ouvre l'envoi à tout le monde ») : le partage mené
    // à son terme se consigne pour TOUT profil qui a le droit d'envoyer, par
    // la porte de l'envoi — il ne l'était que pour qui écrit « dateien ».
    if (r.art === "geteilt" && kannSenden) {
      await dokumentAblage.geteilt(id, { von: akteur });
      frisch();
    }
    return r;
  };
  const appSendenGeste = async (id, empfaenger) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const sperre = versandSperre(dok);
    if (sperre) return { refus: sperre };
    // 30.09.2026 · P5 — L'ENVOI PASSE PAR LA PORTE, PAS PAR TROIS GESTES
    // RECOLLÉS. Le panneau rangeait lui-même la pièce, sonnait lui-même, puis
    // marquait lui-même « gesendet » : trois écritures qu'aucune garde ne
    // tenait ensemble, et dont la deuxième pouvait manquer sans que la
    // première se reprenne. `dokumentAblage.versenden` (Wortlaut 251) est LA
    // porte : elle porte sa garde de droit, sa trace et sa cloche. Le gabarit
    // reste celui DU document envoyé, pour que la Kontrolle et le LNW
    // envoient le leur et non celui de la branche DOKUMENT.
    const r = await dokumentAblage.versenden(id, gab, { empfaenger, von: akteur, pruefungen: pruefungenFuer(dok) });   // REV-PHASEC 3 (L4) : les coches de SA Checkliste sur la pièce envoyée — option facultative de la porte (a/corr-lib-sous-dossiers-1111) ; l'ancienne porte l'ignore
    frisch();
    return r;
  };
  // 30.09.2026 · Wortlaut 263 ② — LA CORRECTION À LA MAIN, PAR LA PORTE.
  // L'écran compose un LOT et ne l'écrit pas : c'est
  // `dokumentAblage.korrigieren` qui juge le droit (domaine « dateien »), la
  // règle du modèle et l'état, puis écrit une fois et trace au Verlauf.
  const korrigierenGeste = async (id, aenderungen) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const r = await dokumentAblage.korrigieren(id, gab, { aenderungen, von: akteur });
    frisch();
    return r;
  };
  // 30.09.2026 · Wortlaut 263 ⑥ — LE LN SIGNÉ REVIENT AU MANAGER, À LA
  // DEMANDE DU RECEVEUR.
  //
  // POURQUOI CE GESTE VIT AUSSI ICI, ET PAS SEULEMENT CHEZ LE MITARBEITER.
  // Quatre profils tiennent la vue « ln » (master, chefin, teamleiter, lnb) ;
  // les dix autres ouvrent pourtant les documents par le Datencenter.
  // L'Einsatzleiter, la Verwaltung, le Projektmanager REÇOIVENT donc des
  // Leistungsnachweise sans être le Leistungsnachweis-Manager : « au Sakra ou
  // à qui de droit » les nomme aussi. Le geste leur revient donc, ici, au
  // même titre qu'à la Sakra dans sa Mappe.
  //
  // La porte n'a pas de domaine de la matrice (le receveur n'en porte aucun
  // de la Disposition) : c'est le FAIT qui fait le droit, et elle le
  // vérifie — sans une signature sur ce document, elle refuse en le disant.
  const zurueckAnManagerGeste = async (id) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const r = await dokumentAblage.anManagerZurueck(id, gab, { von: akteur });
    frisch();
    return r;
  };
  // 01.10.2026 · concept LN digital §3.3 et §3.2 — les deux gestes du palier 2.
  // Le nom porte "lnw" : la QM-Freigabe de la Kontrolle vit plus bas dans ce
  // meme fichier sous `freigebenGeste`, et ce n'est pas la meme liberation.
  const lnwFreigebenGeste = async (id, o = {}) => {
    const dok = dokVon(id);
    const r = await dokumentAblage.freigeben(id, {
      von: akteur, gabarit: gabaritVon(dok) || null,
      einsaetze: (dok && einsaetzeVon(dok)) || null, empfaenger: dokEmpfaenger || null,
      profile: null, bueroProjekt: bueroProjektFuerDokument(dok, bueroProjekte), ...o,
    });
    frisch(); await zurUnterschriftMelden(r, { empfaenger: dokEmpfaenger || null });   // AUD E6 ③ (05.11.2026) : la libération sonne chez les destinataires de la Fassung
    return r;
  };
  const lnwKorrekturAnfordernGeste = async (id, o = {}) => {
    const r = await dokumentAblage.korrekturAnfordern(id, { von: akteur, gabarit: gabaritVon(dokVon(id)) || null, ...o }); lnDokumentAbrechenbar(r);   // P4 (23.12) : plus d'acceptation, plus d'« abrechenbar »
    frisch();
    return r;
  };
  const exportGeste = async (id) => {
    const dok = dokVon(id);
    const gab = gabaritVon(dok);
    if (!dok || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
    const r = await dokumentAblage.exportieren(id, gab, { von: akteur, pruefungen: pruefungenFuer(dok) });   // REV-PHASEC 3 (L4) : la pièce exportée = la pièce vue
    frisch();
    return r;
  };

  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 260 — ON SIGNE DANS L'APP, DEPUIS CET HÔTE AUSSI.
  //  DokumentAnsicht porte le pad de chaque zone depuis aa6ac6a4, mais aucun
  //  hôte ne lui passait ses deux fils : sur la Checkliste, le LNW et la
  //  Kontrolle, aucune zone ne se signait, nulle part. Les voici, pour la
  //  branche DOKUMENT (le LNW rouvert par LnwTab y arrive) et pour la
  //  Kontrolle.
  //
  //  QUI SIGNE : la personne de la session, telle que le Verlauf la nomme pour
  //  tous ses gestes (App.jsx la déclare au login et à chaque changement de
  //  profil), avec le profil de CETTE session. `akteurPerson` écarte un rôle :
  //  un libellé de rôle ne signe pas, et la porte refuse alors en le disant
  //  (« ohne_person »). Le droit suit la ZONE (`darfZoneUnterschreiben`) : il
  //  se juge avant le clic, pour que la zone dise pourquoi elle refuse, puis
  //  la porte le rejuge au moment du geste. Aucun domaine de la matrice.
  //
  //  SUR QUELLES SCHICHTEN : celles de l'envoi (`einsaetzeVon`). La Sakra qui
  //  reçoit la feuille est celle sur l'appareil de qui le client signe.
  // ------------------------------------------------------------
  //  SON NOM COMPLET. L'acteur de session de la Dispo est un PRÉNOM (App.jsx,
  //  « Guten Morgen ») : une signature « Egon · 30.09.2026 » ne nommerait
  //  personne. App.jsx passe donc `unterzeichner` (le nom du profil Dispo,
  //  sinon l'e-mail, et le Mitarbeiter rattaché au compte) ; la personne de la
  //  session reste le repli quand l'hôte ne le passe pas.
  const unterzeichner = unterzeichnerVonOben && clean(unterzeichnerVonOben.name)
    ? { name: clean(unterzeichnerVonOben.name), maId: unterzeichnerVonOben.maId || null, drole: clean(unterzeichnerVonOben.drole) || drole }
    : { name: akteurPerson(verlaufAkteur()) || "", maId: null, drole };
  const unterschriftFuer = (dok) => {
    const einsaetze = (dok && einsaetzeVon(dok)) || [];
    // 08.10.2026 · Wortlaut 452 : une version que le Wochenplan a dépassée ne
    // se signe pas ; le refus dit quand le plan a changé (fassungStand.js).
    const ueberholt = dok ? fassungUeberholt(dok, weeks, data ? data.stammdaten : undefined) : null;
    return {
      unterschriftPruefen: (zone, o) => ueberholt || darfZoneUnterschreiben(zone, unterzeichner, dok, einsaetze, o),
      onUnterschreiben: async (id, { zone, bild, kundenName = "" } = {}) => {
        const d = dokVon(id);
        const gab = gabaritVon(d);
        if (!d || !gab) return { refus: { text: "Dieses Dokument gibt es nicht" } };
        const veraltet = fassungUeberholt(d, weeks, data ? data.stammdaten : undefined);
        if (veraltet) return { refus: veraltet };
        const { ereignisId, zeit } = eigeneGesteKennung(PHASEC_GESTEN, { dokId: id, zone, bild });   // AUD-D08-420 (04.11.2026) : la preuve du geste, comme MaDokument (Audit 13-M3)
        const r = await dokumentAblage.unterschreiben(id, gab, {
          zone, bild, person: unterzeichner, kundenName, einsaetze: einsaetzeVon(d) || [], ereignisId, zeit,
        });
        frisch();
        return r;
      },
    };
  };

  // ------------------------------------------------------------
  //  30.09.2026 · Wortlaut 270 ④ — LIBÉRER LE MODÈLE, ET RETIRER LA
  //  LIBÉRATION. Le droit se lit dans la matrice, sous son domaine
  //  (« qm_freigabe » : Teamleiter, Geschäftsführung, Administrator), et la
  //  porte le juge encore derrière l'écran. La main qui libère est nommée en
  //  entier, comme celle qui signe : un prénom seul ne nomme personne.
  // ------------------------------------------------------------
  const kannFreigeben = darfSchreiben("qm_freigabe", drole, schreibRechte);
  const freigabeLaeuftRef = useRef(null);   // n°241 : la libération en cours (ui:qm_freigabe_sperre, AUS)
  const freigabeGeste = async (tat) => {
    try {
      const r = await gesperrteGeste(freigabeLaeuftRef, tat);
      qc.invalidateQueries({ queryKey: QM_FREIGABEN_QK });
      return r;
    } catch (e) {
      return { refus: { text: schreibFehlerText(e) } };
    }
  };
  const freigebenGeste = () => freigabeGeste(() => qmFreigabeRepository.freigabeErteilen({
    vorlage: KONTROLLE_VORLAGE_ID, version: KONTROLLE_INTERNE_VERSION, von: unterzeichner.name, drole,
  }));
  const freigabeZurueckziehenGeste = (grund) => freigabeGeste(() => qmFreigabeRepository.freigabeZurueckziehen({
    vorlage: KONTROLLE_VORLAGE_ID, grund, von: unterzeichner.name, drole,
  }));
  if (!schirm) return null;

  // Un panneau qui ne sait pas de quoi il parle LE DIT — il ne se ferme pas
  // tout seul, et il n'affiche pas un vide muet.
  //
  // 29.09.2026 · P2 — UN ÉTAT VIDE PORTE SON MOTIF ET UN GESTE. Il n'en
  // portait aucun des deux : une phrase seule au milieu d'une boîte sans
  // surface, et rien à faire ensuite que de deviner que le voile se ferme au
  // clic. Le langage de la maison veut trois pièces : ce qui manque
  // (`.empty`), POURQUOI ça manque (`.empty-grund`), et le geste qui sort de
  // là (`.empty-tat`). Le voile se ferme aussi au clic à côté, comme le
  // panneau plein — deux portes de sortie qui ne se contredisent pas.
  const leer = (text, grund = "") => (
    <div className="phc-voile" role="dialog" aria-modal="true" aria-label={tt("Dokumente und Akten")}
      data-anker="phasec.voile"
      onMouseDown={(ev) => { fondGeste.current = ev.target === ev.currentTarget; }} onMouseUp={(ev) => { fondGeste.current = fondGeste.current && ev.target === ev.currentTarget; }} onClick={(ev) => { if (fondGeste.current && ev.target === ev.currentTarget) zu(); }}>
      <div className="phc-panel" data-anker="phasec.panel">
        <div className="empty phc-leer" data-anker="phasec.leer">
          {text}
          {grund ? <span className="empty-grund">{grund}</span> : null}
          <button type="button" className="btn-ghost empty-tat" onClick={zu}
            data-anker="phasec.leer-schliessen"
            title={tt("Schließen")}>{tt("Schließen")}</button>
        </div>
        <button type="button" className="phc-x" onClick={zu} data-anker="phasec.schliessen"
          aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>
      </div>
    </div>
  );

  let inhalt = null;
  if (schirm === PHASEC_SCHIRME.DOKUMENT) {
    if (alleDok === null && dokQ.isError) return leer(tt("Die Dokumente konnten nicht gelesen werden."), tt("Ob es dieses Dokument gibt, ist damit nicht gesagt. Bitte später noch einmal öffnen."));
    if (alleDok === null) return leer(
      tt("Wird geladen — noch nichts gelesen."),
      tt("Die Dokumentenablage antwortet noch. Nichts ist leer — es ist nur noch nichts gelesen."));
    if (!dokument) return leer(
      tt("Dieses Dokument gibt es nicht mehr."),
      tt("Es wurde entfernt, oder die Kette wurde durch eine neue Version ersetzt."));
    // Un modèle inconnu ne se peint pas sur un gabarit « générique » : le
    // panneau le dit, au lieu de se taire (il rendait un vide, Wortlaut 248).
    if (!dokGabarit) return leer(
      tt("Für dieses Dokument ist keine Vorlage hinterlegt."),
      tt("Ohne Vorlage lässt es sich weder anzeigen noch als PDF ausgeben."));
    const dokUnterschrift = unterschriftFuer(dokument);
    inhalt = (
      <DokumentAnsicht
        dokument={dokument} kette={kette} gabarit={dokGabarit}
        darfSchreiben={kannSchreiben} akteur={akteur} toast={toast}
        /* Un clic sur une version l'OUVRE. Il appelait `versionAnlegen` :
           ouvrir une version en créait une nouvelle, à chaque clic. */
        onVersion={(id) => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id })}
        onExport={async (id) => { const r = await dokumentAblage.exportieren(id, dokGabarit, { von: akteur, pruefungen: pruefungenFuer(dokVon(id)) }); frisch(); return r; }}
        /* Wortlaut 258 : on VOIT le PDF avant de le descendre — la feuille
           vue EST la feuille téléchargée, octet pour octet. */
        onAnsehen={ansehenGeste}
        onHerunterladen={herunterladenGeste}
        onDrucken={druckenGeste}
        onTeilen={teilenGeste}
        onAppSenden={appSendenGeste}
        empfaenger={dokEmpfaenger}
        bueroProjekt={bueroProjektFuerDokument(dokument, bueroProjekte)} planAbgleich={istLnwVorlage(dokument.vorlage) ? (fehlt) => <PlanAbgleich fehltZuletzt fehlt={fehlt} dok={dokument} data={data} bueroProjekte={bueroProjekte} drole={drole} toast={toast} onFertig={frisch} /> : null}
        freigabeFrage={(dok) => freigabeFragen(dok, (bueroProjektFuerDokument(dok, bueroProjekte) || {}).id || (dok && dok.lnProjekt))}
        onPflichtQuittieren={async (dok, auftrag) => { const r = await quittungSpeichern(dokumentAblage, dok, { ...auftrag, von: akteur }); frisch(); return r; }}
        darfSenden={kannSenden}
        /* Wortlaut 263 ② : le Leistungsnachweis-Manager corrige à la main
           avant l'envoi. L'écran de saisie ne paraît que pour un
           Leistungsnachweis, et la porte le rejuge. */
        onKorrigieren={korrigierenGeste}
        /* Wortlaut 263 ⑥ : le receveur rend le LN SIGNÉ au
           Leistungsnachweis-Manager, avec son PDF. */
        onZurueckAnManager={zurueckAnManagerGeste}
        /* Wortlaut 260 : les deux fils de la signature (`unterschriftFuer`). */
        unterschriftPruefen={dokUnterschrift.unterschriftPruefen}
        onUnterschreiben={dokUnterschrift.onUnterschreiben}
        /* Concept LN digital, palier 2 : la libération explicite, la demande de
           correction du terrain, et ce que les dimensions ont besoin de lire. */
        onFreigeben={lnwFreigebenGeste}
        onKorrekturAnfordern={lnwKorrekturAnfordernGeste}
        einsaetze={einsaetzeVon(dokument) || null}
        profile={null}
        sammelKandidaten={sammelKandidaten(einsaetzeVon(dokument) || null, dokGabarit, { profile: null })}
        onZustand={async (id, nach, o) => { const r = await dokumentAblage.zustand(id, nach, { ...o, von: akteur }); frisch(); return r; }}
        onRueckgabe={async (id, o) => { const r = await dokumentAblage.rueckgabe(id, { ...o, von: akteur }); frisch(); return r; }}
        onNeueVersion={async (id, o) => { const r = await dokumentAblage.versionAnlegen(id, { ...o, von: akteur }); frisch(); return r; }}
        onArchivieren={async (id, o) => { const r = await dokumentAblage.archivieren(id, { ...o, von: akteur }); frisch(); return r; }}
        darfArchivieren={kannArchivieren}
        onSchliessen={zu}
      />
    );
  } else if (schirm === PHASEC_SCHIRME.AKTE) {
    inhalt = <AkteAnsicht data={data} baustelleKey={ziel.baustelleKey} onSchliessen={zu} drole={drole} />;   // AUD-D18-003 (05.11.2026) : le profil, pour « Offene Aufgaben »
  } else if (schirm === PHASEC_SCHIRME.CHECKLISTE) {
    if (!gruppe) return leer(
      tt("Zu dieser Baustelle gibt es keine Akte — die Checkliste gehört zu einer Akte."),
      tt("Die Baustelle steht in keinem Plan dieser Wochen, oder ihr Schlüssel hat sich geändert."));
    // Sans A-Nummer, pas de Checkliste : le panneau le dit, avec l'endroit où
    // la saisir — il n'ouvre pas une fiche qui ne pourrait jamais sortir.
    if (!anrAuswahl || !anrAuswahl.anrs.length) return leer(
      tt("Diese Baustelle trägt keine A-Nummer — eine Checkliste entsteht nur für eine Baustelle mit eindeutiger A-Nummer."),
      tt("Die A-Nummer wird im Wochenplan am Tag der Schicht eingetragen; danach lässt sich die Checkliste öffnen."));
    const anrWaehlbar = anrAuswahl.anrs.length > 1;
    inhalt = (
      <>
        {anrWaehlbar && (
          <div className="phc-anr" role="group" aria-label={tt("A-Nummer der Checkliste")} data-anker="phasec.anr-wahl">
            <div className="phc-anr-t">
              {gewaehlteAnr
                ? tt("Diese Baustelle trägt mehrere A-Nummern — je A-Nummer eine Checkliste.")
                : tt("Diese Baustelle trägt mehrere A-Nummern. Eine Checkliste gehört zu genau einer — bitte wählen.")}
            </div>
            <div className="phc-anr-l">
              {anrAuswahl.anrs.map((a) => (
                <button key={a.anr} type="button" data-anker="phasec.anr-waehlen"
                  className={"chip-pick" + (a.anr === gewaehlteAnr ? " on" : "")}
                  aria-pressed={a.anr === gewaehlteAnr ? "true" : "false"}
                  title={`${tt("Checkliste für")} ${a.anr} · ${a.text}`}
                  onClick={() => setAnrWahl({ fuer: zielKennung, anr: a.anr })}>
                  <b>{a.anr}</b> <span>{a.von && a.bis ? `${anzeigeTag(isoDay(a.von))} – ${anzeigeTag(isoDay(a.bis))} · ${a.tage} ${tt(a.tage === 1 ? "Einsatztag" : "Einsatztage")}` : a.text}</span>
                </button>
              ))}
            </div>
            {/* Tant qu'aucune A-Nummer n'est choisie, la Checkliste n'est pas là,
                ni son bouton de fermeture : le choix porte donc le sien. */}
            {!checklistenGruppe && (
              <button type="button" className="phc-x" onClick={zu} data-anker="phasec.schliessen"
                aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>
            )}
          </div>
        )}
        {checklistenGruppe && (
          <Checkliste
            weeks={weeks} gruppe={checklistenGruppe}
            aktenRegister={aktenRegister} aktenGefallen={aktenTot} projekte={projekte}
            /* `darfSchreiben` ne montre un geste que si on le lui PASSE (lignes
               « darfSchreiben && onAkteAnlegen », « darfSchreiben &&
               onEntwurfSpeichern ») : chaque geste est donc passé sous SON droit,
               et `darfSchreiben` dit « au moins un geste ». Ainsi le bouton
               « Akte anlegen » s'affiche pour les quatorze, et le dépôt au
               Postfach pour qui écrit les documents. */
            dokumente={checklistenKette} darfSchreiben={kannSchreiben || kannAkteAnlegen || kannPunktPruefen}
            pruefungen={checklistenPruefungen} material={matQuelle} ketten={checklistenKetten} darfZeitraum={kannEntwurfLegen} onZeitraum={(z) => { setZrWahl({ fuer: zielKennung + "|" + gewaehlteAnr, zeitraum: z }); zeitraumMerken(zrMerkKey, z); }}
            onPunktGeprueft={kannPunktPruefen ? punktPruefen : undefined}
            onAkteAnlegen={kannAkteAnlegen ? akteAnlegen : undefined}
            onAkteWaehlen={darfSchreiben("projekte", drole, schreibRechte) ? akteWaehlen : undefined}
            onEntwurfSpeichern={kannEntwurfLegen ? entwurfLegen : undefined}
            /* L'ouverture d'un document repasse PAR LA PORTE — jamais par un
               `setZiel` direct : une seconde entrée aurait échappé au contrôle
               du descripteur, et un id vide aurait ouvert un panneau muet. La
               Checkliste passe le DOCUMENT entier (Checkliste.jsx, liste des
               versions) : la porte en recevait « [object Object] » et l'écran
               disait « Dieses Dokument gibt es nicht mehr ». On passe son id. */
            onDokumentOeffnen={(d) => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: d && typeof d === "object" ? d.id : d })}
            onSchliessen={zu}
          />
        )}
      </>
    );
  } else if (schirm === PHASEC_SCHIRME.KONTROLLE) {
    if (!week || !kasten) return leer(
      tt("Diese Baustelle gibt es in diesem Plan nicht mehr."),
      tt("Der Plan wurde geändert, während dieses Fenster offen war."));
    const kontrollUnterschrift = unterschriftFuer(kontrollDokument);
    inhalt = (
      <KontrolleVorbereiten
        week={week} bi={kasten.bi} startTag={ziel.tag} gleichApp={ziel.jetzt === true}
        sd={(data && data.stammdaten) || null}
        /* Le numéro d'AKTE, quand le registre en connaît un — et `null`
           quand il n'en connaît pas. Jamais un numéro fabriqué : le
           formulaire imprimerait un dossier qui n'existe pas. */
        akte={kontrollAkte ? kontrollAkte.nummer : null} /* AUD-D15-010 (04.11.2026) : le NUMÉRO — l'objet de l'Aktenregister s'écrivait « [object Object] » dans l'en-tête et dans `akte` du bogen */
        dokumente={alleDok} akteur={akteur} darfSchreiben={kannSchreiben} darfVorbereiten={kannKontrolleVorbereiten}
        /* ============================================================
           30.09.2026 · P5 (clauses 236 et 248 ; Nachtrag de P2, point 1) —
           LE BOUTON QUI NE FAISAIT RIEN.

           `KontrolleVorbereiten` était monté SANS `onVorbereiten`,
           `onHerunterladen`, `onExport`, `aktuellesDokument` ni `kette` :
           « Kontrollbogen vorbereiten » ouvrait une question dont la
           réponse ne partait nulle part, en silence. Un geste se mesure
           par son effet dans le magasin — là il n'y en avait aucun.

           UNE PAR CHANTIER (clause 236). Le dépôt passe par
           `dokumentAblage.nachfuehren`, la porte idempotente : elle
           retrouve la chaîne du même modèle sur le même dossier (ou l'un
           des Kästen de sa grappe), ne réécrit rien si rien n'a changé, et
           relie une VERSION quand le plan a bougé. Un second appui n'ouvre
           donc jamais une seconde Kontrolle vivante.

           DATÉE DE SON EINSATZZEITRAUM (clause 236). La période n'est pas
           recalculée ici : `lnwPerioden` est la porte de L1, et c'est
           l'ordre qu'il a laissé — « qu'elles l'appellent plutôt que de
           recalculer un min/max, sinon les deux documents dateront
           différemment le même chantier ». Quand la grappe ne donne aucune
           borne lisible, la période de l'écran reste telle quelle : on ne
           fabrique pas une date pour un document qui se facture.
           ============================================================ */
        onVorbereiten={kannKontrolleVorbereiten ? kontrolleVorbereitenGeste : undefined} /* R34 : « In der App ausfüllen » — le bogen par `dokumentAblage.speichern`, les Mängel datés au registre NK, les photos par `saveFile` */ darfErfassen={kannSchreiben || kannFreigeben} onErfassungSpeichern={kannSchreiben || kannFreigeben ? async (dok, erfassung) => { const r = await kontrolleErfassungSpeichern({ dokument: dok, erfassung, ablage: dokumentAblage, nk: nichtkonformitaetenRepository, darf: (b) => darfSchreiben(b, drole, schreibRechte), von: akteur, drole }); frisch(); qc.invalidateQueries({ queryKey: NK_QK }); return r; } : undefined} onFoto={kannSchreiben || kannFreigeben ? async (pf) => { const id = "kontrolle-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6); await saveFile(id, pf); return id; } : undefined}
        aktuellesDokument={kontrollDokument}
        kette={kontrollKette}
        /* Wortlaut 258 : le Kontrollbogen aussi se VOIT en PDF avant de
           descendre — c'est le même geste et la même pièce. */
        onAnsehen={ansehenGeste}
        onHerunterladen={herunterladenGeste}
        onDrucken={druckenGeste}
        onExport={exportGeste}
        /* 30.09.2026 · P5 (Wortlaut 251) — « IN DER APP SENDEN » VIT ICI
           AUSSI. Le Kontrollbogen se descendait, s'imprimait et se rangeait,
           mais ne pouvait pas partir dans l'app : le seul écran qui le
           proposait était la branche DOKUMENT. C'est la MÊME porte
           (`dokumentAblage.versenden`) et le MÊME droit, sous le domaine
           « dokument-senden » — un profil sans « dateien » envoie le
           Kontrollbogen sans pouvoir le ranger. */
        onAppSenden={appSendenGeste}
        onTeilen={teilenGeste}
        empfaenger={empfaengerVon(kontrollDokument)}
        darfSenden={kannSenden}
        /* Wortlaut 260 : le Kontrolleur (tout profil, clause 250 (5)) et la SA
           planifiée signent ici leur zone. */
        unterschriftPruefen={kontrollUnterschrift.unterschriftPruefen}
        onUnterschreiben={kontrollUnterschrift.onUnterschreiben}
        /* Wortlaut 270 ④ : la QM-Freigabe, lue et donnée ici. */
        freigabe={kontrollFreigabe} freigabeGelesen={freigabeGelesen} freigabeGefallen={qmQ.data === undefined && !!qmQ.isError} akteGelesen={aktenRegister !== null} akteGefallen={aktenTot}
        darfFreigeben={kannFreigeben} freigabeRollen={schreibRollen("qm_freigabe", schreibRechte)}
        onFreigeben={kannFreigeben ? freigebenGeste : undefined}
        onFreigabeZurueckziehen={kannFreigeben ? freigabeZurueckziehenGeste : undefined}
        onVersion={(id) => phaseCOeffnen({ schirm: PHASEC_SCHIRME.DOKUMENT, dokumentId: id })}
        onZustand={async (id, nach, o) => { const r = await dokumentAblage.zustand(id, nach, { ...o, von: akteur }); frisch(); return r; }}
        onRueckgabe={async (id, o) => { const r = await dokumentAblage.rueckgabe(id, { ...o, von: akteur }); frisch(); return r; }}
        onNeueVersion={async (id, o) => { const r = await dokumentAblage.versionAnlegen(id, { ...o, von: akteur }); frisch(); return r; }}
        onArchivieren={async (id, o) => { const r = await dokumentAblage.archivieren(id, { ...o, von: akteur }); frisch(); return r; }}
        darfArchivieren={kannArchivieren}
        toast={toast} onSchliessen={zu}
      />
    );
  }

  return (
    <div className="phc-voile" role="dialog" aria-modal="true" aria-label={tt("Dokumente und Akten")}
      data-anker="phasec.voile"
      onMouseDown={(ev) => { fondGeste.current = ev.target === ev.currentTarget; }} onMouseUp={(ev) => { fondGeste.current = fondGeste.current && ev.target === ev.currentTarget; }} onClick={(ev) => { if (fondGeste.current && ev.target === ev.currentTarget) zu(); }}>
      <div className="phc-panel" data-anker="phasec.panel">{inhalt}</div>
    </div>
  );
}
