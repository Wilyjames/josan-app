// ============================================================
//  UnbestaetigtBoard — vue Dispo « Wer hat nicht bestätigt »
//  (PLAN-V2 §5/§7 P2, cahier §3 + §19). Trois volets :
//   1. MA en attente (offen/pendeln/geändert) : ancienneté de la
//      demande (envoi du plan, state:wa), deadline 24 h, stufe de
//      relance — + relance groupée en un clic (Mitteilungen in-app
//      comme le nachfass legacy + liens wa.me pré-remplis).
//   2. Saisie du retour WhatsApp (bestätigt/abgelehnt, semaine ou
//      Schicht) → file de VALIDATION Einsatzleiter : valider applique
//      le statut (quelle:'whatsapp'), refuser rejette — tout horodaté.
//      La décision app la plus récente garde priorité (conflit →
//      planungs_fall documenté, volet 3).
//   3. Planungs-Fälle de la semaine (miroir KV de la table P1).
// ============================================================
import { useLayoutEffect, useMemo, useState } from "react"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import SucheKopf from "../../suche/SucheKopf.jsx"; import { zuSchirm } from "../../suche/ziel.js"; import { bestaetigungSuchQuellen, ubSchluessel } from "../sucheQuellen.js"; import { boardStilEinsetzen } from "../boardStil.js"; import LinienIcon from "../../gemeinsam/LinienIcon.jsx";   /* SUCHE-MODULE L5 ; M40-BV1 04.12 : porte visuelle du board (feuille du board seul, sur cette ligne : les bancs citent les lignes) */
import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { ErsatzZwilling } from "../../zwillingRegler/verhalten/AlarmZwilling.jsx"; import { AushangVorSchicht } from "../../zwillingRegler/verhalten/AushangVorSchicht.jsx"; import { ubNachStunden } from "../../zwillingRegler/verhalten/listenNachStunden.js";
import { tt, activeLocale } from "../../../i18n.js"; import Hinweis from "../../../components/Hinweis.jsx";   // MOBIL-B (30.11.2026) · P2-5 : le `title` au tap et au focus
import { frage } from "../../../lib/frage.js"; import PlanGeoeffnetZeile from "./PlanGeoeffnetZeile.jsx";
import { isoTageLesbar } from "../../../lib/dates.js"; import { waLink, uid, gleicherName, namensSchluessel } from "../../../lib/format.js";
import { maVon, gehoertPerson, gruppenSchluessel, werZeile } from "../rueckMaId.js";   // n°149 : la fiche de la ligne par son maId (A22, AUS)
// S38 (05.09.2026) : `schreibRollen` — pour NOMMER qui détient le domaine
// dans le message de refus, au lieu de laisser deviner ce qu'il aurait fallu être.
import { DROLE_LABEL, schreibRollen } from "../../../lib/roles.js";
import { weekEinsaetze, geplanteSchicht } from "../../../lib/woche.js";
// 07.10.2026 — LE MÊME FABRICANT QUE L'ÉCRAN D'ENVOI. La relance écrivait son
// propre texte : jour, heure, chantier, et rien d'autre. Or celui qu'on relance
// est précisément celui qui n'a pas encore lu son plan.
import { planErinnerung } from "../../../lib/planNachricht.js";
// n°159 — « un rôle n'est jamais un auteur » : la garde de la maison, et
// l'acteur de session que chaque login / changement de profil déclare.
import { akteurPerson, verlaufAkteur } from "../../../lib/verlauf.js";
// §3.4 — l'escalade des relances, pilotée par le temps qui reste ;
// et les quatre canaux par lesquels une réponse peut arriver.
import { relanceStufe, stundenBisNaechste, BESTAETIGUNG_QUELLEN, QUELLE_WORT } from "../versionierung.js";
import { rechteDienst } from "../../../lib/dienste.js";
import { sKey, wKey, schichtEnde, farbeFuer, standProPerson } from "../logic.js";
import { useMinutenTakt } from "../hooks.js";
import { neueRueckmeldung, vorZeit, zuruecknehmbar } from "../rueck.js"; import { rufSchluesselFuer, rufGegenSchluesselFuer } from "../sendeSchluessel.js"; import { erinnernGlockeAn, erinnerungenAblegenMitGlocke } from "../erinnernGlocke.js";
// 16.10.2026 · BUGS-947 S095-7/S095-8 — la projection v1 se bâtit sur ce que
// le MAGASIN porte, pas sur la copie que ce rendu-ci a reçue en props.
import { sGet } from "../../../lib/storage.js";
import { rueckRepository, CONF_KEY, CONF2_KEY, RUECK_KEY, FAELLE_KEY } from "../repository.js"; import { LeseFehlerHinweis } from "../../../components/LeseFehler.jsx"; import { oderLuecke, zahlOderStrich } from "../../../lib/planUngelesen.js"; const BEST_QUELLEN = [CONF_KEY, CONF2_KEY];
// §14.1 — l'écran ne décide plus qui a le droit ni ce qu'il faut rafraîchir :
// il commande, et la commande porte les sept étapes.
import { rueckmeldungErfassen, rueckmeldungValidieren, rueckmeldungZuruecknehmen, projektionAus } from "../befehle.js";
import { useQuery } from "@tanstack/react-query"; import { queryClient } from "../../../data/queryClient.js"; import { planungsfaelleAlleAn, faelleAndererWochen } from "../planungsfaelleAlle.js"; import { FaelleNachUrsache } from "../fallGruppe1223.jsx"; import { fallZahl } from "../fallGruppen1223.js";   // F3 C03 (30.11) : les Fälle des autres semaines
import { useUnbestaetigt } from "../hooks.js"; import { zweiOrteKommend, ZWEI_ORTE_TEXT } from "../../../lib/planung/zweiOrte1224.js"; import { FolgenZweiOrte } from "../../zwillingFolgen/FolgenTor.jsx"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx";   /* Z1 5b (13.12) : aperçu d'impact, clé zwilling:modul_band_1213 */ import { schichtFreigegeben } from "../../einsatzsteuerung/planSenden.js"; import BestaetigungRisikoPanel, { RisikoChip } from "../../zwillingRegler/verhalten/BestaetigungRisiko.jsx"; import { useBestaetigungRisiko } from "../../zwillingRegler/verhalten/useBestaetigungRisiko.js"; import { risikoReihe } from "../../zwillingRegler/verhalten/bestaetigungRisiko.js";   /* Z1 fix 5 (13.12) : risque d'abord, clé zwilling:modul_verhalten_1213 (AUS : rien lu, ordre d'hier) */
import { namenUngelesen } from "../../verwaltung/nameUngelesen1223.js"; import { useAbwesenheitsPruefer } from "../../abwesenheit/useAbwesenheitsPruefer.js"; import AblehnungKorrigieren from "./AblehnungKorrigieren.jsx"; import ZwillingHier from "../../../components/loesen/ZwillingHier.jsx"; import { absageSachen, fallSachen, fallStadt, zusageSachen } from "../zwillingBest1225.js"; import { mitRueckwegAn } from "../alleErinnern1225.js"; import { faul } from "../../../components/FaulerBildschirm.jsx"; const ErinnertStand = faul(() => import("./ErinnertStand.jsx"), { still: true });   /* erst nach dem Druck, mit seinem Stil (décision 118) */   // HOTFIX 10.11.2026 (Proprietaire) : « rattraper une Schicht qui a été abgelehnt, avec Grund » (même ligne : numéros cités par LAUF-4)

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const schichtLabel = (e) => `${TAGE[e.tag] || "?"} ${e.uhrzeit || ""} · ${e.baustelle || "Einsatz"}${e.funktion ? ` · ${e.funktion}` : ""}`;   // PR-dispo-f-02 (11.11.2026) : deux fonctions le même jour → deux lignes distinctes
// 12.10.2026 — l'état d'une Schicht dans le panneau de saisie, avec les mots
// que les puces du board emploient déjà (aucun libellé neuf).
const ST_WORT = { bestaetigt: "bestätigt", offen: "offen", pendeln: "unsicher",
  geaendert: "neu zu bestätigen", abgelehnt: "abgelehnt" };

const RELANCE_FARBE = { ersatz: "rot", el_alarm: "rot", prioritaer: "orange",
  einfach: "grau", keine: "gruen" };
// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S096-2 — LES CLEFS D'ENVOI ENCORE OUVERTES.
//
//  Une clef par (semaine · nom · étendue · Schicht), et pas une seule pour
//  tout l'écran : ce tableau transcrit des paroles de personnes différentes,
//  et une clef partagée ferait avaler la transcription de QUELQU'UN D'AUTRE.
//  Hors du composant, et non dans un `useRef`, pour deux raisons : la clef
//  nomme un ENVOI, pas un rendu — elle doit survivre à un remontage de
//  l'écran entre l'échec de la validation et le second essai — et la règle
//  `react-hooks/refs` interdit, à raison, de lire un ref depuis une fonction
//  que le rendu construit. Elle est retirée dès que la chaîne a réussi.
// ------------------------------------------------------------
const OFFENE_RUFE = new Map();

