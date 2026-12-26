// ============================================================
//  L'ÉCRAN AKTE — le dossier d'un chantier, écran n°3 de la section 5.
//
//  CE QUE LE CONCEPT DEMANDE (29.09.2026, clause 219, section 5, écran 3) :
//  « Akte : numéro, période, semaines, Schichten, documents et versions,
//  contrôles, LN, matériel, décisions ouvertes. » Neuf choses, et aucune de
//  plus — cet écran ne rejuge rien, il RASSEMBLE.
//
//  D'OÙ VIENT CHAQUE CHOSE, ET POURQUOI JAMAIS D'AILLEURS.
//    · le NUMÉRO vient du registre `state:akten` par `checklisteAbgleich` —
//      la même lecture que la Checkliste, jamais une seconde règle ;
//    · la PÉRIODE, les SEMAINES, les SCHICHTEN, le LN et le MATÉRIEL
//      viennent de `postfachDerGruppe`, la fonction que l'update 3 a écrite
//      pour recoudre les volets de toutes les semaines d'une grappe ;
//    · les DOCUMENTS viennent de `dokumentAblage`, par la clé du Kasten ET
//      par le numéro d'AKTE — un document posé avant que le dossier n'ait
//      son numéro porte la première, un document du dossier porte le second,
//      et les deux se voient ici ;
//    · les CONTRÔLES sont les documents du gabarit de la Baustellenkontrolle
//      (`KONTROLLE_VORLAGE_ID`), pas une seconde liste ;
//    · les DÉCISIONS OUVERTES sont (a) le rapprochement à confirmer quand le
//      dossier est ambigu ou sans projet, et (b) les « à compléter »
//      OBLIGATOIRES que chaque document déclare lui-même.
//
//  CE QUE CET ÉCRAN N'INVENTE PAS. Un champ absent se lit « zu ergänzen » —
//  jamais 0, jamais une date déduite, jamais un OK. Une liste qui n'a PAS
//  été lue vaut `null` et se dit « wird geladen » ; une liste lue et vide
//  vaut `[]` et se dit « aucun ». `null ≠ []` : c'est le n°450, et un « 0
//  Dokumente » affiché sur une lecture refusée serait le même mensonge.
// ============================================================
import { klartextBreit } from "../../../lib/klartextBreit.js"; import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
// `dateLabel` vit dans dates.js (voir LnwTab.jsx) : le build le refuse depuis format.js.
// `revDate` : `dateLabel` attend une Date ; une chaîne ISO lui ferait rendre
// une date VIDE en silence (un format qui ne colle pas se lit comme une absence).
import { dateLabel, revDate, isoDay } from "../../../lib/dates.js";
// La grappe d'un Kasten se lit par la fonction de la maison — une seule
// règle pour l'Akte, la Checkliste et la LNW-Vorbereitung. Elle vit dans son
// propre fichier : `PhaseCSchirme.jsx` exporte un composant, et un fichier
// qui exporte à la fois un composant et une fonction perd le rechargement à
// chaud (le lint de la maison le refuse).
import { gruppeAusBaustelleKey } from "../../phasec/gruppe.js";
import { projekteRepository } from "../repository.js"; import { aktenAbfrage, aktenGelesen, aktenGefallen, AKTEN_LESEFEHLER } from "../aktenAbfrage.js";
import { baustelleAusKey } from "../../dateien/logic.js";
import {
  aktenRegisterAus, AKTE_UNBEKANNT,
} from "../../../lib/akte.js";
import { postfachDerGruppe, checklisteAbgleich, ABGLEICH, CHECKLISTE_VORLAGE } from "../../../lib/checkliste.js";
import { KONTROLLE_VORLAGE_ID } from "../../../lib/kontrolle.js";
import { dokumenteListeAbfrage } from "../../../lib/dokument/listenLeser.js";   // K3-SCHALTER-D2 : la liste des documents (têtes sous tables)
import { offenePflicht, Z_UNTERSCHRIEBEN } from "../../../lib/dokument/objekt.js";
import { sGet, frischGelesen } from "../../../lib/storage.js";
import { qualisAusLesung } from "../../../lib/qualisStand.js";
import { phaseCOeffnen, PHASEC_SCHIRME } from "../../../lib/phasec.js";
// ------------------------------------------------------------
//  01.10.2026 · S5 — L'AUDIT-PROBE ET LE NACHWEIS-PAKET VIVENT ICI.
//  (Concept concret FR v1 §7 ; concept DB R13 et R16, déclaration due le
//  13.10.2026 ; accord de la fenêtre intégratrice du 01.10.)
//  POURQUOI CET ÉCRAN ET PAS CELUI DE LA KONTROLLE : l'AKTE porte déjà la
//  période du chantier, ses Kästen, ses semaines et ses documents dédupliqués
//  par les deux rattachements. L'écran de la Kontrolle ne porte qu'un
//  Kontrollbogen et des jours choisis : y poser l'examen obligerait à
//  reconstruire la grappe une seconde fois, et deux écrans qui parlent du même
//  objet ne peuvent pas avoir deux règles.
// ------------------------------------------------------------
import { auditProbe, probeMaengel } from "../../../lib/audit/probe.js"; import { auditMeldungAn } from "../../../lib/audit/meldung1226.js"; import AuditMeldung from "./AuditMeldung.jsx";
import { radarAblegen } from "../../smart/radarRepository.js";   // SMART CH6 (12.11)
import { NK_QK, nkFuerBaustellen } from "../../../lib/audit/nichtkonformitaeten.js"; import { nkListeGelesen } from "../../../lib/audit/nkGelesen1226.js";
// K2 (01.10.2026, Wortlaut 330) : le paquet se prépare AVEC sa couverture.
import { nachweisPaketVorbereiten } from "../../datencenter/nachweisPaketVorbereiten.js";
// SMART · lot E (§2.4) — « Verbunden » : tout ce qui est relié à cette
// Baustelle, à travers les modules. Le volet ne lit rien lui-même ; c'est cet
// écran qui lui donne le monde qu'il a MESURÉ, et une source qu'il n'a pas lue
// reste absente plutôt que de devenir un vide.
import { verbundenFuer } from "../../../lib/smart/verbunden.js";
// AUD-D18-003 (04.11.2026) : les LN de la Baustelle (« Leistungsnachweise je KW ») — même clé que useSakraLn, cache partagé.
import { lnRepository } from "../../ln/repository.js";
import VerbundenPanel from "../../smart/components/VerbundenPanel.jsx"; import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";   // S4-VERBUNDEN 23.12
// 02.10.2026 · SMART v1 §6 — la fin de chantier, par la même porte que l absence.
import ErsatzKetteHost from "../../ketten/components/ErsatzKetteHost.jsx";
import { KETTE_BAUSTELLENENDE } from "../../../lib/ketten/baustellenende.js";
import AufgabenKetteBlock from "../../ketten/components/AufgabenKetteBlock.jsx";
import { KETTE_NEUER_AUFTRAG, neuerAuftragAusVarianten } from "../../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUDIT_PROBE, auditProbeLage } from "../../../lib/ketten/auditProbe.js";
import { unterkunftEntscheidungRegelnRepository, unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { lehrenRepository } from "../../../lib/erfahrung/repository.js";
import { akteVerbundenWelt } from "../akteVerbundenWelt.js";   // AUD-D18-003 (04.11.2026) : le monde du volet, en fonction pure
import { DECKUNG_SATZ } from "../../../lib/dokument/deckung.js";
import { nachweisPaketHerunterladen, nachweisPaketPdfHerunterladen } from "../../../lib/dokument/geraet.js";
// S1 — le registre des obligations et la couverture, purs, écrits pour être
// appelés d'ici sans monter un DOM (lib/pflichten/index.js).
import {
  qualifikationenFuerProbe, feststellungenFuerProbe, einweisungenFuerProbe, verlaufFuerProbe,
} from "../../../lib/audit/quellen.js";
import { akteVerlaufAbfrage } from "../akteVerlaufAbfrage.js"; import { maByName } from "../../../lib/lohn.js";   // revue 11.11 (L6b)   // AUD-X-002 (05.11.2026) : remplace la lecture du journal entier
import { DURCH_KEY } from "../../durchfuehrung/logic.js";
import { zusatzNormalisieren } from "../../../lib/woche.js";
import { QUALIS_KEY } from "../../verwaltung/repository.js";
// Les compteurs d'AKTE vivent au carnet des documentations, pas dans une clé
// une clé « dienste » qui n'existe pas (voir PhaseCSchirme.jsx).
import { DOKUMENTATIONEN_KEY } from "../../dokumentation/archiv.js"; import { vorlageWort, akteDokumenteOrdnen, AKTE_ORDNUNG, AKTE_ZEILEN_MAX, akteGekuerztText } from "../akteOrdnung.js"; // K1-AUSGABE-RUECKGABE (31.10.2026) : Dokumente nach KW / Typ
import VorplanNeueBaustelle from "../../zwillingRegler/conceptReste/VorplanNeueBaustelle.jsx";   // Z1 ligne 90 (13.12) : pré-plan d'un nouveau chantier (clé zwilling:concept_reste_1213)

/** LA PASTILLE D'UNE LIGNE DE L'AUDIT-PROBE. Trois états, trois mots, et
 *  jamais une couleur seule : « non évalué » n'est pas « ouvert », et c'est
 *  tout l'objet de l'examen. */
const PROBE_CHIP = {
  true: { klasse: "green", wort: "gedeckt" },
  false: { klasse: "amber", wort: "offen" },
  null: { klasse: "slate", wort: "nicht bewertet" },
};

/** Un statut se lit dans sa PASTILLE, jamais dans la couleur d'un bouton
 *  (charte 4B point 6, et le faux vert du pictogramme mesuré par la maison). */
const ZUSTAND_CHIP = {
  "Entwurf": "slate",
  "zu ergänzen": "amber",
  "gesendet": "blue",
  "zurück erhalten": "blue",
  "unterschrieben": "green",
  "abgelehnt": "red",
  "archiviert": "slate",
};

/** L'inconnu porte son mot, en toutes lettres. Une couleur seule ne se lit
 *  ni en noir et blanc ni par qui ne distingue pas l'ambre. */
const OFFEN = "zu ergänzen";

function Wert({ wert }) {
  const v = clean(wert);
  if (v) return <span className="akt-w">{v}</span>;
  return <span className="akt-offen">{tt(OFFEN)}</span>;
}

/** Une section qui n'a PAS été lue ne dit pas « aucun ».
 *
 *  `anker` n'est pas décoratif : c'est la prise que la recette du registre
 *  vise (clause 232). Il est OBLIGATOIRE ici — une section sans ancre
 *  serait une zone que personne ne peut nommer, et le banc
 *  `p2.phasec-anker` le dirait. */
function Liste({ anker, titel, eintraege, leerText, gefallen = false, children }) {
  return (
    <section className="akt-sek" data-anker={anker}>
      <h4 className="akt-h4">{titel}</h4>
      {eintraege === null
        ? <div className="akt-hinweis">{tt(gefallen ? "Konnte nicht gelesen werden." : "Wird geladen — noch nichts gelesen.")}</div>
        : eintraege.length === 0
          ? <div className="akt-hinweis">{leerText}</div>
          : children}
    </section>
  );
}

export default function AkteAnsicht({
  data, baustelleKey = "", onSchliessen, drole = "",   // AUD-D18-003 (05.11.2026) : le profil, pour « Offene Aufgaben »
}) {
  const [fehler, setFehler] = useState("");
  // 02.10.2026 · SMART v1 §6 : la chaîne de fin de chantier, ouverte ou non.
  const [endeOffen, setEndeOffen] = useState(false); const [dokOrdnung, setDokOrdnung] = useState("kw");   // K1-AUSGABE-RUECKGABE : « tout soit classé, bien trié » — nach KW (Standard), nach Typ, oder die bisherige Liste
  const weeks = useMemo(() => (data && data.weeks) || [], [data]);

  // Le Kasten cliqué, puis LA GRAPPE à laquelle il appartient : un dossier
  // n'est pas une semaine, c'est un chantier sur toutes ses semaines.
  const kasten = useMemo(() => baustelleAusKey(weeks, baustelleKey), [weeks, baustelleKey]);
  // ------------------------------------------------------------
  //  29.09.2026 · P2 — LA GRAPPE SE LIT PAR LA FONCTION DE LA MAISON,
  //  PLUS PAR UNE SECONDE RÈGLE ÉCRITE ICI.
  //
  //  Ce bloc recopiait à la main les clés d'identité d'`akteSchluessel`
  //  (nom, A-Nummer, Projekt-Nr.) — et il lisait `reg.eintraege` sur ce que
  //  `baustellenRegister` rend : un TABLEAU de groupes, un par Kunde, chacun
  //  portant ses propres `eintraege` (logic.js l.470). `reg.eintraege` valait
  //  donc `undefined`, le `|| []` le rattrapait en silence, et CET ÉCRAN NE
  //  TROUVAIT JAMAIS SA GRAPPE. Tout ce qui en dépend — le Zeitraum, les
  //  Kalenderwochen, les Schichten, les documents, les contrôles, le LN, le
  //  matériel — se peignait vide, sans erreur et sans trace.
  //
  //  Deux écrans qui parlent du même objet ne peuvent pas avoir deux règles :
  //  `gruppeAusBaustelleKey` est celle de la Checkliste et de la
  //  LNW-Vorbereitung ; l'Akte lit désormais la même.
  // ------------------------------------------------------------
  const gruppe = useMemo(
    () => (kasten ? gruppeAusBaustelleKey(weeks, baustelleKey) : null),
    [weeks, baustelleKey, kasten]);

  // Le registre des dossiers. `state:akten` ne porte que les ENTRÉES ; le
  // compteur vit ailleurs, et `aktenRegisterAus` les recoud.
  const aktenQ = useQuery(aktenAbfrage());
  const dokQ = useQuery(dokumenteListeAbfrage());   // K3-SCHALTER-D2 : têtes sous tables (listenLeser.js)
  const zaehlerQ = useQuery({ queryKey: ["akten", "zaehler"], queryFn: () => sGet(DOKUMENTATIONEN_KEY, null) });

  const aktenDa = aktenGelesen(aktenQ), aktenFehlt = aktenGefallen(aktenQ);
  const register = useMemo(
    () => (!aktenDa || aktenQ.data === undefined ? null : aktenRegisterAus(aktenQ.data, zaehlerQ.data)),
    [aktenDa, aktenQ.data, zaehlerQ.data]);

  // LES PROJETS, LUS À LEUR SOURCE. Premier jet : `data.projekte` — un champ
  // QUI N'EXISTE PAS. `checklisteAbgleich` ne teste ses projets que sous
  // `Array.isArray(projekte)` : recevoir `undefined` ne l'aurait pas fait
  // crier, il aurait simplement CESSÉ de vérifier, et le rapprochement
  // « aucun projet connu » que le concept exige ne serait jamais apparu.
  // C'est le garde-fou `x || {}` sur un champ absent, dans sa forme la plus
  // discrète : pas une erreur, un contrôle éteint.
  const projekteQ = useQuery({ queryKey: ["projekte"], queryFn: () => projekteRepository.liste() });
  const abgleich = useMemo(
    () => (gruppe && register
      ? checklisteAbgleich(register, gruppe, projekteQ.data === undefined ? null : (projekteQ.data || []))
      : null),
    [register, gruppe, projekteQ.data]);

  const bund = useMemo(() => (gruppe ? postfachDerGruppe(weeks, gruppe) : null), [weeks, gruppe]);

  // ------------------------------------------------------------
  //  01.10.2026 · S5 — L'AUDIT-PROBE.
  //  Le registre des non-conformités se lit comme tout le reste : `undefined`
  //  veut dire PAS ENCORE LU, et la probe l'écrira « non évalué » plutôt que
  //  de rendre un registre vide (n°450).
  // ------------------------------------------------------------
  const nkQ = useQuery({ queryKey: NK_QK, queryFn: () => nkListeGelesen() });
  // LES QUALIFICATIONS À LA DATE DES PRESTATIONS. `undefined` veut dire PAS
  // ENCORE LU, et la probe l'écrira « nicht bewertet » (n°450).
  //
  //  B3 : le repli `null` de `sGet` ne dit pas pourquoi il est rendu. Une clé
  //  ABSENTE du magasin est la réponse « lu et vide » (rien n'a jamais été
  //  saisi) ; une lecture TOMBÉE est « pas lu ». `frischGelesen` sépare les
  //  deux (`qualisAusLesung`) : avec un repli `[]` sec, une lecture hors ligne
  //  se lisait « lu et vide » et la probe jugeait un registre qu'elle n'avait
  //  pas ; avec `null` sec, la clé absente se lisait « pas lu » pour toujours.
  // AUD-D18-004 (04.11.2026) — L'AKTE S'OUVRAIT EN 6,9 s : les trois sources
  // de l'examen (qualis, durchfuehrung, et `verlaufListe()` — le journal entier,
  // jusqu'à 5 000 lignes) se lisaient AU MONTAGE, alors que seule la Audit-Probe
  // et le Nachweis-Paket les lisent, au clic. Elles se lisent désormais à la
  // demande (`probeDaten`) ; un clic les attend, rien n'est jugé sur un « pas lu ».
  const qc = useQueryClient();
  const [probeBedarf, setProbeBedarf] = useState(false);
  const QUALIS_ABFRAGE = { queryKey: ["qualis"], queryFn: async () =>
    qualisAusLesung(await sGet(QUALIS_KEY, null), frischGelesen(QUALIS_KEY)) };
  const DURCH_ABFRAGE = { queryKey: ["durchfuehrung"], queryFn: () => sGet(DURCH_KEY, null) };
  const VERLAUF_ABFRAGE = akteVerlaufAbfrage(bund);   // AUD-X-002 (05.11.2026) : la période de l'Akte, pas le journal entier (akteVerlaufAbfrage.js)
  const qualisQ = useQuery({ ...QUALIS_ABFRAGE, enabled: probeBedarf });
  // LES TROIS DERNIÈRES SOURCES (01.10, ordre de Proprietaire). `undefined` veut
  // dire PAS ENCORE LU, et chaque ligne de l'examen le dira (n°450).
  const durchQ = useQuery({ ...DURCH_ABFRAGE, enabled: probeBedarf });
  // 12.10.2026 · n°484 — LA FENÊTRE VIVE SE DEMANDE AU LECTEUR. Elle s'écrit
  // par tranches de jour depuis ce soir (`state:eventlog` est la tranche du
  // JOUR EN COURS) : lire la clef ne rendrait plus que la journée, et l'examen
  // d'un dossier regarde une PÉRIODE. `verlaufListe()` rassemble la fenêtre,
  // et `undefined` continue de vouloir dire « pas encore lu » (n°450).
  const verlaufQ = useQuery({ ...VERLAUF_ABFRAGE, enabled: probeBedarf });
  /** AUD-D18-004 : les trois sources de l'examen, lues au clic (le cache sert si elles sont là).
   *  Une source tombée reste `undefined` : la probe écrit « nicht bewertet », jamais un vert. */
  const probeDaten = async () => {
    setProbeBedarf(true);
    const hol = (a) => qc.ensureQueryData(a).catch(() => undefined);
    const [qualis, durch, verlauf] = await Promise.all([hol(QUALIS_ABFRAGE), hol(DURCH_ABFRAGE), hol(VERLAUF_ABFRAGE)]);
    return { qualis, durch, verlauf };
  };
  const [probe, setProbe] = useState(null);
  // SMART CH6 (12.11) : chaque probe calculée (bouton « Audit-Probe » ou paquet) est rangée pour la Lage
  // (smart.radar_lage ; AUS : aucun appel). Par effet, pour que les deux calculs gardent leur forme (banc AUD-D18-004).
  useEffect(() => { if (probe) radarAblegen(probe); }, [probe]);
  const [paket, setPaket] = useState(null);
  const [paketDeckung, setPaketDeckung] = useState(null);
  const [laeuft, setLaeuft] = useState("");

  // LES DOCUMENTS. Deux rattachements coexistent, et c'est voulu : un
  // brouillon posé avant que le dossier n'ait son numéro porte la clé du
  // Kasten, un document du dossier porte le numéro d'AKTE. Les deux se
  // lisent ici, dédupliqués sur l'id — jamais comptés deux fois.
  const nummer = abgleich && abgleich.akte ? abgleich.akte.nummer : ""; const dokFehlt = dokQ.data === undefined && !!dokQ.isError;
  const kastenKeys = useMemo(
    () => new Set(((bund && bund.kaesten) || []).map((k) => k.key).filter(Boolean)),
    [bund]);
  const dokumente = useMemo(() => {
    if (dokQ.data === undefined) return null;           // PAS ENCORE LU ≠ AUCUN
    const alle = dokQ.data || [];
    const traf = alle.filter((d) => d && ((nummer && d.akte === nummer) || kastenKeys.has(d.baustelle)));
    return [...new Map(traf.map((d) => [d.id, d])).values()]
      .sort((a, b) => String(b.erstelltAm || "").localeCompare(String(a.erstelltAm || "")));
  }, [dokQ.data, nummer, kastenKeys]);

  const kontrollen = useMemo(
    () => (dokumente === null ? null : dokumente.filter((d) => d.vorlage === KONTROLLE_VORLAGE_ID)),
    [dokumente]);
  const checklisten = useMemo(
    () => (dokumente === null ? null : dokumente.filter((d) => d.vorlage === CHECKLISTE_VORLAGE)),
    [dokumente]);

  // LES DÉCISIONS OUVERTES. Deux origines, jamais fondues : ce que le
  // rapprochement laisse en suspens, et ce que chaque document déclare
  // lui-même comme obligatoire et manquant.
  const entscheidungen = useMemo(() => {
    const out = [];
    if (abgleich && abgleich.stand === ABGLEICH.MEHRDEUTIG) {
      out.push({
        art: "abgleich",
        text: tt("Mehrere Akten passen zu dieser Baustelle — die Zuordnung ist zu bestätigen."),
        detail: (abgleich.nummern || []).join(" · "),
      });
    }
    if (abgleich && abgleich.stand === ABGLEICH.OHNE_AKTE) {
      out.push({ art: "abgleich", text: tt("Diese Baustelle hat noch keine Akte."), detail: "" });
    }
    // R35 · 27.10.2026 (Inhaber) : la Baustelle n'a pas à avoir de projet — plus d'entrée « kein Projekt ».
    for (const d of dokumente || []) {
      for (const p of offenePflicht(d)) {
        out.push({ art: "dokument", text: `${tt(vorlageWort(d.vorlage))} · ${tt(p.label || p.feld)}`, detail: p.grund || "" });
      }
    }
    // BUGS-947 · S184-1 — « NICHTS OFFEN » SANS AVOIR LU UN SEUL DOCUMENT.
    // La condition d'avant (`dokumente === null && !abgleich`) rendait `out`
    // dès qu'un `abgleich` existait, même si la requête des documents était
    // encore en vol ou avait échoué (`data` undefined). Et quand le
    // rapprochement est SAIN, `out` est [] : l'écran affichait alors
    // « Nichts offen — nichts, was jemand entscheiden müsste » sur une
    // liste d'obligations jamais consultée. La phrase la plus rassurante de
    // la section, posée sur une ignorance.
    // Les documents manquent ⇒ on ne conclut rien (null = la liste se tait
    // et dit qu'elle charge), exactement comme `kontrollen` et `checklisten`
    // quinze lignes plus haut.
    if (register === null) return null;   // P1 23.12 : « Nichts offen » se disait aussi sur un registre des Akten jamais lu
    return dokumente === null ? null : out;
  }, [abgleich, dokumente, register]);

  const oeffne = (schirm, extra = {}) => {
    setFehler("");
    const r = phaseCOeffnen({ schirm, baustelleKey, ...extra });
    if (r && r.refus) setFehler(tt(r.refus.text));
  };

  // ------------------------------------------------------------
  //  01.10.2026 · S5 — CE QUE CET ÉCRAN PEUT DONNER À L'EXAMEN, ET CE QU'IL
  //  NE PEUT PAS.
  //
  //  Il donne ce qu'il a déjà lu, et RIEN DE PLUS : les jours du plan et leur
  //  état LN (`postfachDerGruppe`), les Kontrollbögen de l'AKTE, le registre
  //  des non-conformités. Il ne donne NI les constats du Zeitbefund, NI les
  //  qualifications à la date des prestations, NI les Einweisungen, NI le
  //  Verlauf : ces quatre sources vivent ailleurs et cet écran ne les lit pas.
  //
  //  Il ne les invente donc pas : les clés correspondantes sont ABSENTES de
  //  `quellen`, et la probe écrit « nicht bewertet » en nommant la source qui
  //  manque. C'est exactement ce que la mission demande (« sinon elle lit les
  //  sources directement ET LE DIT »), et c'est le contraire d'un écran qui
  //  afficherait six lignes vertes parce qu'il n'a rien lu.
  // ------------------------------------------------------------
  const probeZiel = { art: "akte", id: nummer || baustelleKey, bezeichnung: clean(kasten && kasten.title) };

  // ------------------------------------------------------------
  //  LE MONDE DE « VERBUNDEN » — CE QUE CET ÉCRAN A VRAIMENT LU.
  //
  //  Même règle que `probeQuellen` vingt lignes plus bas, et pour la même
  //  raison : une clé ABSENTE se lit « nicht gelesen », une clé posée à vide
  //  se lit « rien n'est relié ». Les deux sont des phrases différentes, et
  //  seule la première est vraie quand une requête n'a pas répondu.
  //  `q.data === undefined` veut dire « pas encore là » : on n'écrit alors
  //  rien, surtout pas `[]`.
  // ------------------------------------------------------------
  // AUD-D18-003 (04.11.2026) — « Leistungsnachweise je KW · nicht gelesen —
  // Diese Quelle wurde dem Schirm nicht mitgegeben » : l'écran ne passait pas
  // `lnState`, sans lequel `lnDossiers` rend null. Il le lit (une clé, partagée
  // avec useSakraLn) ; tant qu'il n'a pas répondu, la clé reste ABSENTE.
  const lnQ = useQuery({ queryKey: ["ln", "state"], queryFn: () => lnRepository.list() });
  // AUD-D18-003 (suite, 04.11.2026) — Material et Auftrag se lisent sur ce que l'écran a DÉJÀ
  // (plan, projets) ; Unterkünfte et Lektionen coûtent une lecture chacune et ne partent
  // qu'au clic « Weitere Quellen lesen ». Voir akteVerbundenWelt.js.
  const [mehrQuellen, setMehrQuellen] = useState(false);
  const ukQ = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), enabled: mehrQuellen });
  const lehrenQ = useQuery({ queryKey: ["lehren"], queryFn: () => lehrenRepository.liste(), enabled: mehrQuellen });
  const verbundenWelt = useMemo(() => akteVerbundenWelt({
    jetzt: isoDay(new Date()), weeks,
    lnState: lnQ.data, nichtkonformitaeten: nkQ.data,
    stammdaten: data && data.stammdaten, auditProbe: probe || null,
    projekte: projekteQ.data,
    unterkuenfte: mehrQuellen ? ukQ.data : undefined,
    lehren: mehrQuellen ? lehrenQ.data : undefined,
  }), [weeks, nkQ.data, lnQ.data, data, probe, projekteQ.data, mehrQuellen, ukQ.data, lehrenQ.data]);

  const verbunden = useMemo(
    () => verbundenFuer({ art: "baustelle", name: clean(kasten && kasten.title) }, verbundenWelt, { profil: clean(drole) }),   // AUD-D18-003 : « Offene Aufgaben » se lit pour CE profil (sans lui : « ohne Profil »)
    [kasten, verbundenWelt, drole]);

  // LE NOUVEAU CHANTIER (clause 385, chaîne « neuer Auftrag ») : ce que la
  // chaîne sait avant le oui vient de la variante RANGÉE au projet, jamais
  // d'une seconde simulation. Projets ou règles non lus : « nicht gelesen ».
  const ukRegelnQ = useQuery({ queryKey: ["unterkunft", "entscheidung-regeln"],
    queryFn: () => unterkunftEntscheidungRegelnRepository.lesen() });
  const neuerAuftrag = useMemo(() => neuerAuftragAusVarianten({
    projekte: projekteQ.data === undefined ? null : (projekteQ.data || []),
    anrs: (kasten && kasten.anrs) || [],
    regeln: ukRegelnQ.isSuccess ? ukRegelnQ.data : null, regelnGelesen: ukRegelnQ.isSuccess,
  }), [projekteQ.data, kasten, ukRegelnQ.isSuccess, ukRegelnQ.data]);
  // LA PÉRIODE PART EN JOURS ISO, PAS EN OBJETS DATE. `postfachDerGruppe` rend
  // `zeitraum` en objets `Date` (c'est ce dont l'affichage a besoin) ; la probe
  // et le manifeste, eux, COMPARENT des jours (`"2026-09-21" <= …`) et ÉCRIVENT
  // la période dans une photographie figée. Une Date y entrerait sous sa forme
  // longue (« Mon Sep 21 2026 00:00:00 GMT+0200 … »), le nom du fichier
  // téléchargé la porterait, et les comparaisons de période seraient fausses
  // sans un mot : un format qui ne colle pas se lit comme une absence.
  // `isoDay` travaille en heure LOCALE ; `toISOString` reculerait d'un jour
  // tout ce qui est à minuit en Allemagne.
  const probeZeitraum = (() => {
    const z = bund && bund.zeitraum;
    if (!z) return null;
    const tag = (v) => (v instanceof Date ? isoDay(v) : clean(v)) || null;
    return { von: tag(z.von), bis: tag(z.bis) };
  })();
  const probeQuellen = (pd = { qualis: qualisQ.data, durch: durchQ.data, verlauf: verlaufQ.data }) => {
    const q = {};
    const tage = bund && bund.ln && Array.isArray(bund.ln.tage) ? bund.ln.tage.filter((t) => !t.storniert) : null;
    if (tage) {
      // ① LE PLAN ET LE CONSTAT SONT DEUX SOURCES. Le plan vient de
      // `postfachDerGruppe` ; le constat vient de `state:durchfuehrung`, et
      // c'est `feststellungenFuerProbe` qui l'agrège par jour en disant sa
      // règle : un jour n'est constaté que lorsque plus aucun de ses Einsätze
      // n'est « offen ».
      const rang = tage.map((t) => ({
        sid: `${t.weekTag}|${t.bi}|${t.d}`, weekTag: t.weekTag, bi: t.bi, d: t.d,
        tag: t.dd ? isoDay(t.dd) : null,
      }));
      q.schichten = pd.durch === undefined
        ? rang.map((t) => ({ sid: t.sid, tag: t.tag }))
        : feststellungenFuerProbe({
          einsaetze: (bund && Array.isArray(bund.einsaetze)) ? bund.einsaetze : null,
          durchfuehrung: pd.durch, tage: rang,
        });
      // ② LES EINWEISUNGEN, lues sur le Zusatz de chaque jour. Un jour sans
      // Zusatz rend un INCONNU, jamais une Einweisung manquante.
      const einw = einweisungenFuerProbe({
        tage: rang.map((t) => {
          const w = (weeks || []).find((x) => x && x.tag === t.weekTag);
          const bloc = w && Array.isArray(w.blocks) ? w.blocks[t.bi] : null;
          const jour = bloc && Array.isArray(bloc.days) ? bloc.days[t.d] : null;
          const z = jour ? zusatzNormalisieren(jour.z) : null;
          return { sid: t.sid, einweisungStatus: z && z.einweisung ? z.einweisung.status : undefined };
        }),
      });
      if (einw) q.einweisungen = einw;
      q.lnDeckung = tage.map((t) => ({
        sid: `${t.weekTag}|${t.bi}|${t.d}`,
        lnId: t.lnDatei || `${t.weekTag}|${t.bi}|${t.d}`,
        // « akzeptiert » est le SEUL état qui couvre. Un « geprueft » ou un
        // « X » du plan dit qu'une pièce existe, pas qu'elle a été acceptée.
        status: t.lnStatus === "akzeptiert" ? "akzeptiert" : "offen",
      }));
    }
    if (kontrollen !== null) q.kontrollen = kontrollen.map((d) => ({ id: d.id }));
    // La ligne des qualifications passe par le registre des obligations (S1) :
    // `lib/audit/quellen.js` appelle `pflichtenFuer` et `deckungVon`, et dit
    // pourquoi le jugement n'est pas écrit ici.
    if (pd.qualis !== undefined) {
      // `qualifikationenFuerProbe` rend `null` quand rien ne peut être évalué
      // (pas d'équipe, pas de période). On ne pose alors PAS la clé : la probe
      // dirait « la source n'a pas été lue », ce qui serait faux — elle l'a
      // été, c'est le périmètre qui manque. Une clé absente et une clé à `null`
      // ne racontent pas la même chose.
      const quali = qualifikationenFuerProbe({
        team: (bund && Array.isArray(bund.team)) ? bund.team.map((p) => (p && !p.maId ? { ...p, maId: clean(((maByName((data && data.stammdaten) || {}, p.name)) || {}).id) } : p)) : null,   // revue 11.11 (L6b) : l'identifiant de chaque personne — un titre rangé sous `maId` se retrouve (lib/audit/quellen.js)
        qualis: pd.qualis, zeitraum: probeZeitraum,
      });
      if (quali) q.qualifikationen = quali;
    }
    if (nkQ.data !== undefined) {
      q.nichtkonformitaeten = nkFuerBaustellen(nkQ.data || [], { namen: [...((bund && bund.namen) || []), clean(kasten && kasten.title)], akte: nummer, zeitraum: probeZeitraum });   // R3.3 27.10.2026 Inhaber (Etappe 2, 7) : les ecarts sont ranges par chantier (art baustelle)
    }
    // ③ L'HISTORIQUE. Les objets lus sont l'AKTE par son numéro, ses Kästen par
    // leur clé, et les Schichten par leur sid : une entrée qui touche l'un
    // d'eux se relit. Sans aucun identifiant, il n'y a rien à relier et la
    // ligne le dira — ce n'est pas la même chose qu'un journal non lu.
    if (pd.verlauf !== undefined) {
      const refs = [
        nummer,
        ...((bund && bund.kaesten) || []).map((k) => k.key),
        ...((q.schichten || []).map((x) => x.sid)),
      ].filter(Boolean);
      q.verlauf = verlaufFuerProbe({ eintraege: pd.verlauf || [], refs, zeitraum: probeZeitraum });
    }
    return q;
  };

  const probeLaufen = async () => {
    setFehler("");
    setLaeuft("probe");
    try {
      const pd = await probeDaten();
      setProbe(auditProbe({ ziel: probeZiel, zeitraum: probeZeitraum, quellen: probeQuellen(pd) }));
    } finally { setLaeuft(""); }
  };

  // LE NACHWEIS-PAKET. L'AKTE **et ses Kästen** entrent dans le périmètre :
  // une AKTE nommée seule ne voit pas les pièces pendues à ses Kästen, et le
  // manifeste déclarerait la lacune `akte_ohne_kaesten`.
  const paketVorbereiten = async () => {
    setFehler("");
    setLaeuft("paket");
    try {
      // BUGS-947 · S184-2 — LE PAQUET PARTAIT AVEC UNE SONDE PÉRIMÉE. `probe`
      // n'est remis à zéro par rien : ni un changement de période, ni le
      // rechargement des sources. Le paquet reprenait donc les `befunde` de
      // la sonde d'AVANT — et déclarait couvert ce qui ne l'était plus (ou
      // l'inverse). La sonde se refait à chaque paquet, sur les sources du
      // moment, et l'écran montre celle qui a vraiment servi.
      const probeJetzt = auditProbe({ ziel: probeZiel, zeitraum: probeZeitraum, quellen: probeQuellen(await probeDaten()) });   // AUD-D18-004
      setProbe(probeJetzt);
      // K2 : la couverture MESURÉE fait tomber la lacune « deckung_nicht_bewertet »
      // que l'ancien appel déclarait toujours. Le paquet porte les règles lues.
      const r = await nachweisPaketVorbereiten({
        ziel: probeZiel,
        ziele: [probeZiel, ...((bund && bund.kaesten) || []).map((k) => ({ art: "kasten", id: k.key, bezeichnung: clean(k.title) }))],
        zeitraum: probeZeitraum, weeks,
        befunde: probeJetzt.befunde,
        einstellungen: (data && data.stammdaten) || null,
      });
      const m = r.manifest;
      setPaketDeckung(r.deckung || null);
      setPaket(m);
      // ============================================================
      //  07.10.2026 · K3 — LES DEUX PIÈCES DESCENDENT ENSEMBLE.
      //  (Concept DB, phase G : « R16, le Nachweis-Paket PDF par Baustelle,
      //  première forme ».)
      //
      //  Jusqu'ici ce geste ne rendait que le manifeste JSON. Il se VÉRIFIE —
      //  la somme se recalcule sur lui — mais il ne se LIT pas : l'auditeur ou
      //  le donneur d'ordre à qui le paquet est destiné ne peut ni le
      //  parcourir, ni le classer, ni l'annexer à un dossier, ni en citer une
      //  ligne. Le travail de K0 à K2 était fait et restait illisible.
      //
      //  Le PDF part DONC AVEC, et non À LA PLACE : les deux portent le même
      //  nom à l'extension près, et le PDF dit lui-même que la vérification se
      //  fait sur le JSON qui l'accompagne.
      //
      //  L'ORDRE COMPTE. Le JSON descend d'abord : c'est la pièce qui prouve.
      //  Si la composition du PDF échoue (jsPDF absent d'un navigateur ancien,
      //  mémoire courte sur un paquet de plusieurs centaines de pièces), le
      //  paquet vérifiable est DÉJÀ sur le disque, et l'écran nomme ce qui a
      //  manqué au lieu de laisser croire que rien n'est sorti.
      // ============================================================
      await nachweisPaketHerunterladen(m);
      try {
        await nachweisPaketPdfHerunterladen(m, { erstelltVon: m.erstelltVon || null });
      } catch (e) {
        setFehler(klartextBreit(tt("Das Manifest ist gespeichert; die PDF-Fassung konnte nicht erzeugt werden.")
          + (e && e.message ? ` (${e.message})` : "")));
      }
    } catch (e) {
      setFehler(klartextBreit(tt(e && e.message ? e.message : "Das Nachweis-Paket konnte nicht vorbereitet werden.")));
    } finally { setLaeuft(""); }
  };

  if (!baustelleKey || !kasten) {
    return (
      <section className="akt" aria-label={tt("Akte")} data-anker="akte.schirm">
        <div className="empty akt-leer" data-anker="akte.leer">
          {tt("Keine Baustelle gewählt. Eine Akte gehört zu einer Baustelle, nicht zu einer Kalenderwoche.")}
        </div>
      </section>
    );
  }

  const zeitraum = bund && bund.zeitraum;
  const ln = bund && bund.ln;

  return (
    <section className="akt" aria-label={tt("Akte")} data-anker="akte.schirm">
      <header className="akt-kopf" data-anker="akte.kopf">
        <div className="akt-kopf-t">
          {/* 01.10.2026 · Wortlaut 311 : l'inconnu du titre porte le mot de
              l'inconnu (ambre, italique), pas la chasse fixe d'un numéro : « Akte
              zu  ergänzen » se lisait comme un numéro de dossier. */}
          <h3>{tt("Akte")} <span className={"akt-nr" + (nummer ? "" : " akt-offen")}>{nummer || tt(aktenFehlt ? "nicht gelesen" : OFFEN)}</span></h3>
          <div className="akt-kopf-sub">{clean(kasten.title)}{kasten.kunde ? ` · ${clean(kasten.kunde)}` : ""}</div>
        </div>
        {onSchliessen && (
          <button type="button" className="akt-x" onClick={onSchliessen} data-anker="akte.schliessen"
            aria-label={tt("Schließen")} title={tt("Schließen")}>{tt("×")}</button>
        )}
      </header>

      {fehler && <div className="akt-fehler" role="alert" data-anker="akte.fehler">{fehler}</div>}

      {/* ① IDENTITÉ · PÉRIODE · SEMAINES */}
      <section className="akt-sek" data-anker="akte.identitaet">
        <h4 className="akt-h4">{tt("Nummer, Zeitraum und Wochen")}</h4>
        <dl className="akt-gitter">
          <div className="akt-paar"><dt>{tt("Aktennummer")}</dt><dd>{aktenFehlt ? <span className="akt-offen">{tt("nicht gelesen")}</span> : <Wert wert={nummer} />}</dd></div>
          <div className="akt-paar"><dt>{tt("Auftraggeber")}</dt><dd><Wert wert={kasten.kunde} /></dd></div>
          <div className="akt-paar">
            <dt>{tt("Zeitraum")}</dt>
            <dd>{zeitraum && zeitraum.von && zeitraum.bis
              ? <span className="akt-w">{dateLabel(revDate(zeitraum.von))} – {dateLabel(revDate(zeitraum.bis))}</span>
              : <span className="akt-offen">{tt(OFFEN)}</span>}</dd>
          </div>
          <div className="akt-paar">
            <dt>{tt("Kalenderwochen")}</dt>
            <dd>{bund && bund.wochen && bund.wochen.length
              ? <span className="akt-w akt-nummern">{bund.wochen.join(" · ")}</span>
              : <span className="akt-offen">{tt(OFFEN)}</span>}</dd>
          </div>
          <div className="akt-paar"><dt>{tt("A-Nr.")}</dt><dd><Wert wert={(kasten.anrs || []).join(" · ")} /></dd></div>
          <div className="akt-paar"><dt>{tt("Projekt-Nr.")}</dt><dd><Wert wert={(kasten.pnrs || []).join(" · ")} /></dd></div>
        </dl>
      </section>

      {/* ② SCHICHTEN */}
      <Liste
        anker="akte.schichten"
        titel={`${tt("Schichten")}${bund && bund.einsaetze ? ` (${bund.einsaetze.length})` : ""}`}
        eintraege={bund ? bund.einsaetze || [] : null}
        leerText={tt("Keine Schicht in dieser Akte.")}
      >
        <div className="akt-tab-wrap">
          <table className="akt-tab">
            <thead>
              <tr>
                <th>{tt("Datum")}</th><th>{tt("Woche")}</th>
                <th>{tt("Uhrzeit")}</th><th>{tt("Status")}</th>
              </tr>
            </thead>
            <tbody>
              {((bund && bund.einsaetze) || []).slice(0, AKTE_ZEILEN_MAX).map((e, i) => (
                <tr key={`${e.weekTag || ""}|${e.bi}|${e.tag}|${i}`}>
                  <td>{e.datum ? dateLabel(revDate(e.datum)) :<span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td className="akt-nr">{clean(e.weekTag)}</td>
                  <td>{clean(e.uhrzeit) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td>{clean(e.status) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>{akteGekuerztText(bund && bund.einsaetze) && <div className="akt-hinweis" data-anker="akte.schichten-gekuerzt">{tt("Angezeigt")}: {akteGekuerztText(bund.einsaetze)}</div>}{/* audit 11.11 : la liste s'arrêtait à 60 sans le dire */}
      </Liste>

      {/* ③ DOCUMENTS ET VERSIONS */}
      <Liste
        anker="akte.dokumente"
        titel={tt("Dokumente und Versionen")}
        eintraege={dokumente} gefallen={dokFehlt}
        leerText={tt("Noch kein Dokument in dieser Akte.")}
      > <div className="aufg-filter" role="group" aria-label={tt("Dokumente ordnen")} data-ordnung="akte-dokumente" style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)", alignItems: "center", margin: "0 0 var(--sp-2)" }}> {AKTE_ORDNUNG.map((o) => <button key={o.id} type="button" data-anker="akte.dokumente-ordnen" data-wert={o.id} className={"chip-pick" + (dokOrdnung === o.id ? " on" : "")} aria-pressed={dokOrdnung === o.id} onClick={() => setDokOrdnung(o.id)}>{tt(o.label)}</button>)} </div> {(akteDokumenteOrdnen(dokumente, dokOrdnung, { typLabel: vorlageWort }) || []).map((g) => (<div key={g.schluessel} data-ordnung="akte-gruppe" data-gruppe={g.schluessel}> {g.label ? <div className="lnp-g-kopf" style={{ justifyContent: "space-between", margin: "var(--sp-2) 0 var(--sp-1)" }}><h5>{tt(g.label)}</h5><span className="lnp-zahl"><b>{g.anzahl}</b>{g.anzahl === 1 ? tt("Dokument") : tt("Dokumente")}</span></div> : null}
        <ul className="akt-dok">
          {g.eintraege.map((d) => (
            <li key={d.id}>
              <button
                type="button" className="akt-d-btn" data-anker="akte.dokument-oeffnen"
                onClick={() => oeffne(PHASEC_SCHIRME.DOKUMENT, { dokumentId: d.id })}
                title={tt("Dokument-Ansicht öffnen")}
              >
                <span className="akt-d-nr" title={clean(d.vorlage) || undefined}>{tt(vorlageWort(d.vorlage) || OFFEN)}</span>
                <span className={`wchip ${ZUSTAND_CHIP[d.zustand] || "slate"}`}>{tt(d.zustand || OFFEN)}</span>
                <span className="akt-d-v">{tt("Version")} {d.version || 1}</span>
                <span className="akt-d-zeit">{d.erstelltAm ? dateLabel(new Date(d.erstelltAm)) : tt(OFFEN)}</span>
                {d.zustand === Z_UNTERSCHRIEBEN && <span className="akt-d-fix">{tt("eingefroren")}</span>}
              </button>
            </li>
          ))}
        </ul></div>))}
      </Liste>

      {/* ④ CONTRÔLES */}
      <Liste
        anker="akte.kontrollen"
        titel={tt("Kontrollen")}
        eintraege={kontrollen} gefallen={dokFehlt}
        leerText={tt("Noch keine Baustellenkontrolle vorbereitet.")}
      >
        <ul className="akt-liste">
          {(kontrollen || []).map((d) => (
            <li key={d.id}>
              <span className="akt-e-label">{tt("Kontrolle")} · {tt("Version")} {d.version || 1}</span>
              <span className={`wchip ${ZUSTAND_CHIP[d.zustand] || "slate"}`}>{tt(d.zustand || OFFEN)}</span>
            </li>
          ))}
        </ul>
      </Liste>

      {/* ⑤ LN */}
      <section className="akt-sek" data-anker="akte.ln">
        <h4 className="akt-h4">{tt("Leistungsnachweise")}</h4>
        {!ln
          ? <div className="akt-hinweis">{tt("Wird geladen — noch nichts gelesen.")}</div>
          : (
            <div className="akt-zeile">
              <span className={`wchip ${ln.komplett ? "green" : "amber"}`}>
                {ln.komplett ? tt("vollständig") : tt("offen")}
              </span>
              <span className="akt-klein">
                {tt("Tage ohne LN")}: {Number.isInteger(ln.ohneLn) ? ln.ohneLn : tt(OFFEN)}
                {" · "}
                {tt("Tage ohne Rechnung")}: {Number.isInteger(ln.ohneRe) ? ln.ohneRe : tt(OFFEN)}
              </span>
            </div>
          )}
      </section>

      {/* ⑥ MATÉRIEL */}
      <Liste
        anker="akte.material"
        titel={tt("Material")}
        eintraege={bund ? bund.material || [] : null}
        leerText={tt("Keine Materialzeile in dieser Akte.")}
      >
        <div className="akt-tab-wrap">
          <table className="akt-tab">
            <thead><tr><th>{tt("Datum")}</th><th>{tt("Position")}</th><th className="akt-num">{tt("Menge")}</th></tr></thead>
            <tbody>
              {((bund && bund.material) || []).slice(0, AKTE_ZEILEN_MAX).map((m, i) => (
                <tr key={`${m.datum || ""}|${m.name || ""}|${i}`}>
                  <td>{m.datum ? dateLabel(revDate(m.datum)) :<span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td>{clean(m.name) || <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                  <td className="akt-num">{m.menge == null || m.menge === ""
                    ? <span className="akt-offen">{tt(OFFEN)}</span>
                    : `${m.menge}${m.einheit ? ` ${m.einheit}` : ""}`}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>{akteGekuerztText(bund && bund.material) && <div className="akt-hinweis" data-anker="akte.material-gekuerzt">{tt("Angezeigt")}: {akteGekuerztText(bund.material)}</div>}{/* audit 11.11 */}
      </Liste>

      {/* ⑦ DÉCISIONS OUVERTES */}
      <Liste
        anker="akte.entscheidungen"
        titel={tt("Offene Entscheidungen")}
        eintraege={entscheidungen} gefallen={dokFehlt || aktenFehlt}
        leerText={tt("Nichts offen — nichts, was jemand entscheiden müsste.")}
      >
        <ul className="akt-liste">
          {(entscheidungen || []).map((e, i) => (
            <li key={`${e.art}|${i}`} className={e.art === "abgleich" ? "akt-pflicht" : ""}>
              <span className="akt-e-label">{e.text}</span>
              {e.detail && <span className="akt-e-grund">{e.detail}</span>}
            </li>
          ))}
        </ul>
      </Liste>

      {/* ⑧ AUDIT-PROBE (S5 · concept concret FR §7, concept DB R13 et R16).
          « Il n'obtient pas un dossier déclaré complet parce que l'export a
          réussi » : cette section ne dit JAMAIS « complet ». Elle dit ce qui
          est couvert, ce qui est ouvert, et ce qui n'a pas été évalué. */}
      <section className="akt-sek" data-anker="akte.audit-schirm">
        <h4 className="akt-h4">{tt("Audit-Probe")}</h4>
        <div className="akt-akt" data-anker="akte.audit-aktionen">
          <button
            type="button" className="akt-mehr" data-anker="akte.audit-probe-starten"
            onClick={probeLaufen} disabled={laeuft === "probe"}
            title={tt("Die Unterlagen dieser Akte für den gewählten Zeitraum prüfen")}
          >{tt("Audit-Probe")}</button>
          <button
            type="button" className="akt-mehr" data-anker="akte.audit-paket-vorbereiten"
            onClick={paketVorbereiten} disabled={laeuft === "paket"}
            title={laeuft === "paket"
              ? tt("Wird vorbereitet …")
              /* K3 : le bouton DIT ce qui tombe sur le disque. Il en sort deux
                 pièces, et elles n'ont pas le même office : le PDF se lit et
                 se classe, le JSON se recalcule. Promettre « un paquet » sans
                 nommer les deux laisserait croire qu'on en a perdu une. */
              : tt("Die verfügbaren Nachweise dieser Akte mit ihren Prüfsummen und einem Mängelverzeichnis zusammenstellen — als PDF zum Lesen und als Manifest (JSON) zum Nachrechnen")}
          >{tt("Nachweis-Paket vorbereiten")}</button>
        </div>

        {!probe
          ? <div className="akt-hinweis" data-anker="akte.audit-noch-nicht">
              {tt("Noch nicht geprüft — die Audit-Probe liest nichts von selbst.")}
            </div>
          : (
            <>
              <div className="akt-tab-wrap">
                <table className="akt-tab" data-anker="akte.audit-zeilen">
                  <thead><tr><th>{tt("Prüfpunkt")}</th><th>{tt("Stand")}</th><th>{tt("Ergebnis")}</th></tr></thead>
                  <tbody>
                    {probe.zeilen.map((z) => {
                      const chip = PROBE_CHIP[String(z.gedeckt)];
                      return (
                        // La clé du point se lit en `data-punkt`, PAS en
                        // `data-anker` : une ancre se déclare au registre
                        // (modules/phasec/anker.js), et six ancres engendrées
                        // par une boucle y entreraient sans que personne les
                        // ait nommées.
                        <tr key={z.punkt} data-punkt={z.punkt}>
                          <td>{tt(z.bezeichnung)}</td>
                          <td><span className={`wchip ${chip.klasse}`}>{tt(chip.wort)}</span></td>
                          {/* LE RÉSULTAT SE COMPOSE, il ne se traduit pas
                              d'un bloc : `tt()` cherche une clé exacte, et une
                              phrase qui porte un nombre n'en est pas une.
                              Chaque morceau garde son nombre d'un côté et sa
                              clé de l'autre (lib/audit/probe.js, `teile`). */}
                          <td>{z.teile.length
                            ? z.teile.map((t, i) => (
                              <span key={`${z.punkt}|${i}`}>
                                {i ? " · " : ""}{t.zahl == null ? "" : `${t.zahl} `}{tt(t.text)}
                              </span>
                            ))
                            : <span className="akt-offen">{tt(OFFEN)}</span>}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="akt-klein akt-quelle" data-anker="akte.audit-bilanz">
                {tt("Gedeckt")}: {probe.bilanz.gedeckt}
                {" · "}{tt("offen")}: {probe.bilanz.offen}
                {" · "}{tt("nicht bewertet")}: {probe.bilanz.nichtBewertet}
              </div>
              {/* LE BORDEREAU DES MANQUES. Il distingue ce qui est OUVERT de ce
                  qui n'a PAS ÉTÉ ÉVALUÉ : confondre les deux ferait passer une
                  source non lue pour un dossier en règle. */}
              {probeMaengel(probe).length > 0 && (
                <ul className="akt-liste" data-anker="akte.audit-maengel">
                  {probeMaengel(probe).map((m) => (
                    <li key={m.punkt} className={m.art === "offen" ? "akt-pflicht" : ""}>
                      <span className="akt-e-label">{tt(m.bezeichnung)}</span>
                      <span className="akt-e-grund">
                        {m.art === "offen" ? tt("offen") : tt("nicht bewertet")}
                        {(m.teile || []).map((t, i) => (
                          <span key={`${m.punkt}|${i}`}>
                            {" · "}{t.zahl == null ? "" : `${t.zahl} `}{tt(t.text)}
                          </span>
                        ))}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

        {/* 07.10.2026 · clause 385 — L'AUDIT-PROBE EN CHAÎNE, à côté de la
            probe dont elle part (la QM-Übersicht n'a pas d'Akte à viser : la
            chaîne exige son objet). Sans probe tirée, la lecture dit « nicht
            gemessen » ; chaque étape attend SON oui. */}
        <div data-anker="akte.audit-kette">
          <AufgabenKetteBlock code={KETTE_AUDIT_PROBE}
            kontext={{ akte: nummer || baustelleKey || "", baustelle: clean(kasten && kasten.title) }}
            lage={auditProbeLage({ probe })} drole={clean(drole) || null} />{/* revue 11.11 (H-1) : sans profil, ni « Kette abbrechen » ni « Schritt wiederholen » */}
        </div>

        {/* LE PAQUET PRÉPARÉ. Il dit son périmètre, son nombre de pièces et
            SES LACUNES — et il porte la phrase que l'écran ne doit jamais
            contredire. */}
        {paket && (
          <div className="akt-klein akt-quelle" data-anker="akte.audit-paket-stand">
            {tt("Nachweis-Paket vorbereitet")}: {paket.anzahl} {tt("Dokument(e)")}
            {" · "}{tt("Lücken")}: {paket.luecken.length}
            {/* BUGS-947 · S184-5 : `styles.js` définit `.wchip.green`, jamais
                `.wchip.gruen` — le jeton « vollständig » sortait sans couleur,
                donc sans son sens. */}
            {" · "}<span className={`wchip ${paket.vollstaendig ? "green" : "amber"}`}>
              {paket.vollstaendig ? tt("vollständig") : tt("nicht vollständig")}</span>
            {paketDeckung ? (
              <div data-anker="akte.audit-paket-deckung">
                {tt(DECKUNG_SATZ[paketDeckung.ergebnis] || paketDeckung.erklaerung)}
                {paketDeckung.anteil ? ` · ${paketDeckung.anteil.gedeckt} / ${paketDeckung.anteil.anwendbar} ${tt("Schichten gedeckt")}` : ""}
              </div>
            ) : null}
            <div className="akt-hinweis" data-anker="akte.audit-paket-aussage">
              {tt("Ein erfolgreicher Export ist kein vollständiges Dossier: vollständig ist ein Paket erst, wenn es keine Lücke mehr meldet.")}
            </div>
          </div>
        )}
        {auditMeldungAn() && <AuditMeldung probe={probe} paket={paket} ziehen={probeLaufen} laeuft={laeuft === "probe"} />}{/* die letzte Stufe der Kette (audit:meldung_1226) */}
      </section>

      {/* 02.10.2026 · CONCEPT SMART v1, §6 — « LA MÊME LOGIQUE S APPLIQUE À UNE
          FIN DE CHANTIER : retours LN, matériel rendu, logement terminé, pièces
          manquantes et clôture à préparer. » Cinq tâches, une par responsable,
          chacune avec SON oui ; le dossier se ferme quand les cinq ont répondu. */}
      {/* ============================================================
          SMART · lot E (§2.4) — « VERBUNDEN ».
          « Toute personne, Baustelle, Schicht […] ouvre un volet Verbunden qui
          montre tout ce qui lui est relié à travers les modules. »
          Pas de `onGehZu` ici : cet écran est ouvert en panneau depuis la
          phase C et n'a pas de porte de navigation à lui. Le volet montre donc
          les liens SANS bouton, plutôt que d'offrir un clic qui ne mènerait
          nulle part — c'est sa règle, et elle est tenue à l'appel.
          ============================================================ */}
      <section className="akt-sek" data-anker="akte.verbunden-schirm">
        <h4 className="akt-h4">{tt("Verbunden")}</h4>
        {zwillingEinsAn() ? <VerbundenKnopf an offenAnfang objekt={{ art: "baustelle", name: clean(kasten && kasten.title), key: clean(baustelleKey), anr: clean(((kasten && kasten.anrs) || [])[0]) }} welt={verbundenWelt} profil={clean(drole)} /> : <VerbundenPanel ergebnis={verbunden} />}
        {!mehrQuellen && !zwillingEinsAn() && <button type="button" className="btn-ghost sm" data-anker="akte.verbunden-mehr"
          onClick={() => setMehrQuellen(true)}>{tt("Weitere Quellen lesen (Unterkünfte, Lektionen)")}</button>}
      </section>

      <section className="akt-sek" data-anker="akte.abschluss-schirm">
        <h4 className="akt-h4">{tt("Abschluss der Baustelle")}</h4>
        <div className="akt-akt">
          <button type="button" className="akt-mehr" data-anker="akte.abschluss-oeffnen"
            aria-expanded={endeOffen} onClick={() => setEndeOffen((x) => !x)}
            title={tt("Rückläufe der Leistungsnachweise, Material, Unterkunft, fehlende Unterlagen und Abschluss vorbereiten")}
          >{tt("Abschluss vorbereiten")}</button>
        </div>
        {endeOffen && (
          <ErsatzKetteHost ketteCode={KETTE_BAUSTELLENENDE} titel="Abschluss der Baustelle vorbereiten"
            kontext={{ baustelleKey, baustelle: clean(kasten && kasten.title) }}
            drole={clean(drole) || null} onSchliessen={() => setEndeOffen(false)} />)}{/* revue 11.11 (H-1) */}
      </section>

      {/* ============================================================
          LE NOUVEAU CHANTIER — clause 385, chaîne « neuer Auftrag ». Le
          bouton n'écrit rien : il montre ce que la chaîne sait (Machbarkeit
          rangée, logement selon la règle de l'Unterkunft), PUIS les étapes ;
          rien ne part avant le oui de chaque étape.
          ============================================================ */}
      <section className="akt-sek" data-anker="akte.neuer-auftrag-schirm">
        <h4 className="akt-h4">{tt("Neue Baustelle aus dem Auftrag")}</h4>
        <AufgabenKetteBlock code={KETTE_NEUER_AUFTRAG}
          kontext={{ anr: ((kasten && kasten.anrs) || [])[0] || "", baustelle: clean(kasten && kasten.title),
            projekt: (neuerAuftrag.projekt && neuerAuftrag.projekt.id) || "" }}
          lage={neuerAuftrag.lage} drole={clean(drole) || null} />{/* revue 11.11 (H-1) */}
        <VorplanNeueBaustelle weeks={weeks} kasten={kasten} />{/* Z1 ligne 90 (13.12) : pré-plan, 4 semaines lues dans le plan — clé zwilling:concept_reste_1213 (AUS : null, aucun nœud) */}
      </section>

      {/* LES GESTES. Chacun dit POURQUOI quand il refuse — un bouton muet
          est le défaut que le banc `audit-knopf-ohne-grund` traque. */}
      <div className="akt-akt" data-anker="akte.aktionen">
        <button
          type="button" className="akt-mehr" data-anker="akte.checkliste-oeffnen"
          onClick={() => oeffne(PHASEC_SCHIRME.CHECKLISTE)}
          title={tt("Baustellen-Checkliste dieser Akte öffnen")}
        >{tt("Checkliste")}</button>
        <button
          type="button" className="akt-mehr" data-anker="akte.kontrolle-vorbereiten"
          onClick={() => oeffne(PHASEC_SCHIRME.KONTROLLE)}
          title={tt("Baustellenkontrolle für diese Akte vorbereiten")}
        >{tt("Kontrolle vorbereiten")}</button>
      </div>

      {/* La liste des checklisten est une LECTURE de plus, pas un doublon de
          l'écran : elle dit combien de versions existent, et laquelle est
          figée. Elle vit sous les gestes, là où on la cherche après avoir
          cliqué. */}
      {checklisten && checklisten.length > 0 && (
        <div className="akt-klein akt-quelle">
          {tt("Checklisten in dieser Akte")}: {checklisten.length}
          {checklisten.some((d) => d.zustand === Z_UNTERSCHRIEBEN)
            ? ` · ${tt("eine unterschriebene Fassung ist eingefroren")}`
            : ""}
        </div>
      )}

      {/* Le drapeau du dossier inconnu, en toutes lettres — jamais un vide. */}
      {abgleich && abgleich.stand === ABGLEICH.OHNE_AKTE && (
        <div className="akt-hinweis akt-warn">{tt(AKTE_UNBEKANNT)}</div>
      )}
      {/* UNE LECTURE REFUSÉE SE DIT. Sans cette ligne, l'écran montrerait
          « noch kein Dokument » pour une lecture qui a ÉCHOUÉ — le n°450,
          mot pour mot : un inconnu rendu comme un fait. */}
      {dokQ.isError && (
        <div className="akt-fehler" role="alert">{tt("Die Dokumente konnten nicht gelesen werden.")}</div>
      )}
      {aktenFehlt && <div className="akt-fehler" role="alert" data-anker="akte.akten-fehler">{tt(AKTEN_LESEFEHLER)}</div>}
    </section>
  );
}
