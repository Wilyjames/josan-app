// ============================================================
//  FAHRGEMEINSCHAFT-BEREICH — le cockpit du Konzept 07.08 (§19) :
//    ① Vorschläge      — l'analyse (§6) : Unterkunft > domicile, direction
//                        par le détour, économies km/L/€, score expliqué ;
//                        Bestätigen / Ablehnen (motif Pflicht), FG traitées
//    ② Fahrten         — les trajets du jour, saisis à la main (Bloc 25)
//    ③ Nicht optimiert — doublons, voitures vides, conflit Kraftstoff (§16)
//    ④ Probleme        — les cas à décision humaine (§19.3)
//    ⑤ Statistik       — estimé vs CONFIRMÉ (§19.4) + Regeln (§23)
//  Géré à deux mains (Einsatzplanung + Fuhrpark) ; le Mitarbeiter voit SA
//  Fahrgemeinschaft dans son app (§12), jamais les adresses privées.
// ============================================================
import { folgeFuer, folgeTun } from "../../zwillingFolgen/folge.js";   // JUMEAU-2 25.12 : was die Geste auslöst, und die Lösung
import "../../gemeinsam/reiterAlle1225.css"; import "../../fuhrpark/wiederTelefon1225.css"; import VorschlagKorb1224 from "./VorschlagKorb1224.jsx"; import { useMemo, useState } from "react"; import { leerSatz, QUELLE, freiUngewiss } from "../../../lib/planUngelesen.js"; import { usePlanUngelesen } from "../../../lib/planUngelesenHook.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx"; import ModulKopf from "../../gemeinsam/ModulKopf.jsx"; import ModulBereiche from "../../gemeinsam/ModulBereiche.jsx"; import { schalterAn } from "../../../data/backendFlag.js"; import { fgZahlReiter } from "../fgZahlReiter.js"; /* G4 (T42) : forme (b) dans son module (react-refresh) */   /* G4 (T42), forme (b) décidée par M4 : { [bereichId]: [ { seg, n }, … ] } — la pastille montre la somme des n, le clic ouvre le premier seg qui a n > 0 ; passé à la porte seulement sous ui:bereich_pastille_ziel AN */ import LinienIcon from "../../gemeinsam/LinienIcon.jsx"; import { bereichVonSeg } from "../../gemeinsam/modulBereiche.js"; import { FG_BEREICHE, FG_REITER_LABEL } from "../fgBereiche.js"; import { enteteVueAn, useModulBandMelden } from "../../gemeinsam/enteteModell.js";   // n°1058-b · ui:entete_alle_1123
import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import { useSinnMelden, fahrgemeinschaftKonstate } from "../../zwillingZustand/assistenten.js";   // Z1 fix 4 (zeilenneutral)
import { useQuery } from "@tanstack/react-query";
import { tt } from "../../../i18n.js"; import FahrgemeinschaftZwillingPanel from "../../zwillingRegler/verhalten/FahrgemeinschaftZwilling.jsx";   /* Z1 F5b (13.12) : Gruppe neu bei Absage oder Planänderung, km-Kompromiss, clé zwilling:modul_verhalten_1213 (AUS : rien) */
import { fahrgemeinschaftRepository, FAHRG_QK, fgVorschlagRepository,
  fahrgemeinschaftenRepository, fgRegelnRepository, fgProblemRepository } from "../repository.js";
import { freiePlaetze, zusammenlegungsVorschlaege, leerfahrten, doppelFahrer,
  planVorschlaege, fahrzeugEinsatzFehler, sitzplaetze, plaetzeVorgabe, kraftstoffKonflikte,
  FG_REGELN_STANDARD, fahrtenOhneSchicht, fgAlsFahrten } from "../logic.js"; import { fahrtenAm } from "../fahrtenTag1225.js";
// Géré à DEUX MAINS avec le Fuhrpark (cahier §9) : les véhicules viennent de lui.
import { useFuhrpark } from "../../fuhrpark/hooks.js"; import { fahrzeugNutzungssperre, fahrerOptionLabel, fuehrerscheinStatus } from "../../fuhrpark/logic.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, berlinTag, heuteIso as heute } from "../../../lib/dates.js";
import { sGet } from "../../../lib/storage.js";
import FgVorschlaege from "./FgVorschlaege.jsx"; import { FgEchtPlatz } from "./FgEchtPlatz1223.jsx"; import { FgEcht } from "../../v2/ansicht/fahrgemeinschaft/FgEcht.jsx"; import { fgEchtLesen, fgEchtAn } from "../../v2/ansicht/fahrgemeinschaft/fgEcht.js";   // I167d R58 (concept:v2_fg_echt_1219, AUS → rien rendu)
import FgNichtOptimiert from "./FgNichtOptimiert.jsx";
import FgProbleme from "./FgProbleme.jsx"; import { kopfWocheVon } from "../../kraftstoff/kopfWoche1225.js"; import { periodenKey } from "../../kraftstoff/logic.js";
import FgStatistik from "./FgStatistik.jsx"; import { FG_NUR_LESEN, mitfahrerEinsetzen, teilErfolgSatz } from "../fgSchreibweg.js"; import { einmalSperre, tagDe, FG_WER_FEHLT, ganzeZeilen } from "../fgTueren1111.js";   // 30.10.2026 · audit 07-B-03, B-10
// n°124 : la boîte de la maison remplace la fenêtre système —
// invisible en WebView native, et validée d'un geste distrait.
import { frage } from "../../../lib/frage.js"; import ImVorschlag from "../../zwillingRegler/q3/ImVorschlag.jsx";
import DatumFeld from "../../../components/DatumFeld.jsx"; import { LeerOderFehlerSchalter } from "../../gemeinsam/FehlerZustand.jsx"; import { FAHRG_KEY, FAHRG_VORSCHLAG_KEY } from "../repository.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import ImpaktVorschau from "../../zwillingRegler/etape5/ImpaktVorschau.jsx";   // T28 (12.11) : la panne n'est pas « rien »
// 04.09.2026, R7 — la matrice d'écriture (roles.js:784), lue par l'écran.
import { darfSchreiben } from "../../../lib/roles.js"; import { baustellenPersonal, baustellenAuswahl } from "../../../lib/einsatzbereich.js";   // EXT-15 : Büro-Personal fährt nicht zur Baustelle

// ------------------------------------------------------------
//  BUGS-947 · 16.10.2026 — LE JOUR D UN EINSATZ EST CELUI DE BERLIN.
//
//  `lib/dates.js#isoDay` lit `getFullYear`/`getMonth`/`getDate`, donc
//  l horloge DU POSTE. Un jour du plan est stocke a minuit UTC : a l ouest de
//  Greenwich il se relit comme la VEILLE. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-10T00:00:00.000Z", 0))`
//  rend « 2026-08-09 », donc AUCUN Einsatz du lundi ne correspondait plus au
//  jour demande — `planVorschlaege` rendait zero suggestion, et trois clauses
//  de `erkennung.test.js` (plus une de n°477) tombaient sur la base intacte.
//
//  La racine vit dans `lib/dates.js`, hors du perimetre de ce lot : elle est
//  routee a la coordination (un seul mot y suffit — `isoDay` doit rendre
//  `berlinTag(d)`, que le meme fichier exporte deja). En attendant, CE module
//  nomme son fuseau : etalon n°252, l entreprise decide, pas le navigateur.
// ------------------------------------------------------------