export default function UnbestaetigtBoard({ week, wi = 0, hinweise = {}, data, drole, schreibRechte = null, waState, conf, setConf, msgs, setMsgs, toast, antraege = [] }) {
  const ub = useUnbestaetigt(week, { waState }); const zRisiko = useBestaetigungRisiko({ week, zeilen: ub.zeilen, waState });   useLayoutEffect(() => { boardStilEinsetzen(); }, []);   // décision 118 (M10, 05.12) : la feuille du board au premier montage, avant la peinture — plus à l'import
  // F3 C03 (clé bestaetigung:planungsfaelle_alle_1130) : les Planungs-Fälle encore ouverts des AUTRES semaines. AUS : rien n'est lu.
  const alleFaelleAn = planungsfaelleAlleAn();
  const qAlleFaelle = useQuery({ queryKey: ["planungsfaelle", "alle"], queryFn: () => rueckRepository.offeneFaelleAlle(), enabled: alleFaelleAn });
  const andereFaelle = alleFaelleAn ? faelleAndererWochen(qAlleFaelle.data, week && week.tag) : [];
  // 04.11.2026 · AUD-D05-G2-008 — une Schicht couverte par une absence ACCORDÉE
  // (AU bestätigt, Urlaub freigegeben) n'attend plus de réponse : on ne relance
  // pas « bitte bestätigen » un homme malade ou en congé (deckung.js).
  const abwesend = useAbwesenheitsPruefer(antraege, { monday: week && week.monday });
  const [erfassenFuer, setErfassenFuer] = useState(null); // nom du MA (panneau inline)
  const [grund, setGrund] = useState("");
  const [nurUnbest, setNurUnbest] = useState(false); // A16 — « pointer ce qui traîne »
  const [quelle, setQuelle] = useState("whatsapp"); // §3.4 — le canal, enregistré
  const [busy, setBusy] = useState(false); const [erinnertStand, setErinnertStand] = useState(null);   // 25.12. : « Alle erinnern » avec preuve et retour (alleErinnern1225.js)
  // §14.2 — le droit d'inscrire À LA PLACE de quelqu'un vient de la matrice
  // des profils (roles.js), pas d'une liste écrite ici. Il était copié dans
  // cinq écrans, chacun avec sa version.
  // ------------------------------------------------------------
  //  05.09.2026 · S38 — L'ÉCRAN LIT LE RÉGLAGE, ET LE REFUS PARLE.
  //
  //  ① `rechteDienst.darf("bestaetigung", drole)` — sans le troisième
  //  argument. La Geschäftsführung ajoutait `teamleiter` au domaine dans
  //  Stammdaten → Schreibrechte ; ici, rien ne changeait, ni après le F5 ni
  //  après une reconnexion. Le réglage était décoratif. C'est le défaut que
  //  Proprietaire a tranché le 02.09 pour `abschluss` (MonatsAbschluss.jsx l.83) :
  //  « elle rendait la matrice réglable pour rien ».
  //
  //  ② ET LE REFUS ÉTAIT MUET. `{darf && <button …>}` : pour qui n'a pas le
  //  domaine, le bouton n'existait pas — un vide se lit comme une panne, pas
  //  comme un refus. S38 l'écrit en toutes lettres : « le refus doit se dire
  //  aux TROIS endroits : le bouton, le message d'écran, la réponse réseau ».
  //  La réponse réseau parlait déjà (befehle.js, `rechte.fehler`) ; les deux
  //  autres se taisaient. Le bouton reste donc à sa place, `disabled`, et il
  //  PORTE la phrase ; la section la redit en clair et nomme qui détient le
  //  domaine — lu de la matrice, jamais recopié.
  //
  //  La phrase est celle que la maison emploie déjà pour ce refus exact
  //  (App.jsx `tauschAntwortFehler`), traduite dans les six langues : aucun
  //  libellé neuf n'entre ici.
  // ------------------------------------------------------------
  const darf = rechteDienst.darf("bestaetigung", drole || "", schreibRechte);
  const REFUS_BEST = "Nachträglich bestätigt nur die Einsatzleitung — diesem Profil fehlt das Schreibrecht für Bestätigungen.";
  const inhaber = schreibRollen("bestaetigung", schreibRechte)
    .map((r) => tt(DROLE_LABEL[r] || r)).join(", ");
  // §3.4 — quand il faut REMPLACER, proposer des noms. Un remplaçant est
  // ------------------------------------------------------------
  //  05.09.2026 · S02 — CELUI QUI SIGNE À LA PLACE D'UN AUTRE EST UNE
  //  PERSONNE, PAS UN RÔLE.
  //
  //  Ce que cela remplace : `DROLE_LABEL[drole] || "Disposition"`. Cette
  //  valeur part dans `erfasstVon` (la saisie), `entschiedenVon` (la
  //  validation, le refus) — donc, depuis la réparation de `wendeRueckAn`,
  //  jusque dans `erfasst_von` de l'entrée `state:conf2` que relisent la
  //  Personalakte et la carte de la Schicht. Le dossier de Piotr disait alors
  //  « 🖊 Einsatzleiter · in Vertretung » là où le §3.4 promet un NOM : « le
  //  einsatzplanner peut néanmoins confirmer à sa place » — à SA place, sous
  //  SON nom (befehle.js : « une procuration anonyme n'est pas une
  //  procuration : c'est un automate »).
  //
  //  Et la maison le dit déjà ailleurs : `akteurPerson` (n°159) EFFACE tout
  //  libellé de rôle — le Verlauf de ces trois gestes recevait donc `null`
  //  comme auteur et retombait sur l'acteur de session. On lit ici la même
  //  autorité, au lieu de lui donner à manger ce qu'elle rejette. Le libellé
  //  de rôle reste le dernier recours : mieux vaut « Disposition » que rien
  //  quand aucune session n'est déclarée (banc, écran monté nu).
  // ------------------------------------------------------------
  const wer = akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition";
  const sd = data.stammdaten;
  // Un seul balayage de la semaine pour les liens wa.me que le rendu fabrique :
  // `href={waLink(tel, erinnerText(z))}` est évalué LIGNE PAR LIGNE. Le hook
  // vit au-dessus du `if (!week) return null` — un hook derrière un retour
  // conditionnel change d'ordre entre deux rendus.
  // 16.10.2026 · BUGS-947 (apres-train) — UN SEUL INSTANT POUR TOUTE LA PASSE.
  // Le batteur est celui de `useBestaetigung` (S096-7) : une minute suffit,
  // c'est la finesse de la regle. Il fait deux choses que le `new Date()` nu
  // ne faisait pas — il RAPPELLE l'ecran quand l'heure passe, et il donne le
  // meme instant a l'escalade et au « c'est passe », qui se contredisaient
  // quand les deux lectures tombaient de part et d'autre d'une seconde.
  const minute = useMinutenTakt();
  // `minute` n'est pas lu par le corps : c'est le SIGNAL d'invalidation, et
  // c'est la forme que `hooks.js` emploie quatre fois pour la meme raison.
  // eslint-disable-next-line react-hooks/exhaustive-deps -- rappele par la minute
  const jetzt = useMemo(() => new Date(), [minute]);
  const planEins = useMemo(() => weekEinsaetze(week).filter(geplanteSchicht), [week]);
  //  ⑫ ICI, ET PAS PLUS BAS — « un hook derriere un retour » est exactement ce
  //  que le commentaire de ce fichier interdit vingt lignes plus loin, et que
  //  j ai enfreint en posant ces deux-la sous `if (!week) return null`
  //  (f1caecf83, A16 bureau ; trouve par le lot B, 8b659fdcc). Le seul montage
  //  d aujourd hui (App.jsx:5766) ne l atteignait pas — un second aurait rendu
  //  un ecran blanc. `standProPerson` passe par `zaehlende` -> `weekEinsaetze`,
  //  la MEME lecture que `planEins` juste au-dessus : une semaine absente y est
  //  deja sans danger, donc remonter ne change aucun resultat.
  const personen = useMemo(() => standProPerson(week, ub.statusMap, abwesend, gruppenSchluessel), [week, ub.statusMap, abwesend]);
  const zaehlungPro = useMemo(
    () => new Map(personen.map((p) => [p.schluessel, p])), [personen]);   // audit 10.11 (ln m4 = Urlaub m5) : la garde vit dans `hatGeantwortet` (plus bas, train 25)
  // quelqu'un qui n'est pas déjà attendu ailleurs ce jour-là ; sans cette
  // condition on proposerait de déshabiller un chantier pour vêtir l'autre.
  // 16.10.2026 · BUGS-947 S095-6 — LES NOMS SE COMPARENT PAR LEUR CLÉ. Le
  // n°345 (« Hans Müller » et « hans müller » sont le MÊME homme, PARTOUT)
  // vivait dans l'ensemble des refus (`namensSchluessel`) et nulle part
  // ailleurs ici : `busyNamen` indexait le nom BRUT de la ligne et le filtre
  // comparait `n !== z.name`. Un MA déjà attendu ailleurs, écrit avec une
  // majuscule ou une espace de plus, se proposait donc comme Ersatz.
  const ersatzFuer = (z) => {
    const busyNamen = new Set((ub.zeilen || []).map((x) => namensSchluessel(x.name)));
    // 12.10.2026 — un refus décidé par l'Einsatzleitung quitte `ub.zeilen` ;
    // celui qui a refusé n'en devient pas disponible pour autant. On écarte
    // donc tout nom qui porte un refus cette semaine, décidé ou non.
    const abgelehnt = new Set(week ? weekEinsaetze(week)
      .filter((e) => ((ub.statusMap && ub.statusMap.get(e.id)) || {}).st === "abgelehnt")
      .map((e) => namensSchluessel(e.name)) : []);
    // 04.11.2026 · AUD-D05-G2-005 — « verfügbar: » proposait les six PREMIERS
    // noms des Stammdaten, toujours les mêmes, quelle que soit la Schicht. Le
    // remplaçant doit pouvoir TENIR la Funktion de la Schicht à remplacer, ne
    // pas être déjà planifié ce jour-là, ni absent (absence accordée).
    const ziel = [...(z.abgelehnt || []), ...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])][0] || null;
    const code = ziel ? String(ziel.funktion || "").trim().split(/\s+/)[0] : "";
    const amTag = new Set(ziel && week ? weekEinsaetze(week).filter((e) => e.tag === ziel.tag)
      .map((e) => namensSchluessel(e.name)) : []);
    const kann = (m) => !code || !Array.isArray(m.funktionen) || !m.funktionen.length
      || m.funktionen.some((f) => String(f || "").trim().split(/\s+/)[0] === code);
    return ((sd && sd.mitarbeiter) || [])
      .filter((m) => m && m.name && kann(m) && !amTag.has(namensSchluessel(m.name))
        && !(ziel && abwesend({ name: m.name, maId: m.id, tag: ziel.tag })))
      .map((m) => m.name)
      .filter((n) => !gleicherName(n, z.name) && !busyNamen.has(namensSchluessel(n))
        && !abgelehnt.has(namensSchluessel(n)))
      .slice(0, 6);
  };
  const telOf = (n, id) => { const m = maVon(sd, n, id); return (m && m.tel) || ""; };
  // 12.10.2026 — pour solder sa cloche « Bitte bestätigen » (Wortlaut 477).
  const maIdOf = (n, id) => { const m = maVon(sd, n, id); return (m && m.id) || null; };

  if (!week) return null;
  const alleVon = (name, maId) => weekEinsaetze(week)
    .filter((e) => (e.wirk.zaehlt || e.unbestaetigt) && gehoertPerson(e, { name, maId }));   // n°320
  // §3.4 — après la fin de la Schicht, le Mitarbeiter ne peut plus répondre :
  // ce qu'on inscrit alors, on l'inscrit À SA PLACE. Motif obligatoire.
  const vergangen = (e) => { const en = schichtEnde(e, week.monday); return !!en && jetzt > en; };

  // ---- Projection v1 (state:conf) : la clé v1 garde son écrivain historique
  //      (setConf legacy). Le VERT vient des impacts de la commande — cet
  //      écran relisait le magasin pour recalculer ce qu'elle venait de
  //      calculer, avec sa propre copie de la règle.
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S095-7 / S095-8 — LA PROJECTION ÉCRASAIT CE QUI
  //  AVAIT BOUGÉ PENDANT L'ATTENTE.
  //
  //  `projiziere` tourne APRÈS les `await` de la commande, et il reconstruisait
  //  la carte v1 entière à partir de `conf` — la copie reçue en props au
  //  MOMENT DU RENDU. Tout ce qui s'était écrit entre-temps (une autre action
  //  de ce même écran avant son re-rendu, une synchronisation) repartait :
  //  une semaine confirmée se perdait, ou une semaine reprise revenait. Deux
  //  gestes rapides, et le second effaçait le premier.
  //
  //  La forme fonctionnelle (`setConf(c => …)`) n'est PAS disponible : `setConf`
  //  n'est pas un setter React mais l'écrivain de l'app (App.jsx l.1975), qui
  //  prend une VALEUR et la miroite. On relit donc le magasin — la même clé,
  //  son seul écrivain — et on bâtit la valeur sur CE qu'il porte vraiment.
  // ------------------------------------------------------------
  const projiziere = async (name, auswirkungen) => {
    const gruen = projektionAus(auswirkungen);
    if (gruen == null) return;
    const key = wKey(week.tag, name);
    let frisch = conf || {};
    try { frisch = (await sGet(CONF_KEY, {})) || {}; }
    catch (e) { console.warn("[bestaetigung] projektion — Magasin nicht lesbar", e); }
    if (gruen && !frisch[key]) setConf({ ...frisch, [key]: new Date().toISOString() + "|whatsapp" });
    else if (!gruen && frisch[key]) { const n = { ...frisch }; delete n[key]; setConf(n); }
  };

  // ---- 1) Relance groupée : Mitteilung in-app (comme le nachfass legacy)
  //      + Erinnerung horodatée (stufe) + liens wa.me pré-remplis.
  // ------------------------------------------------------------
  //  07.10.2026 — LA RELANCE PORTE LE PLAN, PAS SON INDEX.
  //
  //  Mesuré à l'écran (KW 41) : le message partait avec
  //      « • Mo 07:00-15:00 · Bf Offenbach Main »
  //  et rien de plus. Ni Treffpunkt, ni route, ni Ansprechpartner, ni Sakra,
  //  ni équipe, ni matériel, ni Hinweis — c'est-à-dire tout ce que
  //  `planNachricht` écrit depuis le n°64 et que le premier envoi, lui,
  //  emporte. On demandait donc à l'homme de confirmer un travail dont on
  //  venait de lui retirer la description.
  //
  //  Le texte vient désormais du MÊME fabricant que l'écran d'envoi
  //  (`planErinnerung` = en-tête de rappel + corps du plan), dans la langue de
  //  SA fiche, et il NOMME les jours qui attendent encore sa réponse.
  // ------------------------------------------------------------
  // AUD-D05-G2-008 : les jours qui attendent ENCORE une réponse — sans ceux
  // qu'une absence accordée couvre (le « pendeln » posé par le conflit AU en fait partie).
  const nochWartend = (z) => [...z.offen, ...z.pendeln, ...z.geaendert].filter((e) => !abwesend(e));
  const erinnerText = (z) => planErinnerung({
    name: z.name, week, eins: planEins.filter((e) => !gleicherName(e.name, z.name) || gehoertPerson(e, z)), wi, hinweise, sd,
    wartend: nochWartend(z),
    stufe: z.stufe, sprache: (maVon(sd, z.name, z.maId) || {}).sprache || "", wochen: (data && data.weeks) || null,
  });
  // On ne relance QUE ceux dont on attend encore une réponse. Envoyer
  // « bestätige deinen Wochenplan (0 offen) » à quelqu'un qui vient de refuser
  // avec un motif, c'est lui répondre qu'on ne l'a pas lu.
  const frei = (n) => !week || schichtFreigegeben({ tag: week.tag, monday: week.monday, name: n, waState }); const zuErinnern = ub.zeilen.filter((z) => z.wartend > 0 && nochWartend(z).length > 0 && frei(z.name)); // W3 : on ne relance pas pour une semaine à venir qu'il n'a pas reçue (planSenden.js:78) — il ne peut pas encore confirmer
  const alleErinnern = async () => {
    if (ub.laedt || !zuErinnern.length || busy) return; const rueckweg = mitRueckwegAn();
    // Un envoi groupé : la boîte NOMME qui va recevoir la relance.
    if (!rueckweg && !await frage({
      titel: tt("Unbestätigte erinnern?"), gefahr: false,
      text: `${zuErinnern.length} ${tt("Mitarbeiter erhalten eine Erinnerung per App-Mitteilung.")}`,
      details: zuErinnern.map((z) => z.name).join(", "),
      okLabel: tt("Erinnern"),
    })) return;
    setBusy(true);
    try {
      const now = new Date().toISOString();
      // ------------------------------------------------------------
      //  17.09.2026 — UN CRAN D'ESCALADE NE SE MONTE QUE POUR CELUI À QUI
      //  L'ON A ENVOYÉ QUELQUE CHOSE.
      //
      //  La liste `add` sautait déjà les noms que `maByName` ne retrouve pas
      //  aux Stammdaten — et un tel nom existe : la ligne du board naît du
      //  PLAN (`unbestaetigteZeilen` parcourt `weekEinsaetze`), donc une
      //  cellule suffit à la créer, fiche ou pas. `erinnern`, lui, montait
      //  le cran de TOUS les `zuErinnern`. Ces hommes-là n'ont ni Mitteilung
      //  ni numéro (`telOf` passe par le même `maByName`) : aucun canal, et
      //  pourtant la ligne affichait « 2× erinnert », jusqu'à « Eskalation
      //  Teamleitung » pour des rappels que personne n'a jamais reçus. Le
      //  toast, lui, comptait les Mitteilungen et taisait l'écart.
      //
      //  La fiche ne connaît qu'une seule population : « une App-Mitteilung
      //  part pour chacun, PUIS erinnern monte le stufe ». On la suit en
      //  n'inscrivant que les joignables — et on NOMME les autres, pour que
      //  la Disposition aille compléter les Stammdaten au lieu de croire
      //  qu'elle a relancé tout le monde.
      // ------------------------------------------------------------
      const erreichbar = []; const ohneStamm = [];
      zuErinnern.forEach((z) => { const m = maVon(sd, z.name, z.maId);
        if (m) erreichbar.push({ z, m }); else ohneStamm.push(z.name); });
      // 07.10.2026 — LA MITTEILUNG PORTE LE MÊME DOCUMENT QUE LE WHATSAPP.
      // Elle tenait en « ⏰ Wochenplan bestätigen · KW 41 · 5 offen » : six
      // mots pour redemander une semaine de travail. Celui qui n'a pas de
      // numéro ne recevait QUE cela — et c'est précisément l'homme à qui
      // l'app est le seul canal.
      const add = erreichbar.map(({ z, m }) => ({ id: uid(), maId: m.id, name: z.name,
        from: "dispo", topic: "allgemein",
        text: erinnerText(z), ts: now, rd: true, rm: false }));
      //  Les deux phrases qui nomment le reste sont celles que le matériel
      //  emploie déjà pour un porteur injoignable (MaterialVerfolgung.jsx
      //  l.1034) : elles vivent dans les cinq langues, et le même écart se
      //  lit partout de la même façon. Une tournure neuve aurait dit la même
      //  chose en allemand seul, aux cinq sixièmes de la maison.
      const rest = ohneStamm.length
        ? ` · 📵 ${ohneStamm.join(", ")} — ${tt("Keine Kontaktdaten hinterlegt")}`
        : "";
      // Personne de joignable : rien n'est parti, rien ne monte, et l'écran
      // le dit — un « Erinnerung gesendet — 0 MA » se lit comme un succès.
      if (!add.length) { toast(`${tt("Niemand angesprochen")}${rest}`, "err"); return; }
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S096-1 — TROIS CHOSES DANS LE MAUVAIS ORDRE.
      //
      //  ① Les onglets wa.me s'ouvraient APRÈS l'attente du magasin : un
      //  bloqueur de fenêtres les arrête alors tous, et le toast annonçait
      //  quand même « Erinnerung gesendet ». Ils partent donc d'abord, au plus
      //  près du geste.
      //  ② `setMsgs` posait les Mitteilungen AVANT que `erinnern` ne réussisse :
      //  un échec du magasin laissait des messages in-app pour une relance que
      //  le compteur d'escalade n'a jamais enregistrée. Elles attendent la
      //  réussite.
      //  ③ Il n'y avait qu'un `finally`, pas de `catch` : un refus de la porte
      //  ne disait rien et repartait en rejet de promesse non capté.
      // ------------------------------------------------------------
      erreichbar.forEach(({ z }) => { const tel = telOf(z.name, z.maId);
        if (tel) window.open(waLink(tel, erinnerText(z)), "_blank", "noopener"); });
      const mitGlocke = erinnernGlockeAn(); if (!mitGlocke) await rueckRepository.erinnern(week.tag, erreichbar.map(({ z }) => z.name));   // n°152 (21.11) : sous la clé, l'échelon monte APRÈS l'écriture acceptée des Mitteilungen (`danach`) ; clé éteinte : d'abord, comme avant
      const abgelegt = mitGlocke ? await erinnerungenAblegenMitGlocke({ add, msgs, setMsgs, danach: () => rueckRepository.erinnern(week.tag, erreichbar.map(({ z }) => z.name)) }) : (setMsgs([...(msgs || []), ...add]), true);   // M8 nuit 21.11 : sous la clé bestaetigung:erinnern_glocke_1121 (AUS), liste fraîche + verdict + cloche en tâche de fond (erinnernGlocke.js)
      if (abgelegt) toast(`${tt("Erinnerung gesendet")} — ${add.length} MA · Stufe +1${rest}`);
      if (abgelegt && rueckweg) setErinnertStand({ add, tag: week.tag, namen: erreichbar.map(({ z }) => z.name), ts: now, whatsapp: erreichbar.some(({ m }) => !!m.tel) }); ub.refresh();
    } catch (e) { toast(e.message, "err"); } finally { setBusy(false); }
  };

  // ---- 2) Erfassen du retour WhatsApp, appliqué tout de suite
  // ------------------------------------------------------------
  //  12.10.2026 — Proprietaire, en urgence : « quand l'Einsatzleiter veut bestätigen
  //  manuellement la Schicht, on lui demande d'attendre la décision de
  //  l'Einsatzleitung ». La saisie posait le retour dans la file et
  //  répondait « wartet auf Validierung durch die Einsatzleitung » — à
  //  l'Einsatzleitung elle-même : `rueckmeldungErfassen` et
  //  `rueckmeldungValidieren` exigent le MÊME domaine (`bestaetigung`), donc
  //  celui qui saisit est toujours celui qui validerait. Le nom restait
  //  rouge jusqu'à un second clic que personne ne comprenait.
  //  La saisie VALIDE donc dans la foulée, sous le même nom : les deux lignes
  //  du Verlauf restent (erfasst, validiert), le vert vient des impacts de la
  //  commande comme pour `validiere`. La file ne garde que les retours déjà
  //  en attente d'avant ce jour.
  // ------------------------------------------------------------
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S096-2 — UN SECOND ESSAI POSAIT UN SECOND RETOUR.
  //
  //  `erfasse` enchaîne `erfassen` puis `validieren`. Quand la seconde échoue
  //  (mois clos, droit retiré, réseau), celui qui réessaie repassait par
  //  `erfassen` avec une clef NEUVE : la file de l'Einsatzleitung recevait un
  //  deuxième retour pour la même parole, chacun se laissant valider.
  //
  //  La clef de l'ENVOI est donc gardée par (nom · étendue · Schicht) — jamais
  //  une clef unique pour tout l'écran, ce que le commentaire de D-IDEM
  //  interdit explicitement : ce tableau appelle `erfasse` pour des noms et
  //  des Schichten différentes. Elle est jetée dès que la chaîne complète a
  //  réussi : une transcription vraiment neuve en reçoit une autre.
  // ------------------------------------------------------------
  const erfasse = async (name, umfang, antwort, schichtKey, maId) => {
    if (busy) return;
    const rufSchluessel = rufSchluesselFuer({ tag: week.tag, name, maId, umfang, schichtKey, antwort });   // revue 11.11 (D1, sendeSchluessel.js) : la réponse fait partie de l'envoi — ✓ refusé puis ✕ n'écrit plus « bestätigt »
    OFFENE_RUFE.delete(rufGegenSchluesselFuer({ tag: week.tag, name, maId, umfang, schichtKey, antwort })); if (!OFFENE_RUFE.has(rufSchluessel)) OFFENE_RUFE.set(rufSchluessel, "r-" + uid() + uid());   // M10-B1 (04.12) : ✓ échoué → ✕ → ✓ reprenait le PREMIER retour (sauté, Schicht rouge) ; la réponse opposée perd sa clef (même ligne : les bancs citent les lignes du board)
    setBusy(true);
    try {
      const rueckmeldung = {
        ...neueRueckmeldung({
          tag: week.tag, name, maId, umfang, schichtKey: schichtKey || null, antwort,
          // §3.4 : sur une Schicht passée le motif vaut pour un accord comme
          // pour un refus — il dit pourquoi c'est inscrit après coup.
          grund: grund.trim() || null, quelle, erfasstVon: wer }),
        // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchée par Proprietaire) — LA
        // CLEF DE CETTE TRANSCRIPTION. `neueRueckmeldung` frappe un id NEUF à
        // chaque appel : deux transcriptions de la même parole posaient deux
        // retours dans la file de l'Einsatzleitung, chacun se laissant
        // valider — la maison croyait avoir reçu deux réponses d'un homme qui
        // n'avait parlé qu'une fois. La clef, elle, nomme l'ENVOI.
        //  Elle est frappée PAR GESTE, et gardée par (nom · étendue · Schicht)
        // seulement : ce tableau appelle `erfasse` pour des noms et des
        // Schichten différentes, et réutiliser la clef du clic précédent
        // ferait avaler une transcription qui concerne QUELQU'UN D'AUTRE. Ce
        // qu'elle couvre, c'est le même envoi REJOUÉ — la file hors-ligne
        // renvoie la charge telle quelle, clef comprise, et (BUGS-947 S096-2)
        // le second essai après un refus de la validation.
        clientRequestId: OFFENE_RUFE.get(rufSchluessel),
      };
      // S38 : la surcharge voyage avec le rôle — la porte juge la MÊME chose
      // que l'écran, sinon l'un ouvre ce que l'autre refuse.
      // ------------------------------------------------------------
      //  15.10.2026 — ET LA VALIDATION REPREND L'ID QUE LA PORTE A RANGÉ,
      //  PAS CELUI DE L'OBJET LOCAL. C'était la question laissée ouverte par
      //  D-IDEM, et la porte y répond d'elle-même : `rueckRepository.erfassen`
      //  rend TOUJOURS le retour tel qu'il est AU MAGASIN — le neuf quand il
      //  écrit, et le PREMIER quand la clef a déjà été vue
      //  (`bestaetigung/repository.js:517`). Sur un envoi rejoué, `rueckmeldung.id`
      //  désigne donc un retour qui n'a jamais été rangé, et la validation qui
      //  suit viserait un id introuvable : la chaîne erfasse → validiere se
      //  casserait dans un flux qui écrit de la PRÉSENCE. On lit le retour
      //  rendu, et le repli garde l'ancien chemin si une porte ne rend rien.
      // ------------------------------------------------------------
      const { ergebnis: erfasst } = await rueckmeldungErfassen({ week, drole, schreibRechte, rueckmeldung, nachConf2: true });   // LOHN 18.11 ticket M3 (b) : sous bestaetigung:erfassen_nach_conf2_1118 (AUS), conf2 d'abord
      const { ergebnis: res, auswirkungen } = await rueckmeldungValidieren({
        week, drole, schreibRechte, id: (erfasst && erfasst.id) || rueckmeldung.id,
        entschiedenVon: wer, maId: maIdOf(name, maId) });
      // 12.10.2026 — sur UNE Schicht, le panneau reste ouvert : la ligne passe
      // au vert sous les yeux de celui qui vient de cliquer, et les suivantes
      // attendent avec le même motif. Il se ferme sur « Ganze Woche ».
      // SIM5 (revue O4 ②) : sur « Ganze Woche », fermé et vidé APRÈS un geste qui a porté — plus bas.
      if (res) {
        await projiziere(name, auswirkungen); if (umfang === "woche") { setErfassenFuer(null); setGrund(""); }
        const ueber = (res.uebersprungen || []).length;
        toast(`${tt("Erfasst — gilt sofort und fließt in die Planung ein")} · ${name} · `
          + `${(res.angewendet || []).length} ${tt("Schichten übernommen")}`
          + (ueber ? ` · ${ueber} ${tt("übersprungen (neuere Entscheidung gilt)")}` : ""));
      } else if (erfasst && erfasst.st === "validiert") toast(tt("Diese Rückmeldung wurde bereits übernommen — nichts doppelt angewendet")); else toast(tt("Diese Rückmeldung ist nicht mehr offen — es wurde nichts übernommen"), "err");   // SIM5 : le rejeu d'un geste qui a porté n'est pas « rien repris » (revue O4 ①)
      // La chaîne complète a réussi : la clef de cet envoi n'a plus à vivre.
      OFFENE_RUFE.delete(rufSchluessel);
      await ub.refresh();
    } catch (e) { toast(tt(e.message), "err"); } finally { setBusy(false); }
  };

  // ---- Validation / refus Einsatzleiter (horodaté, tracé)
  // ============================================================
  //  DÉCISION DE LA SESSION, 04.09.2026 (audit §F, sur recommandation).
  //  Les décisions NON destructrices mais importantes qui se prennent d'un
  //  clic direct reçoivent aussi la question « Bist du sicher ? » — SANS le
  //  mot irréversible, puisqu'elles restent révisables (le Mitarbeiter peut
  //  répondre à nouveau, et « es gilt immer die ZULETZT getroffene
  //  Entscheidung »).
  //  Ici l'acte écrit dans le plan À LA PLACE de quelqu'un : il applique une
  //  réponse recueillie au téléphone ou par WhatsApp à toute une semaine de
  //  Schichten. Son jumeau « ✕ Verwerfen » demande désormais (A1-20) ; laisser
  //  celui-ci muet ferait exactement le déséquilibre que l'audit reproche.
  //  `gefahr: false` est ASSUMÉ : c'est un acte positif, pas une destruction.
  // ============================================================
  const validiere = async (r) => {
    if (busy) return;
    if (!await frage({
      titel: tt("Rückmeldung übernehmen?"), gefahr: false,
      text: `${r.name} · ${r.umfang === "woche" ? tt("Ganze Woche") : tt("Schicht")} · `
        + (r.antwort === "bestaetigt" ? tt("bestätigt") : tt("abgelehnt")),
      details: tt("Die Antwort zählt danach wie eine Bestätigung in der App und wird auf den Plan angewendet.")
        + (r.grund ? `\n${tt("Grund")}: „${r.grund}“` : "")
        + `\n${tt("empfangen über")}: ${tt(QUELLE_WORT[r.quelle] || QUELLE_WORT.whatsapp)}`,
      okLabel: tt("Validieren & übernehmen"),
    })) return;
    setBusy(true);
    try {
      const { ergebnis: res, auswirkungen } = await rueckmeldungValidieren({
        week, drole, schreibRechte, id: r.id, entschiedenVon: wer, maId: maIdOf(r.name, r.maId) });
      if (res) {
        await projiziere(r.name, auswirkungen);
        const ueber = (res.uebersprungen || []).length;
        toast(`${(res.angewendet || []).length} ${tt("Schichten übernommen")}` +
          (ueber ? ` · ${ueber} ${tt("übersprungen (neuere Entscheidung gilt)")}` : ""));
      } else toast(tt("Diese Rückmeldung ist nicht mehr offen — es wurde nichts übernommen"), "err");   // SIM5 : un geste qui ne porte pas le dit
      await ub.refresh();
    } catch (e) { toast(tt(e.message), "err"); } finally { setBusy(false); }
  };
  // ============================================================
  //  RÈGLE DE PROPRIETAIRE, 04.09.2026 · audit A1-20.
  //  « ✕ Verwerfen » jetait la réponse d'un Mitarbeiter — recueillie par
  //  téléphone ou par WhatsApp, souvent la seule trace de ce qu'il a dit —
  //  sur un seul clic, sans un mot. Le retour n'est PAS restaurable : le
  //  registre le marque « verworfen » et la file ne le repropose jamais.
  //  D'où le rouge, la phrase, et le motif obligatoire : quelqu'un devra
  //  pouvoir dire pourquoi la parole du Mitarbeiter n'a pas été retenue.
  // ============================================================
  const verwerfe = async (r) => {
    if (busy) return;
    const a = await frage({
      titel: tt("Rückmeldung verwerfen?"),
      text: `${r.name} · ${r.umfang === "woche" ? tt("Ganze Woche") : tt("Schicht")} · `
        + (r.antwort === "bestaetigt" ? tt("bestätigt") : tt("abgelehnt")),
      details: tt("Die erfasste Antwort des Mitarbeiters wird nicht übernommen und verschwindet aus der Validierung. Dieser Schritt kann nicht rückgängig gemacht werden — die Antwort müsste neu erfasst werden."),
      gefahr: true,
      eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true },
      okLabel: tt("Rückmeldung verwerfen"),
    });
    if (!a.ok) return;
    setBusy(true);
    try {
      await rueckRepository.verwerfen({ id: r.id, entschiedenVon: wer, grund: a.text.trim() });
      toast(tt("Rückmeldung verworfen — nichts wurde geändert"));
      ub.refresh();
      // 16.10.2026 · BUGS-947 S096-3 — il n'y avait qu'un `finally` : un refus
      // de la porte ne disait rien et repartait en rejet non capté, alors que
      // ses trois voisins (erfasse, validiere, nimmZurueck) toastent.
    } catch (e) { toast(e.message, "err"); } finally { setBusy(false); }
  };

  // ============================================================
  //  12.10.2026 — Proprietaire : « le chemin retour doit pouvoir se faire ».
  //  Une décision de l'Einsatzleitung (validée ici ou saisie par
  //  « Rückmeldung erfassen ») se reprend : les Schichten retrouvent leur état
  //  d'avant. Même question que pour valider — un acte positif, révisable,
  //  `gefahr: false` ; les phrases sont celles que la maison emploie déjà pour
  //  un retour arrière, dans les cinq langues.
  // ============================================================
  const alleErledigt = async (faelle) => { if (busy) return; setBusy(true); let n = 0; try { for (const f of faelle) { await rueckRepository.fallErledigt(f.id, wer); n++; } toast(`${n} ${tt("Fälle als entschieden markiert")}`); } catch (e) { toast(`${n} ${tt("von")} ${faelle.length} ${tt("markiert")} — ${e.message}`, "err"); } finally { setBusy(false); ub.refresh(); } }; const nimmZurueck = async (r) => {
    if (busy) return;
    // 17.10.2026 (BUGS-947 · train 4, G2) — LE RETOUR PORTE SON MOTIF : des
    // Schichten retrouvent leur etat d'avant, et le Verlauf doit dire
    // pourquoi. La porte l'exige (« Grund ist Pflicht ») ; l'ecran pose la
    // meme question, champ obligatoire.
    const a = await frage({
      titel: tt("Rückgängig") + "?", gefahr: false,
      text: `${r.name} · ${r.umfang === "woche" ? tt("Ganze Woche") : tt("Schicht")} · `
        + (r.antwort === "bestaetigt" ? tt("bestätigt") : tt("abgelehnt")),
      details: tt("Eine festgehaltene Entscheidung lässt sich zurücknehmen; sie verschwindet nicht einfach."),
      eingabe: { label: tt("Grund"), pflicht: true, mehrzeilig: true },
      okLabel: tt("Ja, rückgängig machen"),
    });
    if (!a.ok) return;
    setBusy(true);
    try {
      const { ergebnis: res, auswirkungen } = await rueckmeldungZuruecknehmen({
        week, drole, schreibRechte, id: r.id, entschiedenVon: wer, grund: a.text });
      if (res) {
        await projiziere(r.name, auswirkungen);
        const ueber = (res.uebersprungen || []).length;
        toast(`${tt("Entscheidung zurückgenommen")} · ${r.name}`
          + (ueber ? ` · ${ueber} ${tt("übersprungen (neuere Entscheidung gilt)")}` : ""));
      } else toast(tt("Diese Entscheidung ist nicht mehr gültig — es wurde nichts zurückgenommen"), "err");   // SIM5 : un geste qui ne porte pas le dit
      await ub.refresh();
    } catch (e) { toast(tt(e.message), "err"); } finally { setBusy(false); }
  };

  const chip = (n, cls, lbl) => n > 0 && <span className={"ub-chip " + cls}>{n} {tt(lbl)}</span>; const hatGeantwortet = (z) => { const p = zaehlungPro.get(gruppenSchluessel(z)); return !!(p && p.n > 0) || (z.abgelehnt || []).length > 0; };   // audit 10.11 Urlaub m5 : « Plan noch nicht gesendet — vorher kann er nicht bestätigen » à côté de « 8/9 bestätigt » — une réponse déjà là (saisie stellvertretend, ou envoi non noté) dément la phrase
  // 12.10.2026 — TOUT ce qui a été décidé cette semaine, pas les six derniers :
  // une décision qu'on ne voit plus ne peut pas se reprendre.
  const wann = (r) => String(r.zurueckgenommen_am || r.entschieden_am || "");
  const entschiedene = ub.rueck.filter((r) => r.st !== "offen")
    .sort((a, b) => wann(b).localeCompare(wann(a)));
  const erledigteFaelle = ub.faelle.filter((f) => f.status !== "offen").length;
  // 12.10.2026 — « on doit voir les bestätigt et les non bestätigt » : la
  // semaine en deux listes de noms, lues du MÊME tri-état que les couleurs du
  // plan (vert : toutes ses Schichten confirmées ; rouge : au moins un refus).
  // 22.10.2026 · A16 — CE `for` ETAIT LA TROISIEME ECRITURE DE LA REGLE.
  // « cette Schicht compte-t-elle ? » (`e.wirk.zaehlt || e.unbestaetigt`) se
  // decidait ici, dans `zaehlende` (logic.js:253) et dans la coque : trois
  // copies qui auraient diverge au premier motif ajoute — le n°97. Le stand
  // vient maintenant du juge du module, qui rend AUSSI le `{n,m}` de chacun :
  // le bureau pouvait dire qui n'avait pas repondu, jamais SUR COMBIEN.
  //  LES DEUX `useMemo` DE CE STAND SONT REMONTES AU-DESSUS DU RETOUR PRECOCE
  //  (plus haut, a cote de `planEins`). Ils etaient ICI, derriere
  //  `if (!week) return null`, et le nombre de crochets changeait donc d un
  //  rendu a l autre — ma faute, posee avec l A16 bureau (f1caecf83) et
  //  mesuree par le lot B (8b659fdcc). Le motif de la REGLE reste ici, ou on
  //  lit le stand ; seuls les crochets ont bouge.
  const stand = {
    bestaetigt: personen.filter((p) => p.m > 0 && p.n === p.m).map((p) => p.name),
    abgelehnt: personen.filter((p) => p.stati.includes("abgelehnt")).map((p) => p.name),
  };
  const abgelehnteSchichten = planEins.map((e) => ({ e, st: ub.statusMap && ub.statusMap.get(e.id) })).filter((x) => x.st && x.st.st === "abgelehnt"); const amText = (iso) => iso ? new Date(iso).toLocaleString(activeLocale(),   // HOTFIX 10.11.2026 — CHAQUE REFUS DE LA SEMAINE, ET SON GESTE DE CORRECTION : un refus déjà « entschieden » (inscrit en Vertretung) quitte « Wer hat nicht bestätigt » (rueck.js, `abgelehntEntschieden`) et « Rückgängig » ne remet que la situation antérieure — sans cette liste, un homme qui a refusé puis travaillé ne pouvait plus être confirmé
    { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) : "—";

  return (<div className="ub rf-komm rf-komm-best"><SucheKopf modulId="bestaetigungen" quellen={bestaetigungSuchQuellen({ zeilen: ub.zeilen, label: { wort: tt }, oeffnen: (k) => zuSchirm("unbest", k, { aktuelleView: "unbest" }) })} views={["unbest"]} view="unbest" label={tt("Bestätigungen durchsuchen")} platzhalter={tt("Mitarbeiter, Baustelle oder Stand suchen")} kurz={tt("Bestätigungen durchsuchen")} /><BestaetigungRisikoPanel bild={zRisiko} week={week} /><ErsatzZwilling weeks={(data && data.weeks) || []} abwesend={abwesend} mitarbeiter={(data && data.stammdaten && data.stammdaten.mitarbeiter) || []} einstellungen={(data && data.stammdaten) || null} drole={drole} /><AushangVorSchicht data={data} drole={drole} />
    {/* ---------- 1) Wer hat nicht bestätigt ---------- */}
    <section className="sec" data-anker="einsatzleiter-unbest-board-lecture">
      <div className="sec-h"><span className="sec-n">!</span>
        <span className="sec-t">{tt("WER HAT NICHT BESTÄTIGT")} ({ub.ungelesen ? "–" : ub.laedt ? "…" : ub.zeilen.length})</span>
        {/* Un refus ne se relance pas : il se remplace (versionierung.js:80).
            Le compteur de la relance n'est donc pas celui de la liste. */}
        {darf && !ub.laedt && zuErinnern.length > 0 && <span className="sec-act">
          <button data-anker="einsatzleiter-unbest-erinnern" className="btn-dark" disabled={busy} onClick={alleErinnern}>
            <LinienIcon name="glocke" size={14} className="ub-ic" /> <span>{tt("Alle erinnern")} ({zuErinnern.length})</span></button></span>}
      </div>
      {/* `sec-b` : la respiration commune a toutes les sections. Sans lui,
          les lignes touchaient le bord de la carte pendant que les listes
          des autres ecrans s en ecartaient de 20 px. */}
      <div className="sec-b">{erinnertStand && erinnertStand.tag === week.tag ? <ErinnertStand stand={erinnertStand} setMsgs={setMsgs} onZurueck={() => ub.refresh()} /> : null}
      {/* S38 — LE MESSAGE D'ÉCRAN, deuxième des trois endroits. Il ne dit pas
          seulement « non » : il nomme le domaine réglable et qui le détient
          AUJOURD'HUI (surcharge comprise), pour que celui qui bute sache à qui
          demander — et pour qu'un droit accordé se VOIE sans recharger. */}
      {!darf && <div className="hint">⛔ {tt(REFUS_BEST)}
        {inhaber ? ` · ${tt("Bestätigungen (stellvertretend)")}: ${inhaber}` : ""}</div>}
      {/* 12.10.2026 — Proprietaire : « quand c'est déjà long dans certains
          contextes il faut pouvoir scroller ». Les trois listes du board
          défilent dans `.feed-scroll` (la boîte que le fil et la boîte de
          réception emploient déjà) au lieu d'allonger la page sans fin. */}
      {ub.ungelesen ? <LeseFehlerHinweis quelle={BEST_QUELLEN} className="hint" text={tt("Die Antworten der Mitarbeiter konnten nicht gelesen werden. Wer bestätigt hat, steht hier, sobald sie da sind.")} /> : ub.laedt ? <div className="fns" role="status" data-anker="bestaetigung.laedt">{tt("Wird geladen …")}</div> /* A1 23.12 : réponses pas encore lues → personne n'est dit « nicht bestätigt », « Alle erinnern » attend */ : ub.zeilen.length ? <div className="feed-scroll">{ubNachStunden(risikoReihe(zRisiko, ub.zeilen)).map((z) => {
        const offenPanel = erfassenFuer === gruppenSchluessel(z);
        const tel = telOf(z.name, z.maId);
        return (<div key={gruppenSchluessel(z)} data-such-key={ubSchluessel(z)} className={"ub-row" + (z.ueberfaellig ? " late" : "")}>
          <div className="ub-main">
            <div className="ub-name"><b>{z.name}</b><RisikoChip bild={zRisiko} zeile={z} />
              {(() => { const p = zaehlungPro.get(gruppenSchluessel(z));
                return p ? <span className="ub-chip blau" title={tt("Schichten bestätigt")}>
                  {p.n}/{p.m}</span> : null; })()}
              {chip(z.offen.length, "orange", "offen")}   {/* QCM K07.12 */}
              {chip(z.pendeln.length, "orange", "unsicher")}
              {chip(z.geaendert.length, "orange", "neu zu bestätigen")}
              {chip(z.abgelehnt.length, "rot2", "abgelehnt")}
              {/* §3.4 — « il ne répond pas » et « on vient de lui ajouter une
                  Schicht après qu'il a confirmé sa semaine » ne se relancent
                  pas pareil. La deuxième n'est pas de son fait. */}
              {(() => {
                const ns = ub.neueSeit(werZeile(z));
                return ns.neue.length
                  ? <span className="ub-chip blau"
                    title={tt("Nach der Wochenbestätigung eingeplant — die Bestätigung deckt sie nicht.")}>
                    {ns.neue.length} {tt("neu seit Bestätigung")}</span>
                  : null;
              })()}
            </div>
            <div className="ub-meta">
              {z.gesendetAm
                ? <><span className="ub-nw"><LinienIcon name="send" size={14} className="ub-ic" /> {tt("Plan gesendet")} {vorZeit(z.gesendetAm)} ·</span> <span className="ub-nw"><LinienIcon name="clock" size={14} className="ub-ic" /> {tt("Frist")}{" "}
                    {z.deadline ? new Date(z.deadline).toLocaleString(activeLocale(), { weekday: "short", hour: "2-digit", minute: "2-digit" }) : "—"}</span>
                    {z.ueberfaellig && <b className="ub-late"> · {tt("überfällig")}</b>}<PlanGeoeffnetZeile tag={week && week.tag} wochen={data && data.weeks} maId={z.maId} gesendetAm={z.gesendetAm} geantwortet={!!hatGeantwortet(z)} /></>
                : <i><LinienIcon name="send" size={14} className="ub-ic" /> {tt(hatGeantwortet(z) ? "Plan-Versand nicht vermerkt — Antworten liegen schon vor" : "Plan noch nicht gesendet")}</i>}
              <Hinweis className={"ub-stufe s" + z.stufe} title={tt("Eskalationsstufe der Erinnerungen")}>
                {tt("Stufe")} {z.stufe}{z.erinnerungen.length > 0 && ` · ${z.erinnerungen.length}× ${tt("erinnert")}`}
                {z.stufe >= 3 && " · " + tt("Eskalation Teamleitung")}</Hinweis>
              {/* §3.4 — ce que le TEMPS RESTANT dicte. Un refus ne se relance
                  pas : il se remplace, quel que soit le délai. */}
              {(() => {
                const rel = relanceStufe({
                  stundenBisStart: stundenBisNaechste(z, week && week.monday, jetzt),
                  bestaetigt: false, abgelehnt: (z.abgelehnt || []).length > 0,
                  ersatzKandidaten: ersatzFuer(z) }); if (namenUngelesen()) rel.aktion = null;   // A4 24.12 : « kein Ersatz bekannt » demande la liste
                // « keine » a DEUX sens : encore le temps (rien à dire), ou
                // la Schicht est passée (et là il y a beaucoup à dire — seul
                // l'Einsatzleiter peut encore inscrire). On ne tait que le
                // premier.
                if (rel.stufe === "keine" && !/Vergangenheit/.test(rel.text)) return null;
                // Audit « les textes qui ne tiennent pas dans leur cadre »,
                // 04.09.2026 — l'action (« verfügbar: trois noms ») partait
                // DANS le jeton : jusqu'à ~140 caractères en majuscules dans
                // une pastille. Un jeton porte un ÉTAT, pas une phrase. La
                // couleur reste sur l'état ; la phrase descend en `.fns`,
                // comme les autres textes longs de ce fichier.
                return (<>
                  <span className={"kf-chip " + (RELANCE_FARBE[rel.stufe] || "grau")}
                    title={rel.aktion ? tt(rel.aktion) : ""}>
                    {rel.stufe === "keine" ? "⌛ " : ""}{tt(rel.text)}
                  </span>
                  {/* 04.09.2026, ronde RESPONSIVE — la phrase d'action prend sa
                      ligne entière dans `.ub-meta` (règle `.ub-meta>.fns`, où
                      vivent aussi son `min-width:0` et son `overflow-wrap`) :
                      un style en ligne ne connaît pas la taille de l'écran. */}
                  {rel.aktion && <span className="fns">{tt(rel.aktion)}</span>}
                </>);
              })()}
            </div>
          </div>
          <div className="ub-btns no-print">
            {/* Relancer quelqu'un qui a refusé, c'est lui dire qu'on ne l'a pas
                lu — et le message serait vide, sa liste de Schichten l'étant. */}
            {/* 17.09.2026 — SANS NUMÉRO, LE LIEN N'ALLAIT NULLE PART ET LE
                CRAN MONTAIT QUAND MÊME. `waLink("")` rend `wa.me/?text=…`,
                c'est-à-dire un WhatsApp SANS destinataire ; le clic ouvrait
                donc un brouillon adressé à personne, pendant que `erinnern`
                s'écrivait et poussait la ligne vers « Eskalation
                Teamleitung ». La relance groupée pose déjà la condition
                (`if (tel)`), et la fiche ne promet un message que « s'il a
                un numéro » : la ligne suit la même règle, et le vide laissé
                se dit au lieu de se taire. L'infobulle est celle que le
                matériel pose déjà sur un porteur injoignable
                (MaterialVerfolgung.jsx l.1034) : traduite dans les cinq
                langues, et le même manque y porte le même nom. */}
            {z.wartend > 0 && (!frei(z.name) ? <span className="fns" data-testid="ub-erst-senden">📤 {tt(hatGeantwortet(z) ? "Erst den Plan senden — die übrigen Schichten bestätigt er danach in der App" : "Erst den Plan senden — vorher kann er nicht bestätigen")}</span> : tel && darf
              ? <a className="btn-wa sm" href={waLink(tel, erinnerText(z))} target="_blank" rel="noreferrer"
                  onClick={() => rueckRepository.erinnern(week.tag, [z.name])
                    .then(ub.refresh)
                    // 16.10.2026 · BUGS-947 S096-4 — sans ce `.catch`, un refus
                    // de la porte partait en rejet non capté et l'écran gardait
                    // son cran d'avance sans rien dire.
                    .catch((e) => toast(e.message, "err"))}>WhatsApp</a>
              : tel ? <span className="fns" title={tt(REFUS_BEST)}>WhatsApp</span>   /* P051-F1 (11.11.2026) : sans droit d'écriture, pas de lien qui échoue (comme la relance groupée) */
              : <span className="fns" title={tt("Ohne Telefon oder E-Mail kann niemand angeschrieben werden — im Mitarbeiter-Stammblatt nachtragen.")}>
                  ⚠ {tt("kein Telefon")}</span>)}
            {/* S38 : le bouton NE DISPARAÎT PLUS — il refuse, et il dit pourquoi. */}
            <button data-anker="einsatzleiter-unbest-rueckmeldung-erfassen" className={"btn-ghost sm" + (offenPanel ? " on" : "")}
              disabled={!darf} title={darf ? "" : tt(REFUS_BEST)}
              onClick={() => { setErfassenFuer(offenPanel ? null : gruppenSchluessel(z)); setGrund(""); }}>
              <LinienIcon name="chat" size={14} className="ub-ic" /> {tt("Rückmeldung erfassen")}</button>
          </div>
          {offenPanel && (() => {
            // §3.4 — le motif n'est obligatoire QUE pour ce qui est déjà
            // passé : sur une Schicht à venir le MA peut encore répondre
            // lui-même, personne n'écrit à sa place.
            const wocheRueck = alleVon(z.name, z.maId).some(vergangen);
            const fehltGrund = !grund.trim();
            // Un REFUS, lui, exige toujours le motif — passé ou à venir.
            // L'Einsatzleitung transcrit ce qu'elle vient d'entendre, et
            // c'est elle qui devra chercher le remplaçant.
            const sperrtAblehnen = busy || fehltGrund; const zugleich = zweiOrteKommend({ week, nur: { name: z.name, maId: z.maId } });   // wochenplan:zwei_orte_1224 (AUS : leer) : zwei Schichten zur selben Zeit werden nie zusammen bestätigt
            return (<div className="ub-erf">
              {nochWartend(z).some((e) => !vergangen(e)) && <ZwillingHier ursache="zusage" dinge={zusageSachen(z)} satz="Ohne Zusage ist nicht sicher, ob die Person kommt." titel="Zusage fehlt" ort={z.name} onErledigt={() => ub.refresh()} />}<div className="ub-erf-h">{tt("Antwort des Mitarbeiters übernehmen")}</div>
              <div className="ub-erf-row">
                <label className="ub-erf-q">{tt("Quelle")}
                  <JosanWahl className="inp" value={quelle} disabled={busy}
                    onChange={(ev) => setQuelle(ev.target.value)}>
                    {BESTAETIGUNG_QUELLEN.map((q) => (
                      <option key={q} value={q}>{tt(QUELLE_WORT[q])}</option>))}
                  </JosanWahl>
                </label>
                {/* Audit des champs 04.09.2026 — 140 caractères ne tiennent pas
                    dans une ligne visible, et le placeholder était la SEULE
                    étiquette : il disparaît à la première frappe. Un motif
                    qu'on ne peut ni relire ni nommer n'est pas un motif. */}
                <label className="lbl grow">{tt("Grund")}
                  <textarea className="inp ta" rows={2} value={grund} maxLength={140}
                    aria-label={tt("Grund")}
                    placeholder={wocheRueck
                      ? tt("Grund — Pflicht bei nachträglicher Erfassung")
                      : tt("Grund — Pflicht bei Ablehnung")}
                    onChange={(ev) => setGrund(ev.target.value)} />
                </label>
              </div>
              {wocheRueck && fehltGrund &&
                <div className="ub-erf-h">⚠ {tt("Die Schicht ist vorbei — der Mitarbeiter kann nicht mehr selbst antworten. Bitte Grund angeben.")}</div>}
              {zugleich.length > 0 && <div data-anker="bestaetigung.zwei-orte"><div className="ub-erf-h">⚠ {tt(ZWEI_ORTE_TEXT)}: {tt("Bitte nur die Schicht bestätigen, zu der die Person kommt.")}</div> <FolgenZweiOrte week={week} nur={{ name: z.name, maId: z.maId }} /></div>}<div className="ub-erf-row">
                {/* S38 — SOURCE UNIQUE : la phrase est celle du bandeau ⚠ que
                    l'écran affiche déjà au-dessus de la rangée. */}
                {zugleich.length === 0 && <button className="bst-ok" disabled={busy || (wocheRueck && fehltGrund)}
                  title={(wocheRueck && fehltGrund) ? tt("Die Schicht ist vorbei — der Mitarbeiter kann nicht mehr selbst antworten. Bitte Grund angeben.") : ""}
                  onClick={() => erfasse(z.name, "woche", "bestaetigt", null, z.maId)}>
                  ✓ {tt("Ganze Woche bestätigt")}</button>}
                <button className="bst-nein solid" disabled={sperrtAblehnen}
                  title={fehltGrund ? tt("Grund angeben") : ""}
                  onClick={() => erfasse(z.name, "woche", "abgelehnt", null, z.maId)}>
                  ✕ {tt("Ganze Woche abgelehnt")}</button>
              </div><ImpaktVorschau geste="bestaetigung" einsaetze={alleVon(z.name, z.maId).filter((e) => !zugleich.length && ((ub.statusMap && ub.statusMap.get(e.id)) || { st: "offen" }).st === "offen")} />{/* Z1 5b (13.12) : aperçu d'impact de la Rückmeldung — clé zwilling:modul_band_1213 (AUS : rien) */}
              {alleVon(z.name, z.maId).map((e) => {
                const nach = vergangen(e);
                const sperre = busy || (nach && fehltGrund);
                // 12.10.2026 — MESURÉ EN PRODUCTION (Proprietaire : « même l'écran
                // ne montre rien ») : six confirmations de suite sur le
                // mercredi d'un homme, mercredi DÉJÀ vert, pendant que jeudi,
                // vendredi et samedi restaient « offen ». La liste offrait le
                // même ✓ à toutes les Schichten sans dire laquelle attendait :
                // le clic tombait sur la confirmée, et rien ne bougeait. Chaque
                // ligne dit maintenant son état ; ✓ et ✕ ne restent que là où
                // il y a encore quelque chose à décider (une décision prise se
                // reprend par « Rückgängig », dans « Entschieden »).
                const st = ((ub.statusMap && ub.statusMap.get(e.id)) || { st: "offen" }).st;
                return (<div key={e.id} className="ub-erf-s">
                  <span>{schichtLabel(e)}{nach ? ` · ${tt("vorbei")}` : ""}</span>
                  <b className={"bst-pill " + farbeFuer(st)}>{tt(ST_WORT[st] || ST_WORT.offen)}</b>
                  {st !== "bestaetigt" && <>
                    <button aria-label={`${tt("Bestätigt")}: ${schichtLabel(e)}`} className="bst-ok mini" disabled={sperre}
                      title={nach && fehltGrund ? tt("Grund angeben") : ""}
                      onClick={() => erfasse(z.name, "schicht", "bestaetigt", sKey(e), z.maId)}>✓</button>
                    {st !== "abgelehnt" && <button aria-label={`${tt("Abgelehnt")}: ${schichtLabel(e)}`} className="bst-nein mini" disabled={sperrtAblehnen}
                      title={fehltGrund ? tt("Grund angeben") : ""}
                      onClick={() => erfasse(z.name, "schicht", "abgelehnt", sKey(e), z.maId)}>✕</button>}
                  </>}
                </div>);
              })}
            </div>);
          })()}
        </div>);
      })}</div> : <div className="hint">{personen.length ? <>✓ {tt("Alle eingeplanten Mitarbeiter haben ihre Woche bestätigt.")}</> : tt("Keine Schichten in dieser Woche")}</div>}
      </div>
    </section>

    {/* ---------- 1b) Entschieden — 12.10.2026, Proprietaire : « la proposition
        traitée par l'Einsatzleiter ne doit pas paraître comme si elle était
        non traitée », « on doit voir les bestätigt et les non bestätigt »,
        « le chemin retour doit pouvoir se faire ». Ce que l'Einsatzleitung a
        décidé quitte la liste du dessus et se lit ICI, avec son retour
        arrière. Les éléments gardent `.ub-hist-i <st>` : les sondes d'écran
        de la VT2609 les lisent sous ce nom. ---------- */}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
        <span className="sec-t">{tt("Antworten & Entscheidungen").toLocaleUpperCase(activeLocale())}</span></div>{/* audit 10.11 Urlaub m5 : « ENTSCHIEDEN (0) » au-dessus de « Bestätigt: 1 · Abgelehnt: 1 » — la section tient les RÉPONSES des MA puis les décisions de l'Einsatzleitung ; le titre dit les deux, le compte des décisions est dans la liste ou dans la phrase « noch nichts entschieden » */}
      <div className="sec-b">
        <div className="ub-meta"><span className="bst-pill gruen">✓ {tt("Bestätigt")}: {ub.ungelesen ? "–" : stand.bestaetigt.length}</span>
          {stand.bestaetigt.length > 0 && ` ${stand.bestaetigt.join(", ")}`}</div>
        <div className="ub-meta"><span className="bst-pill rot">✕ {tt("Abgelehnt")}: {ub.ungelesen ? "–" : stand.abgelehnt.length}</span>
          {stand.abgelehnt.length > 0 && ` ${stand.abgelehnt.join(", ")}`}</div>{abgelehnteSchichten.length > 0 && <div className="ub-hist" data-anker="bestaetigung.abgelehnte">{abgelehnteSchichten.map(({ e, st }) => (<div key={e.id} className="ub-hist-i abgelehnt"><b>{e.name}</b> · {schichtLabel(e)}{vergangen(e) ? ` · ${tt("vorbei")}` : ""}<AblehnungKorrigieren week={week} einsatz={e} status={st} drole={drole} schreibRechte={schreibRechte} toast={toast} onKorrigiert={(name, auswirkungen) => projiziere(name, auswirkungen).then(() => ub.refresh())} /></div>))}</div>}<ZwillingHier ursache="absage" dinge={absageSachen(week, abgelehnteSchichten, vergangen)} satz="Wer abgelehnt hat, kommt nicht. Der Platz braucht einen Ersatz." titel="Schicht abgelehnt" ort={(abgelehnteSchichten.find(({ e }) => !vergangen(e)) || { e: {} }).e.baustelle || ""} onErledigt={() => ub.refresh()} />
        {/* A16 — LE COMPTE DE CHACUN, ET LE FILTRE QUI POINTE CE QUI TRAINE.
            Un homme qui a REFUSE toutes ses Schichten ne figure pas dans la
            liste du haut (`ub.zeilen` ne tient que offen/pendeln/geaendert) :
            il a repondu. Il n'est pas confirme pour autant, et c'est ici qu'on
            le voit. Le filtre porte donc le mot exact de ce qu'il montre. */}
        {!ub.ungelesen && personen.length > 0 && <div className="ub-meta">
          <button type="button" className="linkbtn" aria-pressed={nurUnbest}
            onClick={() => setNurUnbest((v) => !v)}>
            {nurUnbest ? tt("Alle zeigen") : tt("Nur unbestätigte zeigen")}</button>
        </div>}
        {/* 03.11.2026 · Inhaber : « il faut pouvoir scroller » — la liste de
            chacun est une liste longue : elle défile dans sa hauteur standard. */}
        {!ub.ungelesen && personen.length > 0 && <div className="ub-personen" data-anker="bestaetigung.personen">{(nurUnbest ? personen.filter((p) => p.n < p.m) : personen).map((p) => (
          <div key={p.schluessel} className="ub-meta">
            <span className={"bst-pill " + (!p.m ? "blau" : p.n === p.m ? "gruen" : "rot")}>{p.m ? `${p.n}/${p.m}` : tt("abwesend")}</span>
            {" "}{p.name}</div>))}</div>}
        {entschiedene.length ? <div className="ub-hist feed-scroll">
          {entschiedene.map((r) => {
            const ja = r.antwort === "bestaetigt";
            const einsatz = r.umfang === "schicht"
              ? weekEinsaetze(week).find((e) => gleicherName(e.name, r.name) && sKey(e) === r.schichtKey)
              : null;
            // Un refus décidé reste « Ersatz nötig » (S-002) : on le dit ici,
            // avec les remplaçants, au lieu de le laisser dans la liste à faire.
            const ersatz = r.st === "validiert" && !ja
              ? relanceStufe({ abgelehnt: true, ersatzKandidaten: ersatzFuer({ name: r.name }) }) : null;
            return (<div key={r.id} className={"ub-hist-i " + r.st} data-anker="bestaetigung.entschieden" data-id={r.id}>
              {r.st === "validiert"
                ? <span className={"bst-pill " + (ja ? "gruen" : "rot")}>{ja ? "✓ " + tt("bestätigt") : "✕ " + tt("abgelehnt")}</span>
                : <span>{ja ? tt("bestätigt") : tt("abgelehnt")}</span>}
              {" "}<b>{r.name}</b> · {r.umfang === "woche" ? tt("Ganze Woche") : (einsatz ? schichtLabel(einsatz) : tt("Schicht"))}
              {r.grund && <span className="bst-grund"> „{r.grund}“</span>}
              {" — "}{r.st === "validiert" ? tt("validiert") : r.st === "verworfen" ? tt("verworfen") : tt("zurückgenommen")}
              {" · "}{(r.st === "zurueckgenommen" ? r.zurueckgenommen_von : r.entschieden_von) || "—"} · {amText(wann(r))}
              {(r.uebersprungen || []).length > 0 && ` · ${(r.uebersprungen).length} ${tt("übersprungen")}`}
              {ersatz && <> <span className="kf-chip rot">{tt(ersatz.text)}</span>
                {ersatz.aktion && <span className="fns"> {tt(ersatz.aktion)}</span>}</>}
              {darf && zuruecknehmbar(r) && <>{" "}<button className="btn-ghost sm no-print" data-anker="bestaetigung.rueck-zuruecknehmen" data-id={r.id} disabled={busy}
                onClick={() => nimmZurueck(r)}>↩ {tt("Rückgängig")}</button></>}
            </div>);
          })}
        </div> : <div className="hint">{/* AUD-D05-G2-004 (04.11.2026) : « Noch nichts entschieden » sous « Bestätigt: 1 · Abgelehnt: 2 » — les réponses ne sont pas des décisions de l'Einsatzleitung : on le dit */}{stand.bestaetigt.length + stand.abgelehnt.length
          ? tt(oderLuecke("Die Einsatzleitung hat noch nichts entschieden — oben stehen die Antworten der Mitarbeiter.", [RUECK_KEY])) : tt(oderLuecke("Noch nichts entschieden.", [RUECK_KEY, ...BEST_QUELLEN]))}</div>}
      </div>
    </section>

    {/* ---------- 2) File de validation Einsatzleiter ---------- */}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("✓")}</span>
        <span className="sec-t">{tt("WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG")} ({zahlOderStrich(ub.offeneRueck.length, RUECK_KEY)})</span></div>
      <div className="sec-b">
      {ub.offeneRueck.length ? <div className="feed-scroll">{ub.offeneRueck.map((r) => {
        const einsatz = r.umfang === "schicht"
          ? weekEinsaetze(week).find((e) => gleicherName(e.name, r.name) && sKey(e) === r.schichtKey)
          : null;
        return (<div key={r.id} className="ub-rk" data-anker="bestaetigung.rueckmeldung" data-id={r.id}>
          <div className="ub-rk-main">
            <div><b>{r.name}</b> · {r.umfang === "woche" ? tt("Ganze Woche") : (einsatz ? schichtLabel(einsatz) : r.schichtKey)}
              <span className={"bst-pill " + (r.antwort === "bestaetigt" ? "gruen" : "rot")} style={{ marginLeft: 8 }}>
                {r.antwort === "bestaetigt" ? "✓ " + tt("bestätigt") : "✕ " + tt("abgelehnt")}</span>
              {r.grund && <span className="bst-grund"> „{r.grund}“</span>}</div>
            {/* §3.4 — la SOURCE fait partie du dossier : un accord pris au
                téléphone ne doit pas se relire comme un message WhatsApp. */}
            <div className="ub-meta">📩 {tt(QUELLE_WORT[r.quelle] || QUELLE_WORT.whatsapp)} · {tt("empfangen")} {vorZeit(r.empfangen_am)} · {tt("erfasst von")} {r.erfasst_von || "—"} ({new Date(r.erfasst_am).toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })})</div>
          </div>
          {darf && <div className="ub-btns no-print">
            <button className="bst-ok" data-anker="bestaetigung.rueck-validieren" data-id={r.id} disabled={busy} onClick={() => validiere(r)}>✓ {tt("Validieren & übernehmen")}</button>
            <button className="bst-nein" data-anker="bestaetigung.rueck-verwerfen" data-id={r.id} disabled={busy} onClick={() => verwerfe(r)}>✕ {tt("Verwerfen")}</button>
          </div>}
        </div>);
      })}</div> : <div className="hint">{tt(oderLuecke("Keine offenen Rückmeldungen.", [RUECK_KEY]))}</div>}
      </div>
    </section>

    {/* ---------- 3) Planungs-Fälle documentés ---------- */}
    <section className="sec">
      <div className="sec-h"><span className="sec-n">{secIkone("⚠")}</span>
        <span className="sec-t">{tt("PLANUNGS-FÄLLE")} ({zahlOderStrich(fallZahl(ub.offeneFaelle, tt), FAELLE_KEY)})</span></div>
      <div className="sec-b"><ZwillingHier ursache="anders" dinge={darf ? fallSachen(ub.offeneFaelle) : []} stadt={fallStadt(week, ub.offeneFaelle, planEins)} satz="Die Zusage gilt nicht mehr. Ohne Ersatz fehlt dem Team eine Person." titel="Planungsfall" ort={(ub.offeneFaelle[0] || {}).name || ""} onErledigt={() => ub.refresh()} />
      {ub.offeneFaelle.length ? <FaelleNachUrsache faelle={ub.offeneFaelle} darf={darf} busy={busy} onAlle={alleErledigt} zeile={(f) => (<div key={f.id} className="ub-fall" data-anker="bestaetigung.fall" data-id={f.id}>
        <div className="ub-fall-t"><b>{f.name}</b> · {new Date(f.created_at).toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</div>
        <div className="ub-fall-b">{isoTageLesbar(f.beschreibung)}</div>
        {/* 16.10.2026 · BUGS-947 S096-5 / S096-6 — le handler ne posait JAMAIS
            `busy` : `disabled={busy}` ne protégeait donc rien ici, un double
            clic clôturait deux fois, et un échec ne disait rien. */}
        {darf && <button className="btn-ghost sm no-print" data-anker="bestaetigung.fall-erledigt" data-id={f.id} disabled={busy}
          onClick={async () => {
            if (busy) return;
            setBusy(true);
            try {
              await rueckRepository.fallErledigt(f.id, wer);
              toast(tt("Fall als entschieden markiert"));
              ub.refresh();
            } catch (e) { toast(e.message, "err"); } finally { setBusy(false); }
          }}>
          ✓ {tt("Als entschieden markieren")}</button>}
      </div>)} /> : <div className="hint">{tt(oderLuecke("Keine offenen Planungs-Fälle.", FAELLE_KEY))}{erledigteFaelle > 0 && ` (${erledigteFaelle} ${tt("entschieden")})`}</div>}
      {andereFaelle.length > 0 && <div data-anker="bestaetigung.faelle-andere">
        <div className="ub-fall-t"><b>{tt("Offen aus anderen Wochen")} ({andereFaelle.length})</b></div>
        {andereFaelle.map((f) => (<div key={f.id} className="ub-fall" data-anker="bestaetigung.fall-andere" data-id={f.id}>
          <div className="ub-fall-t"><b>{f.name}</b> · {tt("Woche")} {isoTageLesbar(f.tag)} · {new Date(f.created_at).toLocaleString(activeLocale(), { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</div>
          <div className="ub-fall-b">{isoTageLesbar(f.beschreibung)}</div>
          {darf && <button className="btn-ghost sm no-print" data-anker="bestaetigung.fall-andere-erledigt" data-id={f.id} disabled={busy}
            onClick={async () => {
              if (busy) return;
              setBusy(true);
              try {
                await rueckRepository.fallErledigt(f.id, wer);
                toast(tt("Fall als entschieden markiert"));
                await queryClient.invalidateQueries({ queryKey: ["planungsfaelle", "alle"] });
                ub.refresh();
              } catch (e) { toast(e.message, "err"); } finally { setBusy(false); }
            }}>
            ✓ {tt("Als entschieden markieren")}</button>}
        </div>))}
      </div>}
      </div>
    </section>

    <div className="hint">{tt("Ablauf: Der Einsatzplaner erfasst die WhatsApp-Antwort und validiert sie — sie zählt dann wie eine App-Bestätigung. Es gilt immer die ZULETZT getroffene Entscheidung (WhatsApp oder App); der Mitarbeiter kann jederzeit erneut ändern.")}</div>
  </div>);
}