export default function FahrgemeinschaftBereich({ mitarbeiter: alleMitarbeiter = [], baustellen = [], weeks = [], baustellenAdr = {}, toast, akteur = "Einsatzplanung", drole = "einsatzleiter", startSeg = "vorschlaege", schreibRechte = null, week = null, wochenWahl = null }) { const mitarbeiter = baustellenPersonal(alleMitarbeiter);   // EXT-15 : Auswahlen nur Baustellen-Personal ; Namen bestehender Einträge über die volle Liste
  const fpk = useFuhrpark();
  // Stabilisé : sans cela le `|| []` fabrique un tableau neuf à chaque rendu et
  // relance les useMemo qui en dépendent.
  const fahrzeuge = useMemo(() => ganzeZeilen(fpk.fahrzeuge), [fpk.fahrzeuge]);
  // 04.09.2026, R7 — le segment d'ouverture est un PARAMETRE : l'appelant qui
  // sait ou il envoie l'utilisateur le dit, et le defaut ne change pas.
  const [seg, setSeg] = useState(startSeg);
  const [datum, setDatum] = useState(() => tagDerWoche(week)); const wiTag = wocheVon(weeks, datum), kopf = kopfWocheVon((weeks || [])[wiTag]);   // 25.12 : Tag und Woche gehen zusammen ; der Tag bleibt frei wählbar
  const [form, setForm] = useState({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
  const [zustieg, setZustieg] = useState(null); const [einmal] = useState(() => einmalSperre()); // { fahrtId, maId } ; audit 11.11.2026 : un geste à la fois (double tap)
  // 04.09.2026, R7 — la Fahrt en cours de correction : { id, fahrerId,
  // fahrzeugId, abfahrtZeit, abfahrtOrt }. Une seule à la fois.
  const [bearbeiten, setBearbeiten] = useState(null);
  // Le droit d'écrire dans le domaine, lu à la matrice (roles.js:784) et non
  // recopié : le geste NEUF de cet écran s'efface quand elle dit non.
  // ============================================================
  //  10.09.2026 · VT10F-G4-001 — LE DROIT VOYAGE JUSQU'À LA PORTE, PAS
  //  SEULEMENT JUSQU'AU BOUTON. Le repository garde désormais ses portes
  //  (`repository.js#fahrgemeinschaftRechtFehler`) ; il ne peut refuser que ce
  //  qu'il REÇOIT. Même geste que FuhrparkBereich après S45 : le rôle de la
  //  session VIVANTE et la surcharge SCHREIBRECHTE des Stammdaten voyagent
  //  avec chaque écriture — le retrait mord sans reconnexion. L'écran lit la
  //  même surcharge pour cacher ses commandes : bouton et magasin disent
  //  la même chose.
  // ============================================================
  const recht = { rolle: drole, schreibRechte };
  const darfIchSchreiben = darfSchreiben("fahrgemeinschaft", drole, schreibRechte);

  // Les cinq clés du module + l'Unterkunft (point de départ §5C) + le
  // Kraftstoff (§16) — invalidées par le préfixe "fahrgemeinschaft".
  const q = useQuery({ queryKey: FAHRG_QK, queryFn: () => fahrgemeinschaftRepository.liste() });
  // 04.09.2026, constructeur B — la corbeille des Fahrten supprimées.
  const qK = useQuery({ queryKey: ["fahrgemeinschaft", "papierkorb"],
    queryFn: () => fahrgemeinschaftRepository.papierkorb() });
  const qV = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege"], queryFn: () => fgVorschlagRepository.liste() });
  const qF = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste() });
  const qR = useQuery({ queryKey: ["fahrgemeinschaft", "regeln"], queryFn: () => fgRegelnRepository.lesen() });
  const qP = useQuery({ queryKey: ["fahrgemeinschaft", "probleme"], queryFn: () => fgProblemRepository.liste() });
  const qU = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste() });
  const qKs = useQuery({ queryKey: ["fahrgemeinschaft", "fuelanfragen"],
    queryFn: async () => ((await sGet("state:fuelreq", {})) || {}).anfragen || [] }); const qVr = useQuery({ queryKey: ["fahrgemeinschaft", "vorschlaege", "stand"], enabled: fgEchtAn(), queryFn: async () => { const w = await sGet(FAHRG_VORSCHLAG_KEY, null); return leseFehlerFuer(FAHRG_VORSCHLAG_KEY) && !w ? null : { ...(w || {}), vorschlaege: (w && w.vorschlaege) || [] }; } }); const echtR = qVr.isLoading ? null : fgEchtLesen({ profil: drole, stand: { fgVorschlaege: qVr.data || null, fuhrpark: fpk.geladen === false ? null : { zuordnungen: fpk.zuordnungen || [] } } });   // A4 (23.12) : R58 lit ce que CET écran lit — le relais V2 n'est rempli que par une vue V2, l'écran disait donc toujours « nicht gelesen »

  const alle = useMemo(() => ganzeZeilen(q.data), [q.data]);
  const papierkorb = useMemo(() => ganzeZeilen(qK.data), [qK.data]);
  /** 04.09.2026, constructeur B — le retour de la Fahrt supprimée. Motif
   *  Pflicht : ressusciter une pièce est un acte, comme la supprimer. */
  const fahrtWiederherstellen = async (f) => {
    const a = await frage({ gefahr: false,
      titel: tt("Fahrt wiederherstellen — warum?"),
      text: `${tagDe(f.datum)} · ${f.baustelle} · ${f.fahrerName || "—"}`,
      details: tt("Die Fahrt kehrt genau so zurück, wie sie war — mit Fahrer und Mitfahrern. Der Vorgang steht im Verlauf."),
      eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      okLabel: tt("Wiederherstellen") });
    if (!a || !a.ok || !String(a.text || "").trim()) return;
    try {
      await fahrgemeinschaftRepository.wiederherstellen(f.id, akteur, a.text, recht);
      q.refetch(); qK.refetch();
      toast && toast(tt("Fahrt wiederhergestellt ✓"));
    } catch (e) { toast && toast(tt(e.message), "err"); }
  };
  const vorschlaege = useMemo(() => ganzeZeilen(qV.data), [qV.data]);
  const fahrgemeinschaften = useMemo(() => ganzeZeilen(qF.data), [qF.data]);
  const regeln = qR.data || FG_REGELN_STANDARD;
  const probleme = useMemo(() => ganzeZeilen(qP.data), [qP.data]); useSinnMelden("fahrgemeinschaft_probleme", fahrgemeinschaftKonstate, qP.isSuccess && Array.isArray(qP.data) ? { probleme: qP.data, fahrgemeinschaften } : null);   // Z1 fix 4 (zwilling:alle_sinne_1213, AUS : rien ne part)
  const unterkuenfte = useMemo(() => qU.data || [], [qU.data]);

  const fahrten = useMemo(() => alle.filter((f) => f.datum === datum), [alle, datum]);
  // Audit 10.11.2026 (tank-fuhrpark M3) : les FG confirmées du jour sont des Fahrten (lecture seule, logic.js#fgAlsFahrten).
  const fgFahrten = useMemo(() => fgAlsFahrten(fahrgemeinschaften, datum), [fahrgemeinschaften, datum]);

  // §6 — qui est planifié CE jour (toutes Baustellen), Schicht par Schicht.
  const tagEintraege = useMemo(() => {
    const out = [];
    for (const w of weeks || []) for (const e of weekEinsaetze(w)) {
      const d = dayDate(w.monday, e.tag);
      if (!d || berlinTag(d) !== datum || !String(e.name || "").trim()) continue;
      out.push({ name: e.name, baustelle: e.baustelle, von: e.von || "", bis: e.bis || "", status: e.status || "" });
    }
    return out;
  }, [weeks, datum]);

  // S-077 : les Fahrten du jour dont plus personne ne va sur le chantier.
  // S2 24.12 : ist der Plan dieses Tages nicht gelesen, ist niemand « nicht mehr eingeplant ».
  usePlanUngelesen(); const planOffen = freiUngewiss(weeks, new Date(`${datum}T12:00:00`));
  const ohneSchicht = useMemo(() => (planOffen ? new Map() : fahrtenOhneSchicht({ fahrten, eintraege: tagEintraege })),
    [fahrten, tagEintraege, planOffen]);

  // §4 — « déjà en route » : les Fahrten manuelles ET les FG confirmées.
  const unterwegsFahrten = useMemo(() => [
    ...alle,
    ...fahrgemeinschaften.filter((f) => f.status === "Bestätigt").map((f) => ({
      datum: f.datum, baustelle: f.baustelle,
      fahrerId: f.fahrer && f.fahrer.maId, fahrerName: f.fahrer && f.fahrer.name,
      mitfahrer: f.mitfahrer || [],
    })),
  ], [alle, fahrgemeinschaften]);

  // §16 — les Anfragen carburant du jour, datées via leur Schicht.
  const konflikte = useMemo(() => {
    const anfragen = ganzeZeilen(qKs.data)
      .filter((a) => !["abgelehnt", "storniert"].includes(String(a && a.status || "").toLowerCase()))
      .map((a) => {
      const si = a.schichtInfo || {};
      let tag = null;
      if (a.schichtId) {
        const [wTag, , tIdx] = String(a.schichtId).split("_");
        const w = (weeks || []).find((x) => x.tag === wTag);
        const d = w ? dayDate(w.monday, +tIdx) : null;
        tag = d ? berlinTag(d) : null;
      }
      return { maId: a.maId, name: a.name, datum: tag, baustelle: si.baustelle || "" };
    }).filter((a) => a.datum && a.baustelle);
    return kraftstoffKonflikte(fahrgemeinschaften, anfragen);
  }, [qKs.data, weeks, fahrgemeinschaften]);

  const zusammen = useMemo(() => zusammenlegungsVorschlaege(alle, datum), [alle, datum]);
  const leer = useMemo(() => leerfahrten(alle, datum), [alle, datum]);
  const doppel = useMemo(() => doppelFahrer([...alle, ...fgFahrten], datum), [alle, fgFahrten, datum]);   // BA-05 · G-01 : la FG confirmée compte aussi
  const erkannt = useMemo(() => planVorschlaege({ weeks, datumIso: datum, mitarbeiter,
    fuehrerscheine: fpk.fuehrerscheine || {}, zuordnungen: fpk.zuordnungen || [],
    baustellenAdr, fahrten: [...alle, ...fgFahrten], unterkuenfte,   // audit 10.11 (tank M3) : une FG confirmée n'est plus « nicht optimiert »
    zeitfenster: +regeln.zeitToleranzMin || 60 }),
    [weeks, datum, mitarbeiter, fpk.fuehrerscheine, fpk.zuordnungen, baustellenAdr, alle, fgFahrten,
      unterkuenfte, regeln.zeitToleranzMin]);

  // ============================================================
  //  04.09.2026, constructeur R7 — ENREGISTRER LA CORRECTION D'UNE FAHRT.
  //
  //  La porte `aendern` (repository.js:110) porte DÉJÀ les trois gardes que
  //  ce geste appelle : le permis du NOUVEAU conducteur au JOUR de la Fahrt
  //  (Wortlaut 170 / Q16), le véhicule qui peut rouler, et le motif du
  //  deuxième véhicule quand la destination change. Elles ne valent que si
  //  l'écran leur passe leurs PARAMÈTRES : `fahrzeuge` et `fuehrerscheine`
  //  voyagent donc avec le patch, exactement comme à la création (l.159).
  //  Un refus se MONTRE — il ne part pas en promesse non tenue.
  // ============================================================
  const fahrtSpeichern = async (f) => {
    if (!bearbeiten || bearbeiten.id !== f.id) return;
    const basis = bearbeiten.basis || {}; const geaendert = (k) => !bearbeiten.basis || String(bearbeiten[k] ?? "") !== String(basis[k] ?? "");   // PR-dispo-c-03 : seuls les champs TOUCHÉS depuis l'ouverture partent ; leur valeur d'ouverture voyage (`erwartet`) et la porte refuse si l'autre l'a changée entre-temps
    const voll = {
      fahrerId: bearbeiten.fahrerId || "",
      // BUGS-947 S131-4 : `maName("")` rend "" — une valeur FAUSSE. Le
      // `|| f.fahrerName` reprenait donc l ancien nom alors que `fahrerId`
      // partait a vide : la Fahrt gardait un conducteur nomme sans id. On
      // vide les deux ensemble, ou aucun.
      fahrerName: bearbeiten.fahrerId ? (maName(bearbeiten.fahrerId) || f.fahrerName || "") : "",
      fahrzeugId: bearbeiten.fahrzeugId || "",
      privatAuto: bearbeiten.fahrzeugId === "privat",
      abfahrtZeit: bearbeiten.abfahrtZeit || "",
      abfahrtOrt: bearbeiten.abfahrtOrt || "",
      // AUDIT 07-B-02 — les places ne partent que si on les a touchées : sinon
      // un changement de véhicule garde sa règle (n°11, places du véhicule).
      ...(String(bearbeiten.plaetze ?? "") !== String(f.plaetze ?? "") ? { plaetze: bearbeiten.plaetze } : {}),
    }; const felder = ["fahrerId", "fahrzeugId", "abfahrtZeit", "abfahrtOrt", "plaetze"].filter((k) => k in voll && geaendert(k)); if (!felder.length) { setBearbeiten(null); return; } const patch = { ...Object.fromEntries(felder.flatMap((k) => (k === "fahrerId" ? [["fahrerId", voll.fahrerId], ["fahrerName", voll.fahrerName]] : k === "fahrzeugId" ? [["fahrzeugId", voll.fahrzeugId], ["privatAuto", voll.privatAuto]] : [[k, voll[k]]]))),
      ...(bearbeiten.basis ? { erwartet: Object.fromEntries(felder.map((k) => [k, basis[k]])) } : {}), fahrzeuge, fuehrerscheine: fpk.fuehrerscheine || {}, ...recht };
    try {
      await fahrgemeinschaftRepository.aendern(f.id, patch, akteur);
      setBearbeiten(null);
      toast && toast(tt("Fahrt geändert ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const fahrtAusVorschlag = async (v) => {
    try {
      const fahrer = v.fahrerKandidaten[0];
      if (!fahrer) { toast && toast(tt("Kein Fahrer mit Auto — Fahrzeug unten von Hand wählen."), "warn"); return; }
      const neu = await fahrgemeinschaftRepository.anlegen({ datum: v.datum,
        baustelle: v.baustellen[0], abfahrtZeit: "",   // 23.12.2026 : der Schichtbeginn ist keine Abfahrt
       
        fahrerId: fahrer.maId, fahrerName: fahrer.name,
        fahrzeugId: fahrer.fahrzeugId, privatAuto: fahrer.art === "privat",
        plaetze: fahrer.art === "privat" ? sitzplaetze({ typ: "auto" })
          : sitzplaetze(fahrzeuge.find((z) => z.id === fahrer.fahrzeugId) || { typ: "auto" }),
        fahrzeuge, fuehrerscheine: fpk.fuehrerscheine || {}, ...recht }, akteur);
      const passagiere = v.mitglieder.filter((p) => p.maId !== fahrer.maId);
      const passen = passagiere.slice(0, Math.max(0, +neu.plaetze || 0));
      const draussen = passagiere.slice(passen.length);
      const besetzt = await mitfahrerEinsetzen(passen,   // 07-B-10 : un Einsteigen refusé en route nomme qui est monté et qui non
        p => fahrgemeinschaftRepository.einsteigen(neu.id, { maId: p.maId, name: p.name, ...recht }, akteur)); if (besetzt.fehler) { toast && toast(teilErfolgSatz(besetzt, tt), "warn"); return; }
      toast && toast(tt("Fahrgemeinschaft angelegt ✓") + ` — ${1 + passen.length} 👥`
        + (draussen.length ? ` · ${draussen.length} ${tt("ohne Platz — zweites Auto nötig")}` : ""),
      draussen.length ? "warn" : undefined);
    } catch (e) { toast && toast(e.message, "err"); }
  };

  const maName = (id) => ((alleMitarbeiter.find((m) => m.id === id) || {}).name) || id || "";

  const anlegen = () => einmal("anlegen", async () => {
    try {
      // n°151 — LE DÉCLENCHEUR MANQUANT. La règle 7 du module dit « sans
      // Führerschein VALIDE, personne ne conduit », `fuehrerscheinStatus`
      // rend `fahrbereit: false` pour un permis absent ou périmé, et
      // `fgAktualitaet` (§14) le vérifie. Trois écrans la lisaient — les
      // Vorschläge, l'analyse, le contrôle d'actualité — et la création À LA
      // MAIN, jamais. Mesuré au TEST 52 : `T4-MA-STORNO`, marqué
      // « FÜHRERSCHEIN FEHLT » dans le Fuhrpark, accepté comme Fahrer sans
      // un mot. C'est ici que le Fuhrpark et l'Einsatzplanung devaient se
      // parler, et ils se taisaient.
      //
      // On REFUSE, on ne se contente pas de nommer : contrairement au
      // logement d'un autre chantier (n°149), conduire sans permis n'a aucun
      // cas légitime. Un permis qui expire bientôt reste `fahrbereit: true`
      // — il n'est donc pas bloqué, seulement les absents et les périmés.
      const neuF = await fahrgemeinschaftRepository.anlegen({ ...form, datum,
        fahrerName: maName(form.fahrerId) || form.fahrerId, fahrzeuge,
        fuehrerscheine: fpk.fuehrerscheine || {}, ...recht }, akteur);
      // n°151, seconde face — DOCTRINE CORRIGÉE le 03.09.2026 (R14, batterie
      // A15/clause 170). Ce commentaire disait : « un permis ABSENT du dossier
      // ne peut pas l'être [refusé] — on ne sait rien, et bloquer sur une
      // lacune de saisie fermerait la fonction entière. » Le Wortlaut 170
      // (réponse de Proprietaire à Q16 du 26.08, appliquée par le n°347) a tranché
      // l'inverse : « personne ne conduit pour l'entreprise sans permis au
      // dossier », et « La Fahrgemeinschaft, seule exception mesurée,
      // s'ALIGNE ». `fuehrerscheinPruefen` REFUSE donc l'absent comme le
      // périmé, en nommant l'endroit où compléter — mesuré par
      // `agenten-axe-r14-a1-a4-a10-a12-a14-a15.test.js` (« CLAUSE 170 ·
      // JOUEE »). Ce qui reste ici n'est plus le rattrapage d'une lacune
      // tolérée, mais le cas résiduel du dossier INCOMPLET : une entrée de
      // permis existe et laisse conduire, sans porter de NUMÉRO. On le dit au
      // moment du geste, et on renvoie là où la donnée se saisit.
      if (neuF && neuF.fahrerId && !((fpk.fuehrerscheine || {})[neuF.fahrerId] || {}).nummer)
        toast && toast(`${tt("Achtung: für diesen Fahrer ist kein Führerschein hinterlegt")} — ${tt("im Fuhrpark unter Führerscheine nachtragen")}`, "warn");
      setForm({ baustelle: "", abfahrtOrt: "", abfahrtZeit: "", zielOrt: "", fahrerId: "", fahrzeugId: "", plaetze: "", mehrfahrzeugGrund: "" });
      toast && toast(tt("Fahrt angelegt ✓"));
    } catch (e) { toast && toast(e.message, "err"); }
  });

  const offeneProbleme = probleme.filter((p) => p.status === "offen").length; const tagVorschlaege = vorschlaege.filter((v) => v.datum === datum).length; const fgGeladen = q.isSuccess && qV.isSuccess && qP.isSuccess; const fgGruppe = bereichVonSeg(FG_BEREICHE, seg, "planen"); const fgModell = enteteVueAn("fahrgemeinschaft"); const fgZiel = (() => { try { return schalterAn("ui:bereich_pastille_ziel"); } catch { return false; } })(); useModulBandMelden("fahrgemeinschaft", fgModell ? { bereiche: FG_BEREICHE, aktiv: fgGruppe, onWahl: (x) => setSeg(x), zahlReiter: fgZiel ? fgZahlReiter(tagVorschlaege, offeneProbleme) : null } : null);   // n°1058-b : sous AN, les Bereiche passent dans la bande du Ressort (modèle n°1055)   // 03.11 · Ressort Fahrgemeinschaften : Kopf + Bereiche, nur schon gerechnete Zahlen

  return (
    /* 05.09.2026, ronde PREMIUM — `fg-bereich` est la POIGNEE du territoire :
       `.uk-karte` et `.uk-akt` vivent aussi chez Lohn, Projekte et Statistik.
       Aucune classe existante ne bouge, aucune sonde ne perd sa prise. */
    <div data-anker="fahrgemeinschaft" className="kf-lt fg-bereich rf-log rf-log-fg" data-fg-zentrale="ja" data-fg-gruppe={fgGruppe}>{qF.data !== undefined && qV.data !== undefined && <FahrgemeinschaftZwillingPanel weeks={weeks} fahrgemeinschaften={fahrgemeinschaften} vorschlaege={vorschlaege} setSeg={setSeg} />}{fgModell ? null : <><ModulKopf anker="fg" ueber={tt("Ressort")} titel="Fahrgemeinschaften" satz={fgGeladen ? [`${tagVorschlaege} ${tt(tagVorschlaege === 1 ? "Vorschlag" : "Vorschläge")}`, `${fahrten.length} ${tt(fahrten.length === 1 ? "Fahrt" : "Fahrten")}`, `${offeneProbleme} ${tt(offeneProbleme === 1 ? "offenes Problem" : "offene Probleme")}`].join(" · ") : tt("Wird geladen …")} kennzahl={fgGeladen ? { wert: tagVorschlaege, label: "Vorschläge" } : null} aktionen={[fgGeladen && tagVorschlaege > 0 && seg !== "vorschlaege" ? { text: `${tt("Vorschläge prüfen")} →`, onClick: () => setSeg("vorschlaege"), anker: "fg.kopf-vorschlaege" } : null, offeneProbleme > 0 ? { text: tt("Probleme"), art: "ghost", onClick: () => setSeg("probleme"), anker: "fg.kopf-probleme" } : { text: tt("Fahrten"), art: "ghost", onClick: () => setSeg("fahrten"), anker: "fg.kopf-fahrten" }]} /><ModulBereiche anker="fg" bereiche={FG_BEREICHE} aktiv={fgGruppe} zahlen={{ planen: tagVorschlaege, probleme: offeneProbleme }} {...((() => { try { return schalterAn("ui:bereich_pastille_ziel"); } catch { return false; } })() ? { zahlReiter: fgZahlReiter(tagVorschlaege, offeneProbleme) } : {})} onWahl={(x) => setSeg(x)} reiterLabel={FG_REITER_LABEL} /><ImVorschlag modul="fahrgemeinschaft" /></>}
      <div className="seg2 wide no-print" data-reiter="fg">
        <button className={seg === "vorschlaege" ? "on" : ""} data-gruppe="planen" data-anker="fg.reiter-vorschlaege" onClick={() => setSeg("vorschlaege")}><LinienIcon name="ziel" size={16} />{tt("Vorschläge")}</button>
        <button className={seg === "fahrten" ? "on" : ""} data-gruppe="fahrten" data-anker="fg.reiter-fahrten" onClick={() => setSeg("fahrten")}><LinienIcon name="auto" size={16} />{tt("Fahrten")}</button>
        <button className={seg === "nichtoptimiert" ? "on" : ""} data-gruppe="planen" data-anker="fg.reiter-nichtoptimiert" onClick={() => setSeg("nichtoptimiert")}><LinienIcon name="suche" size={16} />{tt("Nicht optimiert")}</button>
        <button className={seg === "probleme" ? "on" : ""} data-gruppe="probleme" data-anker="fg.reiter-probleme" onClick={() => setSeg("probleme")}>
          <LinienIcon name="alert" size={16} />{tt("Probleme")}{offeneProbleme ? ` (${offeneProbleme})` : ""}</button>
        <button className={seg === "statistik" ? "on" : ""} data-gruppe="statistik" data-anker="fg.reiter-statistik" onClick={() => setSeg("statistik")}><LinienIcon name="chart" size={16} />{tt("Statistik")}</button>
      </div>
      {/* ============================================================
          04.09.2026, ronde RESPONSIVE — LE JOUR N'EST PAS UN ONGLET.
          Le champ de date vivait DANS la barre d'onglets, pousse au bout par
          un `.grow` et sans la moindre etiquette. Sur telephone la barre
          replie (`.seg2{flex-wrap:wrap}` sous 1020 px) : le champ tombait
          entre deux onglets, aussi large qu'eux, et rien ne disait ce qu'il
          reglait. Il descend dans sa propre rangee d'actions, avec son `.lbl`
          au-dessus — la forme de tous les champs de la maison sur telephone
          (loi 5 de la ronde). Les onglets, eux, ne portent plus que des
          onglets et replient proprement.
          ============================================================ */}
      <div className="kf-lt-akt no-print">
        <label className="lbl">{tt("Tag")}
          <DatumFeld className="inp" value={datum} onChange={(e) => setDatum(e.target.value)} /></label>{wochenWahl && wiTag >= 0 && <div className="wo-wahl" data-anker="fg.woche">{wochenWahl(wiTag, (i) => setDatum(tagDerWoche(weeks[i])))}</div>}
      </div>

      {seg === "vorschlaege" && <FgEchtPlatz Karte={FgEcht} r={echtR} />}{seg === "vorschlaege" &&
        <FgVorschlaege echt={{ r: echtR, wert: qVr.data || null, fuhrpark: fpk.geladen === false ? null : { zuordnungen: fpk.zuordnungen || [] } }} onTag={setDatum} datum={datum} weeks={weeks} mitarbeiter={mitarbeiter}
          unterkuenfte={unterkuenfte} fuehrerscheine={fpk.fuehrerscheine || {}}
          zuordnungen={fpk.zuordnungen || []} fahrzeuge={fahrzeuge}
          fahrten={unterwegsFahrten} vorschlaege={vorschlaege}
          fahrgemeinschaften={fahrgemeinschaften} regeln={regeln}
          baustellenAdr={baustellenAdr} tagEintraege={tagEintraege} probleme={probleme}
          toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRechte} />}

      {seg === "nichtoptimiert" &&
        <FgNichtOptimiert kopf={kopf} zusammen={zusammen} leer={leer} doppel={doppel}
          erkannt={erkannt} konflikte={konflikte} onFahrtAusVorschlag={fahrtAusVorschlag} darfIchSchreiben={darfIchSchreiben} />}

      {seg === "probleme" &&
        /* BUGS-947 S131-5 : le parent juge avec `darfSchreiben(..., drole,
           schreibRechte)`, FgProbleme ne recevait que `drole` — les deux
           pouvaient donc se contredire des qu une surcharge de droits etait
           reglee dans les Stammdaten. La surcharge voyage avec le role. */
        <FgProbleme kopf={kopf} probleme={probleme} fahrgemeinschaften={fahrgemeinschaften}
          toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRechte} />}

      {seg === "statistik" &&
        <FgStatistik kopf={kopf} fahrgemeinschaften={fahrgemeinschaften} vorschlaege={vorschlaege} datum={datum}
          regeln={regeln} toast={toast} akteur={akteur} drole={drole} schreibRechte={schreibRechte} />}

      {seg === "fahrten" && <>
      <section className="sec">
        <div className="sec-h"><span className="sec-n">{secIkone("🚗")}</span>
          <span className="sec-t">{tt("FAHRGEMEINSCHAFTEN")} ({fahrtenAm(fahrgemeinschaften, alle, datum).length})</span></div>
        <div className="sec-b">
          <div className="hint">{tt("Fahrer, Mitfahrer, Fahrzeug, Plätze, Abfahrt, Ziel — geführt von Einsatzplanung UND Fuhrpark, gegen Doppelfahrten und leere Autos.")}</div>
          {/* Audit 10.11.2026 (tank-fuhrpark M3) : la FG confirmée aux Vorschlägen EST une Fahrt du jour. Elle se lit ici ;
              elle se change là où elle a été décidée (Vorschläge › Entschieden an diesem Tag). */}
          <div className="lange-liste">{fgFahrten.map((f) => (
            <div key={f.id} className="uk-karte" data-fg-fahrt={f.fgId}>
              <div className="uk-kopf"><b className="uk-name">🚗 {f.baustelle}</b>
                <span className="wchip slate">🕓 {f.abfahrtZeit || "—"}</span>
                <span className="wchip green">{tt(f.fgStatus === "Beendet" ? "Fahrgemeinschaft beendet" : "Fahrgemeinschaft bestätigt")}</span></div>
              <div className="uk-fakten">
                <span>👤 {tt("Fahrer")}: <b>{f.fahrerName || "—"}</b></span>
                {f.privatAuto ? <span>🚙 {tt("Privatauto")}</span>
                  : f.fahrzeugId ? <span>🚙 {((fahrzeuge.find((x) => x.id === f.fahrzeugId) || {}).kennzeichen) || f.fahrzeugId}</span> : null}
                {f.abfahrtOrt ? <span>📍 {tt("Treffpunkt")}: {f.abfahrtOrt}</span> : null}
                {f.mitfahrer.map((m) => <span key={"fgp" + (m.maId || m.name)}>👷 {m.name || m.maId}</span>)}
              </div>
              <div className="fns">{tt("Aus den Vorschlägen bestätigt — ändern unter „Vorschläge“.")}</div><VerbundenKnopf objekt={fahrtObjekt(f)} />
            </div>))}

          {fahrten.map((f) => (
            <div key={f.id} className="uk-karte" data-anker="fg-fahrt-anlegen" data-id={f.id}>
              {/* S-077 : la Schicht n'a plus lieu — on le dit, on ne supprime
                  rien. Une Fahrt n'a pas de statut à basculer ; le fait, le
                  motif, et la décision revient à celui qui la lit. */}
              {ohneSchicht.get(f.id) &&
                <div className="warn-gross" style={{ marginBottom: 8 }} role="alert">
                  🚫 <b>{tt("Passt nicht zum Plan")}</b> —{" "}
                  {ohneSchicht.get(f.id).wirkung === "aufloesen"
                    ? tt("niemand aus dieser Fahrt ist noch für diese Baustelle eingeplant. Fahrt prüfen — automatisch entfernt wird nichts.")
                    : `${ohneSchicht.get(f.id).weg.map((p) => p.name).join(", ")} — `
                      + tt("nicht mehr eingeplant. Fahrt neu ordnen.")}
                </div>}
              {/* 04.09.2026, ronde « formatage » — L'ADRESSE DE DÉPART ÉTAIT
                  DANS UN JETON D'ÉTAT. « 06:15 · Sammelplatz Hauptstraße 14,
                  Gelsenkirchen » sortait en majuscules grasses 10 px, sur
                  trois lignes, à côté de deux vrais statuts : la seule ligne
                  qui n'était pas un statut portait la graphie du statut. Le
                  jeton ne garde que l'HEURE ; le lieu redescend en fait, avec
                  les autres faits. */}
              <div className="uk-kopf"><b className="uk-name">🚗 {f.baustelle}</b>
                <span className="wchip slate">🕓 {f.abfahrtZeit || "—"}</span>
                <span className={"wchip " + (freiePlaetze(f) ? "green" : "amber")}>
                  {freiePlaetze(f)} {tt(freiePlaetze(f) === 1 ? "Platz frei" : "Plätze frei")}</span>{/* P099-07 : « 1 Platz frei », « 4 Plätze frei » — jamais « Platz/Plätze ». */}
                {/* 05.09.2026, S33 — le conducteur a quitté la maison. La Fahrt
                    n'est pas supprimée (ses passagers ont besoin d'y aller) :
                    elle DIT qu'il manque quelqu'un au volant, là où on la lit. */}
                {f.fahrerFehlt
                  ? <span className="wchip red" title={f.fahrerFehltGrund || ""}>⚠ {tt("Fahrer fehlt")}</span>
                  : null}
              </div>
              {/* Bloc 25 + n°93 : les faits en puces — plus de ligne-serpent. */}
              <div className="uk-fakten" data-anker="fg-einsteigen" data-id={f.id} data-wert="mitfahrer">
                <span>👤 {tt("Fahrer")}: <b>{f.fahrerName || "—"}</b></span>
                {f.privatAuto || f.fahrzeugId === "privat"
                  ? <span>🚙 {tt("Privatauto")}</span>
                  : f.fahrzeugId ? <span>🚙 {((fahrzeuge.find((x) => x.id === f.fahrzeugId) || {}).kennzeichen) || f.fahrzeugId}</span> : null}
                {f.abfahrtOrt ? <span>📍 {tt("Abfahrtsort")}: {f.abfahrtOrt}</span> : null}
                {(f.mitfahrer || []).length
                  ? (f.mitfahrer || []).map((m) => (
                    <span key={"p" + (m.maId || m.name)}>👷 {m.name || m.maId}</span>))
                  : <span className="fns">🧑‍🤝‍🧑 {tt("noch niemand")}</span>}
                {f.zielOrt && f.zielOrt !== f.baustelle ? <span>🎯 {tt("Ziel")}: {f.zielOrt}</span> : null}
                {/* Le motif du 2e véhicule est une PHRASE (Bloc 25, saisie
                    libre) : il vivait dans un jeton de statut en majuscules
                    grasses. Il redescend parmi les faits, où il se lit. */}
                {f.mehrfahrzeugGrund
                  ? <span>🚗+ {tt("Weiteres Fahrzeug — begründet")}: {f.mehrfahrzeugGrund}</span> : null}
              </div><VerbundenKnopf objekt={fahrtObjekt(f)} />
              <div className="uk-akt kf-lt-akt no-print">
                {zustieg && zustieg.fahrtId === f.id
                  ? <>
                    {/* 04.09.2026, ronde RESPONSIVE (loi 5) : ce champ n'avait
                        AUCUNE etiquette — sur telephone il tombait seul sous
                        les boutons, sans dire ce qu'il choisit. */}
                    <label className="lbl">{tt("Mitarbeiter")}
                    <JosanWahl className="inp" value={zustieg.maId} onChange={(e) => setZustieg({ ...zustieg, maId: e.target.value })}>
                      <option value="">{tt("— Mitarbeiter —")}</option>
                      {mitarbeiter.filter((m) => m.id !== f.fahrerId).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </JosanWahl></label>
                    <button className="btn-prim fp-einst-btn" data-anker="fg-einsteigen" data-id={f.id} data-wert="einsteigen" disabled={!zustieg.maId} title={!zustieg.maId ? tt(FG_WER_FEHLT) : ""} onClick={() => einmal("einsteigen:" + f.id, async () => {
                      try {
                        await fahrgemeinschaftRepository.einsteigen(f.id, { maId: zustieg.maId, name: maName(zustieg.maId), ...recht }, akteur);
                        setZustieg(null); toast && toast(tt("Eingestiegen ✓"));
                      } catch (e) { toast && toast(e.message, "err"); }
                    })}>{tt("Einsteigen")}</button>
                    <button className="btn-ghost sm" onClick={() => setZustieg(null)}>{tt("Abbrechen")}</button>
                  </>
                  : darfIchSchreiben && <button className="btn-ghost sm" onClick={() => setZustieg({ fahrtId: f.id, maId: "" })}>+ {tt("Mitfahrer")}</button>}
                {(f.mitfahrer || []).map((m) => (
                  <button key={m.maId || m.name} className="btn-ghost sm" data-anker="fg-aussteigen" data-id={f.id} data-ma={m.maId || m.name} title={darfIchSchreiben ? tt("aussteigen") : tt(FG_NUR_LESEN)} disabled={!darfIchSchreiben}
                    onClick={() => einmal("aussteigen:" + f.id + ":" + (m.maId || m.name), async () => {   // PR-dispo-c-04 : un geste à la fois
                      // 02.09.2026, agents : la descente refuse désormais un
                      // homme qui n'est pas à bord (vue périmée, double clic).
                      // Le refus se montre, comme celui de la montée juste
                      // au-dessus — il ne part pas en promesse non tenue.
                      const fo = folgeFuer("fg_aussteigen", { f, person: m }, tt("Aussteigen lassen")); if (fo && !await frage({ folgen: fo, gefahr: false, titel: tt("Aussteigen lassen?"), text: `${m.name || m.maId} · ${tagDe(f.datum)} · ${f.baustelle || "—"}`, okLabel: tt("aussteigen") })) return;
                      try {
                        await fahrgemeinschaftRepository.aussteigen(f.id, m.maId || m.name, akteur, recht);
                        toast && toast(tt("Ausgestiegen")); folgeTun(fo);
                      } catch (e) { toast && toast(e.message, "err"); }
                    })}>
                    ↩ {m.name || m.maId} {tt("aussteigen")}</button>))}
                {darfIchSchreiben && <button className="btn-ghost sm" data-anker="fg-fahrt-loeschen" data-id={f.id} title={tt("Fahrt löschen")} aria-label={tt("Fahrt löschen")} onClick={async () => {
                  // 24.09.2026 — la boîte NOMME la Fahrt comme sa carte (Baustelle,
                  // conducteur) : `f.fahrer` n'existe pas sur la Fahrt de l'écran,
                  // elle retombait toujours sur l'UUID (mesuré sur le staging).
                  const fo = folgeFuer("fg_aufloesen", { f }, "Löschen"); const a = await frage({ folgen: fo,
                    titel: tt("Fahrt wirklich löschen?"),
                    text: `${tagDe(f.datum) || f.datum || ""} · ${f.baustelle || "—"} · ${f.fahrerName || "—"}`, gefahr: true,
                    // ============================================================
                    //  04.09.2026, règle (1) de Proprietaire · audit §B — LA
                    //  CORBEILLE ÉTAIT GARDÉE PLUS SÉVÈREMENT QUE LE DÉFINITIF.
                    //
                    //  « Le vrai déséquilibre est l'inverse de la règle » :
                    //  cette Fahrt part au Papierkorb et se restaure
                    //  (`fahrgemeinschaftRepository.papierkorb` l.247 /
                    //  `wiederherstellen` l.266) — et elle exigeait le mot
                    //  LÖSCHEN, que des destructions définitives voisines ne
                    //  demandent pas. Un mot à taper qu'on tape dix fois par
                    //  semaine pour du réversible n'est plus un frein : il
                    //  entraîne le réflexe qu'il devait empêcher.
                    //
                    //  Ce qui reste : le rouge, le motif obligatoire, la Fahrt
                    //  nommée. Ce qui s'ajoute : la boîte DIT que ça se
                    //  récupère — une corbeille tue par ce qu'elle tait.
                    // ============================================================
                    details: `${(f.mitfahrer || []).length} ${tt("Mitfahrer")} · `
                      + tt("Die Fahrt geht in den Papierkorb und kann wiederhergestellt werden.") + "\n"
                      + tt("Die Löschung wird im Verlauf protokolliert."),
                    okLabel: tt("In den Papierkorb legen"),
                    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true } });
                  if (!a || !a.ok) return;
                  try {
                    await fahrgemeinschaftRepository.loeschen(f.id, akteur, a.text, recht);
                    toast && toast(tt("Fahrt gelöscht — Akt im Verlauf.")); folgeTun(fo);
                  } catch (err) { toast && toast(err.message, "err"); }
                }}>🗑</button>}
                {/* ============================================================
                    04.09.2026, constructeur R7 — G8 porte ROUGE ④ et
                    ronde-6-offen n°19 : « le ✎ Fahrt bearbeiten : `_roh.aendern`
                    (repository.js:91) porte deja la garde permis ecrite pour ce
                    geste et n a AUCUN appelant d ecran ; le champ Fahrer n existe
                    qu a la creation ».
                    La porte était écrite, gardée (permis au JOUR de la Fahrt,
                    véhicule roulant, motif du 2e véhicule) — et personne ne
                    pouvait l'ouvrir : changer de conducteur exigeait de
                    SUPPRIMER la Fahrt et ses passagers, puis de tout ressaisir.
                    ============================================================ */}
                {darfIchSchreiben &&
                  <button className="btn-ghost sm" title={tt("Fahrer, Fahrzeug oder Abfahrt korrigieren — der Führerschein wird erneut geprüft")}
                    onClick={() => setBearbeiten(bearbeiten && bearbeiten.id === f.id ? null : {
                      id: f.id, fahrerId: f.fahrerId || "", fahrzeugId: f.fahrzeugId || "",
                      abfahrtZeit: f.abfahrtZeit || "", abfahrtOrt: f.abfahrtOrt || "",
                      plaetze: f.plaetze ?? "", basis: { fahrerId: f.fahrerId || "", fahrzeugId: f.fahrzeugId || "", abfahrtZeit: f.abfahrtZeit || "", abfahrtOrt: f.abfahrtOrt || "", plaetze: f.plaetze ?? "" } })}>
                    ✎ {tt("Fahrt bearbeiten")}</button>}
              </div>
              {bearbeiten && bearbeiten.id === f.id &&
                <div className="fgrid no-print" style={{ marginTop: 8 }}>
                  <label>{tt("Fahrer")}
                    <JosanWahl className="inp" value={bearbeiten.fahrerId}
                      onChange={(e) => setBearbeiten({ ...bearbeiten, fahrerId: e.target.value })}>
                      <option value="">{tt("— Fahrer —")}</option>
                      {baustellenAuswahl(alleMitarbeiter, bearbeiten.fahrerId).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
                    </JosanWahl></label>
                  <label>{tt("Fahrzeug")}
                    <JosanWahl className="inp" value={bearbeiten.fahrzeugId}
                      onChange={(e) => setBearbeiten({ ...bearbeiten, fahrzeugId: e.target.value })}>
                      <option value="">{tt("— Fahrzeug —")}</option>
                      <option value="privat">{tt("Privatauto")}</option>
                      {fahrzeuge.map((z) => <option key={z.id} value={z.id}>{z.kennzeichen || z.id}</option>)}
                    </JosanWahl></label>
                  <label>{tt("Abfahrt")}
                    <input className="inp" value={bearbeiten.abfahrtZeit}
                      onChange={(e) => setBearbeiten({ ...bearbeiten, abfahrtZeit: e.target.value })} /></label>
                  <label>{tt("Abfahrtsort")}
                    <input className="inp" value={bearbeiten.abfahrtOrt}
                      onChange={(e) => setBearbeiten({ ...bearbeiten, abfahrtOrt: e.target.value })} /></label>
                  <label>{tt("Plätze")}
                    <input className="inp" type="number" min={1} value={bearbeiten.plaetze}
                      placeholder={String(plaetzeVorgabe("", bearbeiten.fahrzeugId, fahrzeuge) || "")}
                      onChange={(e) => setBearbeiten({ ...bearbeiten, plaetze: e.target.value })} /></label>
                  <div className="fakt">
                    <button className="btn-ghost sm" onClick={() => setBearbeiten(null)}>{tt("Abbrechen")}</button>
                    <button className="btn-prim fp-einst-btn"
                      onClick={() => einmal("speichern:" + f.id, () => fahrtSpeichern(f))}>{tt("Speichern")}</button>
                  </div><ImpaktVorschau geste="fahrt_aendern" daten={{ fahrt: f, neu: bearbeiten }} />
                </div>}
            </div>))}</div>
          {/* 05.09.2026, langue de design §7 : l'etat vide a une forme. */}
          {!fahrten.length && <LeerOderFehlerSchalter quelle={FAHRG_KEY}><div className="empty fg-empty">
            <span className="empty-ic" aria-hidden="true">🚗</span>
            {tt(q.isLoading ? "Wird geladen …" : leerSatz("Keine Fahrt an diesem Tag.", QUELLE.fahrgemeinschaft))}</div></LeerOderFehlerSchalter>}

          {/* ============================================================
              04.09.2026, constructeur B — LE PAPIERKORB DE LA FAHRT.

              Règle du 04.09 (Proprietaire) : « une suppression = corbeille +
              Papierkorb + wiederherstellen, jamais un filter sec sur une
              pièce qui porte de l'argent ou une preuve ». Une Fahrt EST une
              preuve : elle dit qui était dans quelle voiture, quel jour, avec
              quel conducteur — et elle justifie l'économie que la Statistik
              compte. La corbeille se montre seulement si elle contient
              quelque chose : une corbeille vide est du bruit.
              ============================================================ */}
          {papierkorb.length > 0 && <details className="hint no-print" data-anker="fg-fahrt-wiederherstellen" data-wert="papierkorb" style={{ marginTop: 12 }}>
            <summary>🗑 {tt("Papierkorb — gelöschte Fahrten")} ({papierkorb.length})</summary>
            {/* 04.09.2026, ronde « formatage » — la corbeille entassait la
                date, le chantier, le conducteur, le nombre de passagers, le
                nom de celui qui a supprimé ET le motif dans une rangée de
                pastilles, avec le bouton de retour au bout comme s'il en était
                une. Une ligne de liste comme les autres : date à gauche en
                colonne fixe, la pièce au milieu, sa trace en sous-ligne. */}
            {papierkorb.map((f) => (
              <div key={f.id} className="drow">
                <span className="w150 dchip"><span className="wchip slate">🗑 {tagDe(f.datum)}</span></span>
                <span className="grow">{f.baustelle} · {f.fahrerName || "—"} · {(f.mitfahrer || []).length} 👥
                  <span className="fns drow-sub">{tt("gelöscht von")} {f.geloeschtVon || "—"}{f.geloeschtGrund ? ` · ${f.geloeschtGrund}` : ""}</span></span>
                {darfIchSchreiben && <button className="linkbtn no-print" data-anker="fg-fahrt-wiederherstellen" data-id={f.id}
                  title={tt("Die Fahrt kehrt genau so zurück, wie sie war — mit Fahrer und Mitfahrern")}
                  onClick={() => fahrtWiederherstellen(f)}>↩ {tt("Wiederherstellen")}</button>}
              </div>))}
          </details>}

          {/* ---------- Neue Fahrt ---------- (07-B-03 : seulement pour qui écrit) */}{!darfIchSchreiben && <div className="hint no-print" data-testid="fg.nur-lesen" style={{ marginTop: 14 }}>{tt(FG_NUR_LESEN)}</div>}
          {darfIchSchreiben && <div className="uk-karte no-print" style={{ marginTop: 14 }}>
            <div className="uk-kopf"><b className="uk-name">+ {tt("Neue Fahrt")} · {tagDe(datum)}</b></div>
            <div className="fgrid" style={{ marginTop: 8 }}>
              <label className="f2">{tt("Ziel (Baustelle)")}
                <input className="inp" list="fg-baustellen" value={form.baustelle}
                  onChange={(e) => setForm({ ...form, baustelle: e.target.value })} /></label>
              <datalist id="fg-baustellen">{baustellen.map((b) => <option key={b} value={b} />)}</datalist>
              <label>{tt("Fahrer")}
                <JosanWahl className="inp" value={form.fahrerId} onChange={(e) => setForm({ ...form, fahrerId: e.target.value })}>
                  <option value="">{tt("— Fahrer —")}</option>
                  {mitarbeiter.map((m) => <option key={m.id} value={m.id}>{fahrerOptionLabel(m.name, fuehrerscheinStatus((fpk.fuehrerscheine || {})[m.id] || null, datum ? new Date(`${datum}T12:00:00`) : new Date()), tt)}</option>)}{/* P039-7 : le permis se lit AVANT « Anlegen », comme au Fuhrpark */}
                </JosanWahl></label>
              <label>{tt("Fahrzeug")}
                <JosanWahl className="inp" value={form.fahrzeugId} onChange={(e) => setForm({ ...form, fahrzeugId: e.target.value })}>
                  <option value="">{tt("— Fahrzeug —")}</option>
                  {/* 17.09.2026, bloc BE — la voiture privée manquait ICI et
                      seulement ici : le formulaire de correction, vingt lignes
                      plus haut, l'a toujours offerte, et une Fahrt en privé ne
                      pouvait donc se saisir qu'en deux temps. `"privat"` est
                      une valeur de plein droit du module (fahrzeugPruefen la
                      laisse passer, la Statistik la lit). */}
                  <option value="privat">{tt("Privatauto")}</option>
                  {/* §12 : ne pas proposer une voiture qui ne peut pas rouler.
                      Elle reste VISIBLE — désactivée et motivée — pour que
                      l'on sache pourquoi elle n'est pas là. */}
                  {fahrzeuge.map((z) => {
                    const sperrgrund = fahrzeugEinsatzFehler(z, { sperre: fahrzeugNutzungssperre(z) });
                    return (
                      <option key={z.id} value={z.id} disabled={!!sperrgrund}>
                        {(z.kennzeichen || z.id) + (sperrgrund ? " — " + tt(sperrgrund) : "")}
                      </option>
                    );
                  })}
                </JosanWahl></label>
              <label>{tt("Plätze")}
                <input className="inp" type="number" min={1} value={form.plaetze}
                  placeholder={String(plaetzeVorgabe("", form.fahrzeugId, fahrzeuge) || "")}
                  onChange={(e) => setForm({ ...form, plaetze: e.target.value })} /></label>
              <label>{tt("Abfahrt")}
                <input className="inp" value={form.abfahrtZeit}
                  onChange={(e) => setForm({ ...form, abfahrtZeit: e.target.value })} /></label>
              <label>{tt("Abfahrtsort")}
                <input className="inp" value={form.abfahrtOrt}
                  onChange={(e) => setForm({ ...form, abfahrtOrt: e.target.value })} /></label>
              {/* Bloc 25 : la DESTINATION est un champ propre (défaut Baustelle). */}
              <label>{tt("Ziel-Adresse (Standard: Baustelle)")}
                <input className="inp" value={form.zielOrt}
                  onChange={(e) => setForm({ ...form, zielOrt: e.target.value })} /></label>
              {/* Bloc 25 : un DEUXIÈME véhicule vers la même Baustelle exige un Grund. */}
              {alle.some((x) => x.datum === datum
                && String(x.baustelle || "").trim().toLowerCase() === String(form.baustelle || "").trim().toLowerCase()
                && String(form.baustelle || "").trim()) &&
                <label className="f2">{tt("Warum ein weiteres Fahrzeug? (Pflicht)")}
                  <input className="inp" value={form.mehrfahrzeugGrund}
                    onChange={(e) => setForm({ ...form, mehrfahrzeugGrund: e.target.value })} /></label>}
              <div className="fakt">
                <button className="btn-prim fp-einst-btn" data-anker="fg-fahrt-anlegen" data-wert="anlegen" onClick={anlegen}>{tt("Anlegen")}</button>
              </div>
            </div>
          </div>}<VorschlagKorb1224 akteur={akteur} recht={recht} darf={darfIchSchreiben} toast={toast} />
        </div>
      </section>
      </>}
    </div>
  );
}

/** 24.12. : la Fahrt telle que « Verbunden » la lit (le jour, la Baustelle, qui est assis dedans, le véhicule). */
const tagDerWoche = (w) => { const k = kopfWocheVon(w); return k && k.andere ? k.montag : heute(); }; const wocheVon = (weeks, tag) => (weeks || []).findIndex((w) => { const k = kopfWocheVon(w); return !!k && !!tag && k.key === periodenKey(tag, "woche"); }); const fahrtObjekt = (f) => ({ art: "fahrt", datum: f.datum, baustelle: f.baustelle, fahrzeugId: f.privatAuto ? "" : f.fahrzeugId || "", leute: [f.fahrerName, ...(f.mitfahrer || []).map((m) => m && m.name)].filter(Boolean) });
