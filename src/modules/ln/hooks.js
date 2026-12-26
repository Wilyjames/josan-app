// ============================================================
//  Hook Leistungsnachweis (Sakra) — TanStack Query autour du
//  repository. Lecture live de state:ln + actions einreichen/
//  entfernen. `onSync` (optionnel) est rappelé après chaque écriture
//  pour que l'état React legacy (lnState) relise state:ln — la clé v1
//  garde ainsi UN seul contenu, partagé par la vue v1 et le module.
// ============================================================
import { useEffect, useMemo, useRef, useState } from "react"; import { bandKontextSetzen } from "../zwillingRegler/verhalten/bandKontext.js"; /* Z1 F5b Fähigkeit 9 (13.12) */ import { lnPapierMehrfachAblegen, lnPapierMehrfachText } from "../../lib/lnPapierMehrfach.js"; import { ablageZiele as ablageZieleP3, lnPlanMarkeSetzen as lnPlanMarkeP3 } from "../dateien/logic.js";   // HOTFIX LN-PAPIER phase 3 (ligne neutre : fichier cité par numéro de ligne)
import { useQuery } from "@tanstack/react-query"; import { schalterAn } from "../../lib/schalterKarte.js"; import { BILD_ZUERST_SCHALTER } from "../../lib/bildZuerst1225.js"; import { notierteTage, bleibtAbgelehntText } from "./abgelehnteTage.js";
import { queryClient } from "../../data/queryClient.js"; import { lnAusgabeRueckgabe } from "./ausgabeRueckgabe.js";
import { prepFile, saveFile } from "../../lib/files.js"; import { lnPapierDatei, lnPapierErhaltenDarf, lnFotosAlsPdf } from "../../lib/lnPapier.js"; /* 23.10.2026 · Wortlaut « uniquement et exclusivement en pdf » : un ecran n'est pas une garde, et ce hook est l'etage que TOUT appelant du module traverse avant le magasin */ import { nurPdfPruefen } from "../../lib/dokument/nurPdf.js";
import { uid, clean, euro } from "../../lib/format.js"; import { sakraMaIdAktiv } from "../../lib/sakraMaId.js";   /* n°148 : la clé se lit ici, ln/logic.js reste pur */
// 04.09.2026 — RÈGLE (1) DE PROPRIETAIRE : les deux portes partagées de ce fichier
// (`tankbelegAufheben`, `rechnungAufheben`) sont exposées par cinq écrans sans
// une seule question. La garde vit ici : § E point 1 de l'audit du 04.09.
import { frage } from "../../lib/frage.js"; import { folgeFuer, folgeTun } from "../zwillingFolgen/folge.js"; import { anmahnenFreigegeben } from "./anmahnenBestaetigen.js";   // E2 22.11 : ln:anmahnen_bestaetigen_1122 (AUS) — ligne REMPLACÉE, le compte de lignes ne bouge pas
import { sGet } from "../../lib/storage.js"; import { dokumenteListeAbfrage } from "../../lib/dokument/listenLeser.js";
import { maByName } from "../../lib/lohn.js"; import { lnEinreicherName } from "./einreicher.js"; import { lnAbrechenbarMelden, lnAbrechenbarErledigt } from "./abrechenbarGlocke.js";   /* L3 v2 (3) : ln:abrechenbar_glocke_1130 (AUS) */   // NUIT 30.11 · L3 (C10) : la décision revient à l'émetteur du dépôt
import { dateLabel, DAYS, dayDate, isoDay } from "../../lib/dates.js";
import { tt, ttFor } from "../../i18n.js"; import { lnNachUrteil } from "./lnFrischNachUrteil.js";
import { notificationsRepository } from "../notifications/repository.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { lnRepository } from "./repository.js";
import { lnEintraege, lnBilanz, istLnPflichtig, lnKey, sakraZielKey, lnOffenFuerMa, lnNichtMoeglich, lnNaechsterWechsel, LN_GRUND } from "./logic.js";
import {
  lnManagementListe, arbeitsliste, pruefliste, mgmtBilanz, sakraQualitaet,
  tankbelegDateien, sakraZiele,
  lnBaustellenboxen, boxenArbeitsliste, boxenBilanz, boxenImZeitraum, boxenNachAnr,
  boxenGleicherBaustelle, boxenNachWoche, verantwortlicheDerBox,
  kaestenImZeitraum, kaestenNachAnr,
  hakenTageZurueck, hakenTageAkzeptanz,
} from "./management.js"; import { planHakenTage, ohneHakenVorher } from "./hakenVorher.js"; import { vorabUrteil } from "./vorabUrteil.js"; import { LN_AKZEPTIERT_ST } from "./logic.js";   // REV-LN 1111 · P062
import { lnManagementRepository, logEreignis, TANKBELEG_ZUORDNUNG_QK } from "./managementRepository.js";
import { lnMonatVerriegeltFuer } from "./managementRepository.js"; import { lnLohnWirkungText, lnNachAbschlussText } from "./lnMonatSperre.js"; // R3.3 (c) : die Monatssperre von « RE setzen ✓ »
import { lnAnfrageRepository, LNANFRAGE_QK, lnAnfrageGlockeNachUpload } from "./anfrageRepository.js"; import { anfordernWache, einmalJeSchluessel } from "./anfordernEinmal.js";
import { rechnungAbgleich, vorschlaegeAndereWochen, baustellenImZeitraum, baustellenNachAnr, zeileZeitraum } from "./rechnung.js"; import { rechnungUeberfaelligListe } from "./rechnungKreis1213.js"; import { berlinTag } from "../../lib/dates.js";
import { rechnungRepository, RECHNUNG_QK } from "./rechnungRepository.js"; import { ERLOES_SCHICHT_QK, schichtRechnungKarte } from "./erloesSchicht.js"; import { erloesSchichtRepository } from "./erloesSchichtRepository.js";
import { sakraKanalMitglieder, istKanalRolle,
  // Inventaire 08.08 : `nachrichtenFuerLeser` existait, testee, jamais appelee.
  // R3.3 : elle porte maintenant aussi les epingles et le badge.
  kanalSichtFuerLeser } from "./kanal.js";
import { kanalRepository, KANAL_QK, KANAL_TOPIC } from "./kanalRepository.js"; import { zuruecknehmenAn, darfZuruecknehmen } from "./kanalRepository.js";   // T49
import { sakraWarten, sakraWartenAn } from "./sakraWarten1226.js"; import { nurFuerAlle, sakraGelesen, sakraSchreiben, sakraTuerGilt, tuerZu, zuGemerkt, zuMerken } from "./sakraTuer1226.js";
import { subscribeBroadcast } from "../../data/broadcast.js"; import { reOhneLnGrund, reOhneLnText } from "./rechnungLnPflicht.js";
import { DROLE_LABEL, darfSchreiben } from "../../lib/roles.js"; import { rechnungZuordnenMitPlan, rechnungImPlanSetzen, lnSetzenMitRe, reTageJeZiel, reOffenText, tagDerBox, schonZugeordnetAuf } from "./rechnungInsPlan.js";

/** Ce qui reste à faire en LN pour CE salarié — le même compte que la
 *  bilan de son écran Anträge (lnOffenFuerMa). `null` tant que rien n'est lu. */
export function useMaLnOffen({ data, name, antraege = null, maId = "" } = {}) {   // n°148 : maId
  // E5 4b : LA même lecture de state:ln que useSakraLn (même clé, même cache).
  const q = useQuery({
    queryKey: ["ln", "state"],
    queryFn: () => lnRepository.list(),
  });
  const wartet = !q.data && q.fetchStatus === "fetching" && schalterAn(BILD_ZUERST_SCHALTER); return useMemo(() => (!wartet && data && Array.isArray(data.weeks)   // MA-TELEFON 25.12 : avant la réponse, « rien n'est lu » ne dit plus « tout manque » (et ne déplie plus toutes les semaines avant la première image) ; hors ligne : comme hier
    ? lnOffenFuerMa({ data, name, lnState: q.data || {}, antraege, maId: sakraMaIdAktiv(maId) ? maId : "" }) : null), [data, name, antraege, q.data, maId, wartet]);
}

export function useSakraLn(data, name, { onSync, antraege = null } = {}) {
  const q = useQuery({
    queryKey: ["ln", "state"],
    queryFn: () => lnRepository.list(),
  });
  const lnState = q.data || {};

  const onSyncRef = useRef(onSync);
  useEffect(() => { onSyncRef.current = onSync; });

  // m-L2 (C.rel-dt u468) : `jetzt` n'est plus figé dans le memo. Il avance à l'instant où la liste change
  // d'elle-même (fin d'une Schicht, minuit — lnNaechsterWechsel) et au retour sur l'onglet ; avant, une
  // Schicht finie restait « noch nicht beendet » jusqu'au prochain rafraîchissement des données.
  const [jetzt, setJetzt] = useState(() => new Date());
  const eintraege = useMemo(
    () => lnEintraege(data, name, lnState, { antraege, heute: jetzt }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, name, q.data, antraege, jetzt]
  );
  // 07.11 « ln-nur-bestaetigt » : les Schichten où un LN n'est pas (encore) possible, avec leur raison.
  const nichtMoeglich = useMemo(
    () => lnNichtMoeglich(data, name, lnState, { heute: jetzt }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, name, q.data, jetzt]
  );
  useEffect(() => {
    const warte = Math.min(Math.max(lnNaechsterWechsel(nichtMoeglich, jetzt).getTime() - Date.now() + 1000, 1000), 6 * 3600e3);
    const t = setTimeout(() => setJetzt(new Date()), warte);
    const sichtbar = () => { if (typeof document === "undefined" || document.visibilityState === "visible") setJetzt(new Date()); };
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", sichtbar);
    return () => { clearTimeout(t); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", sichtbar); };
  }, [nichtMoeglich, jetzt]);

  return useMemo(() => {
    const refresh = () => queryClient.invalidateQueries({ queryKey: ["ln", "state"] });

    /** Dépôt/correction d'un LN : compresse, archive, écrit le rec v1
     *  'hochgeladen'. Wortlaut 57 : `file` peut être UN fichier OU une LISTE —
     *  un Leistungsnachweis peut porter plusieurs PDF/photos. */
    const einreichen = async (eintrag, file, zeitraum = null) => {
      // 07.11 « ln-nur-bestaetigt » : une Schicht refusée (future, non confirmée, pas finie, Ausfall) ne reçoit pas
      // de PREMIER dépôt ; une pièce déjà là se corrige toujours.
      if (eintrag && eintrag.grund && !eintrag.rec) throw new Error(LN_GRUND[eintrag.grund] || "Leistungsnachweis nicht möglich");
      const files = await lnFotosAlsPdf(Array.isArray(file) ? file.filter(Boolean) : [file]); await nurPdfPruefen(files); /* P75 · QCM D9 : sous AN ln:foto_pdf, une photo devient PDF avant la MÊME Prüfung ; AUS : la liste telle quelle */ /* 23.10.2026 — RIEN N'ENTRE AU MAGASIN AVANT LE VERDICT DU FORMAT : un depot refuse a moitie laisserait un Nachweis incomplet que personne ne verrait comme tel, donc la porte juge TOUTES les pieces d'abord */
      const dateien = [];
      for (const f of files) {
        const pf = await prepFile(f, 1600);
        const fileId = await saveFile(uid(), pf, { einmal: true, nurIn: "state:ln" });   // perf-0311 (doku-mineurs D-1 : seulement un binaire déjà LN) : le même PDF renvoyé n'entre pas deux fois au magasin
        dateien.push({ fileId, fname: pf.name });
      }
      const res = await lnRepository.einreichen({
        key: sakraZielKey(eintrag), fileId: dateien[0] && dateien[0].fileId,
        fname: dateien[0] && dateien[0].fname, dateien,
        wer: name, lnId: eintrag.lnId || null,
        zeitraum: zeitraum || eintrag.zeitraum || null,
        // S-082 : de quoi nommer la ligne dans la cloche du LN-Management —
        // la clé seule ne dit ni le chantier ni le jour.
        baustelle: eintrag.baustelle || "",
        datumLabel: eintrag.dd ? dateLabel(eintrag.dd) : "",
      });
      if (onSyncRef.current) await onSyncRef.current();
      refresh(); void lnAnfrageGlockeNachUpload({ key: sakraZielKey(eintrag), name });   // NUIT 1121 : il a livré — sa cloche « bitte hochladen » de cette box tombe (tâche de fond, le dépôt ne l'attend pas)
      return Object.assign(dateien, { lohnMonatZu: (res && res.lohnMonatZu) || null }); // R3.5.1 L-B1 : le Lohnmonat clos voyage jusqu'à l'écran, qui le DIT
    };
    const entfernen = async (eintrag, grund = "") => {
      // 17.09.2026 (Gate Sweep ⑤) — le motif saisi à l'écran voyage jusqu'à la
      // porte : c'est LUI qui refuse un retrait sans raison, pas le bouton.
      const r = await lnRepository.entfernen({ key: sakraZielKey(eintrag), grund });
      if (onSyncRef.current) await onSyncRef.current();
      refresh();
      return r;
    };

    return {
      laedt: q.isLoading,
      eintraege,
      nichtMoeglich,
      bilanz: lnBilanz(eintraege),
      // Wortlaut 24.07 : accès dès qu'on répond d'AU MOINS UN LN — une équipe
      // SANS Sakra n'avait sinon personne pour le déposer (istSakra seul).
      eligible: istLnPflichtig(data, name),
      einreichen, entfernen, refresh,
    };
  }, [q.isLoading, eintraege, nichtMoeglich, data, name]);
}

// ============================================================
//  Hook LN-Management (Dispo) — orchestration des actions du LN-Manager
//  au-dessus du repository. Les recs state:ln passent par le repository
//  (+ event_log + RPC best-effort) ; le haken LN/RE du plan passe par
//  `updateWeek` (React), exactement comme le LNView v1. La cloche du Sakra
//  et les Mitteilungen réutilisent l'infra existante.
//
//  Paramètres React fournis par App : { lnState, setLnState, updateWeek,
//    msgs, setMsgs, akteur, toast }.
// ============================================================
async function melde(n) {
  try { await notificationsRepository.sende(n); }
  catch (e) { console.warn("[ln-mgmt] notification", e); }
}

export function useLnManagement(data, week, wi, opts = {}) {
  const { lnState = {}, setLnState, updateWeek, msgs = [], setMsgs, akteur = "LN-Management", toast,
    rechnreg = null } = opts;
  const sd = data && data.stammdaten;

  // Verlauf « qui a fait quoi » (event_log KV) + Tankbelege reçus (sidecar P3).
  const verlaufQ = useQuery({ queryKey: ["eventlog", "ln"], queryFn: () => lnManagementRepository.verlaufListe("ln") });
  const fuelreqQ = useQuery({ queryKey: ["ln", "fuelreq"], queryFn: () => sGet(FUELREQ_KEY, null) });
  // Sidecar d'audit du rapprochement Rechnung (state:rechnungzuordnung).
  const zuordnungQ = useQuery({ queryKey: RECHNUNG_QK, queryFn: () => rechnungRepository.list() });
  // Sidecar Tankbeleg → Baustellenkasten (+ note) — state:tankbelegzuordnung.
  const tbZuordnungQ = useQuery({ queryKey: TANKBELEG_ZUORDNUNG_QK, queryFn: () => lnManagementRepository.tankbelegZuordnungList() });
  // Réclamations de LN en cours (Wortlaut 24.07 : une Anfrage, pas un message).
  const anfragenQ = useQuery({ queryKey: LNANFRAGE_QK, queryFn: () => lnAnfrageRepository.list() });
  // n°279 : les recettes SAISIES A LA MAIN (state:finanzen). MÊME queryKey que
  // le Baustellen-Postfach — un seul cache, donc les deux écrans ne peuvent pas
  // diverger, et l'invalidation de `["fin"]` après une saisie les rafraîchit
  // tous les deux.
  const finQ = useQuery({ queryKey: ["fin", "raw"], queryFn: () => sGet("state:finanzen", null) }); const ezQ = useQuery({ queryKey: ERLOES_SCHICHT_QK, queryFn: () => erloesSchichtRepository.list() });   // QCM A1 (K1-ERLOES)

  // 516 : les Leistungsnachweise DÉRIVÉS du plan (507) vivent dans la
  // Dokumentenablage ; la liste et les boxes les lisent, sous la MÊME clé de
  // cache que les autres lecteurs (`["dokumente"]`, invalidée par la porte).
  const dokQ = useQuery(dokumenteListeAbfrage());   // K4-GPT-PERF-D2 (33-egress M) : über den Listen-Leser — kv/dual die Zeile wie bisher, tables die Köpfe (abgeleiteteLnIndex liest nur Kopf-Felder)
  const dokumente = dokQ.data || null;
  const liste = useMemo(() => lnManagementListe(week, lnState, sd, dokumente),
    [week, lnState, sd, dokumente]);
  // ------------------------------------------------------------
  //  16.10.2026 · BUGS-947 S154-4 — « TOUTES LES SEMAINES » N'EN VOYAIT QU'UNE.
  //
  //  `LnPruefPanel` reçoit `alleWochen` et s'en sert pour le
  //  Mehrerlöspotenzial du §8.1 — « ce qui a été fait et qu'aucun LN ne
  //  couvre ». L'écran lui passait `mgmt.liste`, c'est-à-dire la SEULE semaine
  //  affichée : une Schicht réussie de la semaine d'avant, couverte par un LN
  //  de la semaine d'après, se comptait comme non couverte, et l'inverse. Le
  //  panneau annonçait donc un potentiel de recette calculé sur sept jours.
  //
  //  La liste de toutes les semaines connues se bâtit par la MÊME fonction,
  //  une semaine après l'autre — aucune seconde règle.
  // ------------------------------------------------------------
  const alleWochenListe = useMemo(
    () => ((data && data.weeks) || []).flatMap((w) => lnManagementListe(w, lnState, sd, dokumente)),
    [data, lnState, sd, dokumente]);
  // P4-Korr : file par Baustellenbox (1 LN sur un Leistungszeitraum von→bis).
  const boxen = useMemo(() => lnBaustellenboxen(week, lnState, sd, dokumente),
    [week, lnState, sd, dokumente]); /* K1-AUSGABE-RUECKGABE (31.10.2026) : Ausgabe ↔ Rückgabe aller Wochen, je */ /* Baustelle — dieselbe Box-Regel, eine Woche nach der anderen. */ const ausgabeRueckgabe = useMemo(() => lnAusgabeRueckgabe((data && data.weeks) || [], lnState, sd, dokumente), [data, lnState, sd, dokumente]);
  const qualitaet = useMemo(() => sakraQualitaet(data, lnState, dokumente),
    [data, lnState, dokumente]);
  const tankbelege = useMemo(() => tankbelegDateien(fuelreqQ.data, sd, tbZuordnungQ.data || {}),
    [fuelreqQ.data, sd, tbZuordnungQ.data]);
  // n°274 : `data` en 4ᵉ argument — la double affectation d'une facture se voit
  // sur TOUTES les semaines, pas seulement celle affichée.
  // n°279 : `fin` en 5ᵉ argument — le montant d'une recette manuelle est lu
  // par la MÊME autorité que la carte et le Postfach.
  const abgleich = useMemo(() => rechnungAbgleich(week, rechnreg, zuordnungQ.data || {}, data, finQ.data, schichtRechnungKarte(ezQ.data)),
    [week, rechnreg, zuordnungQ.data, data, finQ.data, ezQ.data]);
  // 05.09.2026 · S66 — le registre est GLOBAL, le rapprochement est semainier.
  // Les Vorschläge des AUTRES semaines sont comptés ici pour que l'écran
  // puisse les NOMMER au lieu d'annoncer « alles zugeordnet ».
  const rechnungFremdeWochen = useMemo(
    () => vorschlaegeAndereWochen((data && data.weeks) || [], week && week.tag, rechnreg, zuordnungQ.data || {}, finQ.data),
    [data, week, rechnreg, zuordnungQ.data, finQ.data]);

  // Refs pour garder des callbacks stables malgré le flux de props legacy.
  const ref = useRef({}); const anfWache = useRef(null); if (anfWache.current == null) { anfWache.current = anfordernWache(); }   // REV-LN 1111 · P032-5
  useEffect(() => {
    // `weeks` : l'attribution groupée (même nom + même A-Nummer) traverse
    // TOUTES les semaines — pas seulement celle affichée (Wortlaut 24.07).
    ref.current = { lnState, setLnState, updateWeek, msgs, setMsgs, akteur, sd, wi,
      weeks: (data && data.weeks) || [] };
  }, [lnState, setLnState, updateWeek, msgs, setMsgs, akteur, sd, wi, data]);

  const ergebnis = useMemo(() => {   // Z1 F5b Fähigkeit 9 (13.12) : rendu après le relais de la bande (fin du hook)
    const sakraId = (name) => { const m = maByName(ref.current.sd || { mitarbeiter: [] }, name); return m ? m.id : null; };
    const sakraSprache = (name) => { const m = maByName(ref.current.sd || { mitarbeiter: [] }, name); return (m && m.sprache) || "de"; };
    const sync = (ln) => { lnNachUrteil(ref.current.setLnState, ln, () => sGet("state:ln", null)); };   // AU-10.C8 : la carte d'aujourd'hui, jamais celle d'avant les sonneries
    const setHaken = (e, feld, on) => {
      const { updateWeek: uw, wi: w } = ref.current;
      if (uw) uw(w, (ww) => { if (feld === "ln") lnSetzenMitRe(ww, e.bi, [e.d], on, rechnreg); else ww.blocks[e.bi].days[e.d][feld] = on ? "X" : ""; });   // 23.12.2026 : LN et RE d'un Kasten facturé marchent ensemble
    };
    // R3.3 — eine zurückgenommene/abgelehnte Entscheidung nimmt den Haken auf
    // ALLEN Tagen zurück, die `akzeptieren` über den Zeitraum gesetzt hat.
    const hakenZurueck = (e, rec) => {
      const { lnState: ls } = ref.current;
      const roh = hakenTageZurueck(week, e.bi, e.gedecktVon || e.key, rec && rec.zeitraum, ls), tage = ohneHakenVorher(roh, rec);   // REV-LN 1111 · P062 (TRANCHÉ) : la croix d'avant l'acceptation reste
      if (tage.length) setHakenTage(e.bi, [], tage);
      else if (!roh.length && !ohneHakenVorher([e.d], rec).length) { /* la croix de ce jour existait avant l'acceptation : elle reste */ } else if (!roh.length) setHaken(e, "ln", false);
    };
    // Attribution Rechnung au Kasten + haken RE sur les jours zählenden du bloc
    // (« le RE se coche sur le chantier ») — même écriture que FinanzenView/LNView v1.
    const setRechnung = (e, nr, reOn) => { if (reOn) lnAbrechenbarErledigt([e.key, e.gedecktVon, ...[0, 1, 2, 3, 4, 5, 6].map((d) => `${week.tag}|${e.bi}|${d}`)]);   // L3 v2 (3)
      const { updateWeek: uw, wi: w } = ref.current;
      if (!uw) return;
      uw(w, (ww) => {
        const b = ww.blocks[e.bi];
        b.rechnr = nr || "";
        (e.tage || []).forEach((d) => { if (b.days[d]) b.days[d].re = reOn ? "X" : ""; });
      });
    };
    const wo = (e, L) => `${e.title} · ${ttFor(L, DAYS[e.d])}${e.dd ? " " + dateLabel(e.dd) : ""}`; const ohneLohn = (r) => (r && r.lohnMonatZu ? ` · ${tt((r.nachAbschluss ? lnNachAbschlussText : lnLohnWirkungText)(r.lohnMonatZu))}` : ""); // R3.5.1 L-B1 (Inhaber-Entscheid 28.10 11:40Z) : un LN jugé dans un Lohnmonat clos passe — et le dit

    // --- Notifications Sakra (cloche v2, routage strict ma:<id>) ---
    // 477-7.2 (M1.ba-09, 11.11) : l'avis d'ACCEPTATION seulement. Le refus sonne par managementRepository.js
    // (clé stable `ln-abgelehnt:<key>`) ; la branche de refus d'ici n'était jamais appelée — retirée.
    const notifySakra = async (e) => {
      const id = sakraId(lnEinreicherName(e, sakraId));
      if (!id) return;
      const L = sakraSprache(lnEinreicherName(e, sakraId));
      await melde({ an: "ma:" + id, typ: "ln_akzeptiert", prioritaet: "info",
        titel: ttFor(L, "Leistungsnachweis akzeptiert"),
        text: `${ttFor(L, "Dein Leistungsnachweis wurde akzeptiert")} · ${wo(e, L)}`,
        ziel: { tab: "antr", bereich: "ln" } });
    };

    // --- Message ciblé aux SAKRA de la team du chantier ohne LN (Mitteilungen) ---
    // Wortlaut §114 : on écrit à TOUS les Sakra de l'équipe ; à la GANZE TEAM
    // seulement si l'équipe ne compte aucun Sakra (voir sakraZiele).
    // n°199 : CONSTRUIRE sans ecrire. L ecriture appartient au geste appelant,
    // et elle se fait UNE seule fois. Auparavant chaque appel faisait
    // `setMsgs([...M, ...add])` en relisant `M` depuis `ref.current` ; dans la
    // boucle de `anmahnen`, chaque tour relisait le MEME tableau perime et
    // ecrasait le precedent : seule la DERNIERE Baustelle recevait ses
    // messages, pendant que le compteur les comptait tous. Piege APP_TRAPS
    // « react writes: two synchronous writes collapse ».
    const baueMitteilungen = (e, text, topic = "ln") => {
      const { akteur: who } = ref.current;
      const { ziele } = sakraZiele(e);
      const now = new Date().toISOString();
      const add = [];
      ziele.forEach((n) => {
        const m = maByName(ref.current.sd || { mitarbeiter: [] }, n);
        if (!m) return;
        const L = (m && m.sprache) || "de";
        add.push({ id: uid(), maId: m.id, name: n, from: "dispo", von: who, topic,
          text: text || `📄 ${ttFor(L, "LN fehlt")}: ${e.title} · ${e.dd ? dateLabel(e.dd) : ""} — ${ttFor(L, "bitte den Leistungsnachweis in der App hochladen. Danke!")}`,
          ts: now, rd: true, rm: false });
      });
      return add;
    };
    /** Envoi UNITAIRE : une construction, une ecriture. */
    const sendMitteilung = (e, text, topic = "ln") => {
      const { msgs: M, setMsgs: setM } = ref.current;
      if (!setM) return 0;
      const add = baueMitteilungen(e, text, topic);
      if (add.length) setM([...(M || []), ...add]);
      return add.length;
    };

    // ============ Actions ============
    // ============================================================
    //  24.09.2026 (bloc BE, teamleiter-ln-anfordern) — UN REFUS EXIGE SON
    //  MOTIF, SUR TOUS LES GESTES DE CET ECRAN, PAS SUR UN SEUL.
    //
    //  08eca24f a pose la veille ce `catch` autour de `lnAnfordern` : la porte
    //  JETTE son refus (storage.js, `seriellesRepository`), et les boutons de
    //  LnManagementView appellent le hook sans `catch`, donc la promesse
    //  rejetee finissait dans `unhandledrejection` (errorLog.js) — le clic ne
    //  faisait rien, sans un mot (decision du 09.08). Les cinq autres gestes
    //  qui poussent une porte gardee gardaient ce silence : `akzeptieren`,
    //  `ablehnen`, `alsErhalten`, `boxAkzeptieren` (les quatre portes de
    //  decision du LN, que le domaine etroit du 24.09 NE donne pas au
    //  Teamleiter) et `lnAusDatencenter` (dont l appelant ne refermait meme
    //  pas la fenetre du Datencenter sur un rejet). `lnSelbstHochladen` etait
    //  deja dit par la vue (LnManagementView.jsx `onFilePicked`) ; il le dit
    //  maintenant ici, a la source, pour tous ses appelants.
    //
    //  AUCUN DROIT N EST TOUCHE, AUCUNE GARDE AFFAIBLIE : le refus est le
    //  MEME, il est seulement DIT — avec le texte de la porte, et le geste
    //  s arrete avant tout effet d ecran.
    // ============================================================
    const akzeptieren = async (e) => {
      let r;
      try {
        // BUGS-947 S159-1 : le mois du jour jugé voyage jusqu'à la porte,
        // comme il le fait déjà pour `akzeptanzZurueck` et `ablehnen`.
        r = await lnManagementRepository.akzeptieren({ key: e.gedecktVon || e.key, rec: e.rec, akteur: ref.current.akteur, baustelle: e.title, wer: e.sakra || (e.rec && e.rec.wer), hakenVorher: planHakenTage(week, Number(String(e.key).split("|")[1])),
          monat: e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      // n°61 (04.08) : « s il accepte le prüfung le leistang nachweis est
      // zugeordnet au chantier dan tout sont zeitraum » — si le Sakra a saisi
      // un Zeitraum à l'upload, le haken couvre TOUS les jours zählenden du
      // Kasten dans cette période, pas seulement le jour de la clé.
      const zr = (r.rec && r.rec.zeitraum) || (e.rec && e.rec.zeitraum) || null;
      const bi = Number(String(e.key).split("|")[1]);
      const tage = zr ? hakenTageAkzeptanz(week, bi, e.gedecktVon || e.key, zr) : [];   // M10-B2 : + le jour de la clé (symétrique de hakenTageZurueck)
      if (tage.length) setHakenTage(bi, tage, []);
      else setHaken(e, "ln", true);
      sync(r.ln);
      await notifySakra(e); await lnAbrechenbarMelden(e, { weekTag: week.tag, datum: e.dd ? dateLabel(e.dd) : "" });   // L3 v2 (3) : AN → « abrechenbar » au lnb
      verlaufQ.refetch();
      toast && toast(tt("LN akzeptiert — Haken auf der Baustelle gesetzt ✓") + ohneLohn(r));
    };

    // ============================================================
    //  04.09.2026 — LE RETOUR D'UNE ACCEPTATION.
    //  `akzeptieren` pose le haken sur la Baustelle ; la reprise le RETIRE —
    //  sinon le plan continuerait d'affirmer que le Nachweis couvre le jour,
    //  alors que le document est redevenu « à prüfen ». Même geste que
    //  `ablehnen` juste en dessous : `setHaken(e, "ln", false)`.
    //  Le profil et la surcharge de la matrice viennent de l'ÉCRAN (le hook ne
    //  connaît pas `drole`) : la porte les exige, elle ne les devine pas.
    // ============================================================
    const akzeptanzZurueck = async (e, grund, rolle = null, schreibRechte = null) => {
      const ziel = lnEinreicherName(e, sakraId);
      const r = await lnManagementRepository.akzeptanzZuruecknehmen({
        key: e.gedecktVon || e.key, rec: e.rec, grund, akteur: ref.current.akteur, rolle, schreibRechte,
        monat: e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null,
        baustelle: e.title, wer: ziel, maId: sakraId(ziel), sprache: sakraSprache(ziel),
      });
      hakenZurueck(e, e.rec); lnAbrechenbarErledigt([e.key, e.gedecktVon]);   // L3 v2 (3) : plus d'acceptation, plus d'« abrechenbar »
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(tt("Entscheidung zurückgenommen") + ohneLohn(r));
      return r;
    };

    // ============================================================
    //  04.09.2026 — S77 : DÉCOUPLER, quand la Baustelle a disparu.
    //  Comme la reprise ci-dessus, le haken tombe (`setHaken(e,"ln",false)`) —
    //  sinon le plan continuerait d'affirmer qu'un Nachweis couvre un jour qui
    //  n'existe plus. Ce qui change, c'est le TON : personne n'est en faute,
    //  le Sakra est informé, pas sommé.
    // ============================================================
    const entkoppeln = async (e, grund, rolle = null, schreibRechte = null) => {
      const ziel = lnEinreicherName(e, sakraId);
      const r = await lnManagementRepository.entkoppeln({
        key: e.gedecktVon || e.key, rec: e.rec, grund, akteur: ref.current.akteur, rolle, schreibRechte,
        monat: e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null,
        baustelle: e.title, wer: ziel, maId: sakraId(ziel), sprache: sakraSprache(ziel),
      });
      hakenZurueck(e, e.rec);
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(tt("Baustelle entfallen — Nachweis wird neu zugeordnet") + ohneLohn(r));
      return r;
    };

    const ablehnen = async (e, grundId, note) => {
      // Émission centralisée dans le repository (refus + escalade) : un seul
      // endroit émet, sinon un même refus produit deux cloches. La langue et
      // le destinataire sont fournis ici, où on connaît l'équipe.
      const ziel = lnEinreicherName(e, sakraId);
      let r;
      try {
        r = await lnManagementRepository.ablehnen({ key: e.gedecktVon || e.key, rec: e.rec, grundId, note,
          akteur: ref.current.akteur, baustelle: e.title, wer: ziel,
          maId: sakraId(ziel), sprache: sakraSprache(ziel),
          // R3.3 — der Tag reist zur Monatssperre (vorher nie : ein Ablehnen
          // im abgeschlossenen Monat ging durch).
          datum: e.dd instanceof Date ? isoDay(e.dd) : null });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      hakenZurueck(e, e.rec); lnAbrechenbarErledigt([e.key, e.gedecktVon]);   // L3 v2 (3)
      sync(r.ln);
      // L'escalade Teamleiter au 2ᵉ rejet (Wortlaut §14) part aussi du
      // repository — voir ablehnen(). Rien à émettre ici.
      verlaufQ.refetch();
      toast && toast(tt("Abgelehnt — Sakra informiert, bitte korrigieren") + ohneLohn(r));
    };

    // 05.09.2026 — S99 · le mois des DEUX jours voyage avec la réaffectation.
    // Même source de date que les trois autres reprises (`e.dd`) : la porte du
    // dépôt ne devine pas un mois, elle le reçoit.
    const monatVon = (x) => (x && x.dd instanceof Date ? isoDay(x.dd).slice(0, 7) : null);
    const neuZuordnen = async (e, ziel) => {
      const r = await lnManagementRepository.neuZuordnen({ vonKey: e.key, zielKey: ziel.key, rec: e.rec, akteur: ref.current.akteur, vonBaustelle: e.title, zielBaustelle: ziel.title,
        monat: monatVon(e), zielMonat: monatVon(ziel) });
      if (r.unveraendert) return;
      setHaken(e, "ln", false); // l'ancien Tag n'a plus le LN
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(`${tt("LN neu zugeordnet")} → ${ziel.title}${ohneLohn(r)}`);
    };

    // --- P4-Korr : Zuordnung du LN sur un Leistungszeitraum (Baustellenbox) ---
    // Pose (ou retire) le haken LN sur une liste de jours d'un bloc en une passe.
    const bleibtAbgelehnt = (n) => (n ? ` · ${bleibtAbgelehntText(n)}` : "");
    const setHakenTage = (bi, cochen = [], loeschen = []) => {
      const { updateWeek: uw, wi: w } = ref.current;
      if (!uw) return;
      uw(w, (ww) => {
        lnSetzenMitRe(ww, bi, cochen, true, rechnreg);
        lnSetzenMitRe(ww, bi, loeschen, false);
      });
    };
    // Audit 23.07 : toISOString() bascule en UTC — une date locale à minuit
    // (UTC+2) retombait sur la VEILLE : le dernier jour du Leistungszeitraum
    // était exclu. isoDay (lib/dates) formate en LOCAL.
    const isoTag = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);

    // « Vorschlag akzeptieren » : le LN couvre TOUT le Zeitraum proposé → haken
    // LN sur chaque jour zählend de la box (Wortlaut : « le ln se coche sur tout
    // le Zeitraum »).
    const boxAkzeptieren = async (box) => {
      let tage = box.vorschlag?.tage || box.zaehlendTage || [];
      // 24.09.2026 — LE HAKEN APRES LA PORTE, PLUS AVANT. Il etait pose sur le
      // plan AVANT l ecriture : sur un refus de droit, l ecran affirmait que le
      // LN couvrait le Zeitraum alors que rien n avait ete ecrit (un inconnu
      // montre comme un fait). `tage` ne vient pas de la reponse : le deplacer
      // ne change rien au cas passant.
      let r;
      try {
        r = await lnManagementRepository.boxAkzeptieren({
          tag: week.tag, bi: box.bi, von: isoTag(box.von), bis: isoTag(box.bis),
          vonD: box.vonD, bisD: box.bisD, tage, baustelle: box.title, akteur: ref.current.akteur, lnId: box.lnId,
          monat: box.vonD != null ? (isoTag(dayDate(week.monday, box.vonD)) || "").slice(0, 7) : null,
        });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      const ab = notierteTage(r.rec); tage = tage.filter((d) => !ab.includes(d)); if (ab.length) setHakenTage(box.bi, [], ab);   // 24.12.2026 : la porte a relu l'état frais ; un jour refusé ne garde pas de croix, donc pas de facture
      setHakenTage(box.bi, tage, []);
      sync(r.ln);
      verlaufQ.refetch(); await lnAbrechenbarMelden(box, { weekTag: week.tag });   // L3 v2 (3)
      toast && toast(`${tt("LN-Zeitraum akzeptiert")} · ${box.title} (${tage.length} ${tt("Tage")}) ✓${bleibtAbgelehnt(ab.length)}${ohneLohn(r)}`);
    };

    // « Manuell zuordnen » : le LN-Manager ajuste la période (jours vonD→bisD) ;
    // les jours retenus sont cochés, les autres jours zählenden de la box décochés.
    const boxManuellZuordnen = async (box, vonD, bisD) => {
      const zaehl = box.zaehlendTage || [];
      let behalten = zaehl.filter((d) => d >= vonD && d <= bisD);
      const entfernen = zaehl.filter((d) => d < vonD || d > bisD);
      if (!behalten.length) { toast && toast(tt("Bitte einen gültigen Zeitraum wählen"), "warn"); return; }
      // 16.10.2026 · BUGS-947 S159-1 — LE HAKEN APRÈS LA PORTE, PLUS AVANT.
      // Exactement la correction du 24.09 pour `boxAkzeptieren` juste au
      // dessus : la porte peut désormais refuser (mois clos), et poser le
      // haken d'abord aurait affirmé à l'écran que le LN couvre la période
      // alors que rien n'est écrit. `behalten` ne vient pas de la réponse :
      // le déplacer ne change rien au cas passant.
      let r;
      try {
        r = await lnManagementRepository.boxManuellZuordnen({
          tag: week.tag, bi: box.bi, von: isoTag(dayDate(week.monday, vonD)), bis: isoTag(dayDate(week.monday, bisD)),
          vonD, bisD, tage: behalten, baustelle: box.title, akteur: ref.current.akteur, lnId: box.lnId,
          monat: (isoTag(dayDate(week.monday, vonD)) || "").slice(0, 7),
        });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      const ab = notierteTage(r.rec); behalten = behalten.filter((d) => !ab.includes(d)); if (ab.length) setHakenTage(box.bi, [], ab);   // 24.12.2026 : même règle
      setHakenTage(box.bi, behalten, entfernen);
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(`${tt("LN-Zeitraum manuell zugeordnet")} · ${box.title} (${behalten.length} ${tt("Tage")}) ✓${bleibtAbgelehnt(ab.length)}${ohneLohn(r)}`);
    };

    // « Leistungszeitraum einstellen → attribuer à tous les chantiers » (Wortlaut
    // §86 : un LN sur un Zeitraum est attribué à TOUTES les Baustellen dont un
    // jour zählend tombe dans [vonD,bisD]). Coche le haken LN sur les jours
    // couverts de chaque box et persiste les box recs des boxes entièrement
    // couvertes (confirmation). Miroir KV du RPC ln_zeitraum_zuordnen.
    const zeitraumAufAlleAnwenden = async (vonD, bisD, anr = null) => {
      // Wortlaut §86 (Zeitraum → toutes les Baustellen) + §139 (par A-Nummer +
      // Einsatzzeitraum). Sans A-Nummer : toutes les boxes du Zeitraum. Avec
      // A-Nummer : seules les boxes portant cette A-Nummer (∩ Zeitraum).
      const A = anr && String(anr).trim() ? String(anr).trim() : null;
      const covered = A ? boxenNachAnr(boxen, A, vonD, bisD) : boxenImZeitraum(boxen, vonD, bisD);
      if (!covered.length) {
        toast && toast(A ? tt("Keine Baustelle mit dieser A-Nummer im Zeitraum") : tt("Keine Baustelle in diesem Zeitraum"), "warn");
        return 0;
      }
      const { updateWeek: uw, wi: w } = ref.current;
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      const von = iso(dayDate(week.monday, Math.min(vonD, bisD)));
      const bis = iso(dayDate(week.monday, Math.max(vonD, bisD)));
      // Box recs seulement pour les boxes ENTIÈREMENT couvertes (honnête vis-à-vis
      // du statut ; les boxes partielles restent « ohne LN » sur leurs jours restants).
      const boxRecs = covered.filter((box) => box.vollGedeckt).map((box) => ({
        key: box.key,
        rec: { typ: "manuell", bestaetigt: true, von, bis, vonD: box.vonD, bisD: box.bisD,
          tage: box.gedeckteTage, akteur: ref.current.akteur, ts: new Date().toISOString(),
          baustelle: box.title, zeitraumAlle: !A, ...(A ? { anr: A } : {}) },
      }));
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S158-4 — LE PLAN ÉTAIT MARQUÉ AVANT QUE LA
      //  PORTE N'AIT DIT OUI.
      //
      //  Le haken (`ln`/`re` = « X ») partait dans le plan par `updateWeek`
      //  AVANT l'écriture du magasin. Les portes appelées ici refusent (mois
      //  clos, droit d'écriture, et depuis S159-1 les portes de période aussi) :
      //  sur un refus, le plan gardait ses croix et aucun rec n'était écrit.
      //  L'écran affirmait alors une couverture que rien ne justifie — et c'est
      //  ce plan-là que lisent la facturation et le Baustellen-Postfach.
      //
      //  Même ordre que `boxAkzeptieren` depuis le 24.09 : la porte d'abord,
      //  le plan ensuite, et le refus se dit.
      // ------------------------------------------------------------
      let r;
      try {
        r = await lnManagementRepository.zeitraumAlleZuordnen({
          tag: week.tag, von, bis, boxRecs, baustellen: covered.map((b) => b.title),
          anzahlTage: covered.reduce((n, b) => n + b.gedeckteTage.length, 0), akteur: ref.current.akteur,
          anr: A, tageJeBox: covered.map((b) => ({ bi: b.bi, tage: b.gedeckteTage })),
        });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return 0;
      }
      const abVon = (bi) => (r.abgelehnt && r.abgelehnt[bi]) || [], abN = covered.reduce((n, b) => n + abVon(b.bi).length, 0);   // 24.12.2026 : même règle
      if (uw) uw(w, (ww) => {
        covered.forEach((box) => lnSetzenMitRe(ww, box.bi, abVon(box.bi), false));
        covered.map((box) => ({ bi: box.bi, gedeckteTage: box.gedeckteTage.filter((d) => !abVon(box.bi).includes(d)) })).forEach((box) => {
          lnSetzenMitRe(ww, box.bi, box.gedeckteTage, true, rechnreg);
        });
      });
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast((A
        ? `${tt("LN per A-Nummer")} ${A} → ${covered.length} ${tt("Baustellen")} ✓`
        : `${tt("Leistungszeitraum auf")} ${covered.length} ${tt("Baustellen angewendet")} ✓`) + bleibtAbgelehnt(abN) + ohneLohn(r));
      return covered.length;
    };
    // Alias explicite pour le mode « par A-Nummer » (Wortlaut §139).
    const lnAnrAnwenden = async (anr, vonD, bisD) => zeitraumAufAlleAnwenden(vonD, bisD, anr);

    // Réassignation d'une Baustellenbox à une AUTRE box (LN juste mais mal
    // zugeordnet). Décoche l'ancienne, coche la nouvelle, déplace le box rec.
    // 04.09.2026 — RETIRER un Leistungszeitraum confirmé. Le geste exact du
    // retour de `boxAkzeptieren` : les jours que la confirmation avait cochés
    // se décochent, et le box rec garde son histoire. Le motif et le rôle
    // voyagent jusqu'à la porte — l'écran ne juge rien tout seul.
    const boxZuordnungAufheben = async (box, grund, rolle = null, schreibRechte = null) => {
      const rec = box.boxRec || {};
      const tage = (Array.isArray(rec.tage) && rec.tage.length ? rec.tage : box.zaehlendTage) || [];
      const r = await lnManagementRepository.boxZuordnungAufheben({
        tag: week.tag, bi: box.bi, grund, akteur: ref.current.akteur, rolle, schreibRechte,
        monat: box.vonD != null ? (isoTag(dayDate(week.monday, box.vonD)) || "").slice(0, 7) : null,
        baustelle: box.title,
      });
      setHakenTage(box.bi, [], tage);
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(tt("Entscheidung zurückgenommen") + ohneLohn(r));
      return r;
    };

    // 04.09.2026 — le Nachweis jeté REVIENT : la corbeille de
    // `dateiLoeschen` n'est une corbeille que si un bouton la vide à l'envers.
    const dateiWiederherstellen = async (e) => {
      const r = await lnManagementRepository.dateiWiederherstellen({
        key: e.key, rec: e.rec, akteur: ref.current.akteur, baustelle: e.title });
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(tt("Wiederhergestellt"));
      return r;
    };

    // 05.09.2026 — S99 · LE PLAN NE BOUGE PLUS AVANT LA PORTE. L'ordre était
    // inversé : `updateWeek` décochait la semaine d'origine et cochait la
    // cible, PUIS le dépôt écrivait. Le jour où le dépôt refuse (mois clos),
    // le plan aurait déjà menti — haken déplacés, box rec restée en place.
    // On demande d'abord, on décoche ensuite.
    const boxMonat = (b) => (b && b.vonD != null
      ? (isoTag(dayDate(week.monday, b.vonD)) || "").slice(0, 7) : null);
    const boxNeuZuordnen = async (box, zielBox) => {
      if (!zielBox || zielBox.key === box.key) return;
      const r = await lnManagementRepository.boxNeuZuordnen({
        vonBoxKey: box.key, zielBoxKey: zielBox.key, rec: box.boxRec,
        akteur: ref.current.akteur, vonBaustelle: box.title, zielBaustelle: zielBox.title,
        monat: boxMonat(box), zielMonat: boxMonat(zielBox),
      });
      const { updateWeek: uw, wi: w } = ref.current, abZiel = notierteTage(r.rec).filter((d) => zielBox.zaehlendTage.includes(d));   // 24.12.2026 : un jour refusé du Kasten cible reste refusé
      if (uw) uw(w, (ww) => {
        lnSetzenMitRe(ww, box.bi, box.zaehlendTage, false);
        lnSetzenMitRe(ww, zielBox.bi, zielBox.zaehlendTage.filter((d) => !abZiel.includes(d)), true, rechnreg);
      });
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(`${tt("LN neu zugeordnet")} → ${zielBox.title}${ohneLohn(r)}${bleibtAbgelehnt(abZiel.length)}`);
    };

    // Source (c) — le LN-Manager uploade LUI-MÊME le LN d'une Baustellenbox
    // (Wortlaut §92). Le fichier est déposé sur le 1er jour zählend de la box en
    // quelle='ln_manager' → la box passe « eingereicht » puis se zuordnet par Zeitraum.
    /** Wortlaut 24.07 (19-FINAL) : « tous les chantiers ayant le même nom et
     *  la même A-Nummer sur le Einsatzzeitraum programmé, LORS DE L'UPLOAD du
     *  Rechnung ou du LN, reçoivent le même LN ou le RE upload. »
     *  Coche `feld` ('ln' | 're') sur TOUTES les semaines concernées — avant,
     *  seule la semaine affichée était traitée. Retourne le détail appliqué. */
    const gleicheBaustellenZuordnen = ({ titel, anr, von, bis, feld = "ln" }) => {
      const { updateWeek: uw, weeks, lnState: ls, sd: stamm } = ref.current;
      const treffer = boxenGleicherBaustelle(weeks, ls, stamm, { titel, anr, von, bis });
      if (!uw || !treffer.length) return { boxen: treffer, wochen: 0, tage: 0 };
      let tage = 0;
      const proWoche = boxenNachWoche(treffer);
      for (const [wIdx, boxes] of proWoche) {
        uw(wIdx, (ww) => {
          boxes.forEach((box) => {
            const b = ww.blocks[box.bi];
            if (!b) return;
            box.gedeckteTage.forEach((d) => {
              const D = b.days[d]; if (!D) return;
              if (feld === "re" && !clean(D.re) && reOhneLnGrund(D)) return;   // 23.12.2026 : ein Tag ohne LN wartet, sonst lehnt der Server (trg_05, R9) die ganze Woche ab
              D[feld] = "X";
            });
          });
        });
        tage += boxes.reduce((n, b) => n + b.gedeckteTage.length, 0);
      }
      return { boxen: treffer, wochen: proWoche.size, tage };
    };

    // ============================================================
    //  05.09.2026 — S67 « Der LN, der seine Datei mitbringt ».
    //
    //  CE QUI ÉTAIT MESURÉ : après « 🗂 LN selbst hochladen », la Box ne
    //  basculait JAMAIS sur son panneau « 🗓 Vorschlag Leistungszeitraum /
    //  ✓ Vorschlag akzeptieren ». Cause : le dépôt appelait
    //  `gleicheBaustellenZuordnen({ feld: "ln" })`, qui écrit
    //  `days[d].ln = "X"` — or ce haken EST « LN liegt vor » : `boxStatus`
    //  (management.js, `alleGecoched`) rendait aussitôt `akzeptiert`,
    //  `needsLn` tombait à false, et les DEUX panneaux de la carte (gardés
    //  par `box.needsLn`) disparaissaient. Le LN était donc ACCEPTÉ par son
    //  seul dépôt, sans qu'aucun LN-Manager ne l'ait ouvert ni comparé aux
    //  Ist-Zeiten. C'est le contraire de la loi du module (logic.js l.122 :
    //  « 'hochgeladen' → 'eingereicht' (attend la Prüfung) »), du n°61
    //  (« les Vorschlag ne se font que sur les LN déjà upload »), et du
    //  récit S67 (15 h 05 : Ralf compare, PUIS accepte).
    //
    //  LE WORTLAUT 24.07 EST TENU AUTREMENT : « tous les chantiers de même
    //  nom et même A-Nummer sur le Einsatzzeitraum reçoivent CE MÊME LN » —
    //  on écrit le MÊME rec (même `fileId`, même `fname`) sur chaque box
    //  sœur, qui arrive donc en `eingereicht` avec SON Vorschlag à accepter.
    //  Le haken reste ce qu'il a toujours été : la signature de la Prüfung
    //  (`boxAkzeptieren` / `boxManuellZuordnen` / `alsErhalten`).
    //  Le RE (`feld: "re"`) n'est pas touché : une Rechnung attribuée EST
    //  son haken, il n'y a pas de Prüfung entre les deux.
    // ============================================================
    /** Propage le rec LN (le fichier déposé) aux Baustellenboxen de MÊME nom
     *  et MÊME A-Nummer sur le Einsatzzeitraum, toutes semaines confondues,
     *  SANS poser le haken. Rend `{ boxen, wochen }` comme sa sœur. */
    const gleicheBaustellenLnRec = async ({ titel, anr, von, bis, quelleBoxKey, fileId, fname }) => {
      const { weeks, lnState: ls, sd: stamm, akteur: wer } = ref.current;
      const treffer = boxenGleicherBaustelle(weeks, ls, stamm, { titel, anr, von, bis });
      if (!treffer.length) return { boxen: treffer, wochen: 0 };
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      const liste = [];   // S-CHANTIER ln-11 (12.11, M1.ba-13) : les boxes sœurs partent en UN dépôt groupé — 1 lecture et 1 écriture de state:ln, plus 2 et 1 PAR box
      for (const b of treffer) {
        if (b.key === quelleBoxKey) continue;          // la box source est déjà écrite
        const d0 = (b.gedeckteTage || [])[0];
        if (d0 == null) continue;
        const k = lnKey(b.tag, b.bi, d0);
        liste.push({   // REV-LN 1111 · P092-3 tient : une box sœur au LN déjà geprüft n'est pas écrasée (la porte refuse cette clé, la saute, les autres passent)
          key: k, fileId, fname, akteur: wer, baustelle: b.title,
          von: iso(b.von), bis: iso(b.bis), tage: b.gedeckteTage,
        });
      }   // la règle de chaque dépôt reste celle de lnHochladen (managementRepository.js, fin : lnHochladenMehrere)
      let r = null; if (liste.length) try { r = await lnManagementRepository.lnHochladenMehrere(liste); } catch (err) { console.warn("[ln] propagation", err); }
      if (r && r.ln) sync(r.ln);
      return { boxen: treffer, wochen: boxenNachWoche(treffer).size };
    };

    /** (1) RÉCLAMER le LN depuis la BOX — Wortlaut 24.07 (14a). Adressée aux
     *  Sakras, ou à TOUTE l'équipe s'il n'y en a aucun (même règle qu'en base).
     *  Une réclamation déjà ouverte est RELANCÉE, pas dupliquée. */
    // REV-LN 1111 · P032-5 : un double tap n'est pas une relance — tant qu'un envoi pour cette box est en route, et un court instant après son retour, le même geste n'est pas rejoué (anfordernEinmal.js).
    const lnAnfordernEinmal = (box) => einmalJeSchluessel(anfWache.current, box && box.key, () => lnAnfordern(box));
    const lnAnfordern = async (box) => {
      const { weeks: ws, wi: w, sd: stamm, akteur: wer } = ref.current;
      const woche = (ws || [])[w] || week;
      const v = verantwortlicheDerBox(woche, box.bi, stamm);
      if (!v.personen.length) {
        toast && toast(tt("Kein Team auf dieser Baustelle — niemand zum Anfordern."), "warn");
        return null;
      }
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      // 24.09.2026 (bloc BE, teamleiter-ln-anfordern, tours 5 a 6c) — UN REFUS
      // EXIGE SON MOTIF (decision du 09.08). La porte `lnAnfrageRepository`
      // juge le domaine `ln` (anfrageRepository.js:146-150, `torWache("ln")`)
      // et JETTE son refus (storage.js, `seriellesRepository`) ; les deux
      // boutons de LnManagementView appellent `mgmt.lnAnfordern(box)` sans
      // `catch`. Un profil hors de la matrice `ln` (roles.js, `ln.standard`)
      // cliquait donc « 📨 LN anfordern » et rien ne se passait, sans un mot :
      // trois tours de suite, ni toast, ni libelle change, ni trace. Le refus
      // reste le MEME ; il est dit, avec le texte de la porte.
      // Le meme jour, decision de Proprietaire (« droit etroit ») : la porte juge
      // desormais `ln_anforderung` (`ln` plus le Teamleiter, carte `je` de
      // anfrageRepository.js). Le `catch` reste : un profil hors du domaine,
      // ou retire au tableau des Schreibrechte, lit toujours le motif.
      let a;
      try {
        a = await lnAnfrageRepository.anfordern({
          key: box.key, tag: week.tag, bi: box.bi, titel: box.title, anr: box.anr,
          von: iso(box.von), bis: iso(box.bis), wer,
          empfaenger: v.personen, ganzesTeam: v.ganzesTeam, clientRequestId: `anf:${box.key}:${((queryClient.getQueryData(LNANFRAGE_QK) || []).find((x) => x && x.key === box.key && x.status === "offen") || {}).mahnungen ?? "neu"}`,   // MOD-LN 1111 · 24 : la clef du geste vient de l'état VU — un double tap n'est plus une « Erinnerung kritisch »
        });
      } catch (e) {
        toast && toast(String((e && e.message) || e), "err");
        return null;
      }
      anfragenQ.refetch();
      const namen = v.personen.map((x) => x.name).join(", ");
      toast && toast(a.mahnungen
        ? `${tt("Erinnerung gesendet")} → ${namen}`
        : `${tt("LN angefordert")} → ${namen}${v.ganzesTeam ? ` (${tt("ganzes Team")})` : ""}`);
      return a;
    };

    /** (3) RATTACHER un LN déjà présent dans le Datencenter à cette box. */
    const lnAusDatencenter = async (box, dok) => {
      const tage = box.zaehlendTage && box.zaehlendTage.length ? box.zaehlendTage : box.aktiveTage || [];
      const d0 = tage[0];
      if (d0 == null) { toast && toast(tt("Keine Schicht zum Zuordnen"), "warn"); return; }
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      let r;
      try {
        r = await lnManagementRepository.lnHochladen({
          key: `${week.tag}|${box.bi}|${d0}`,
          fileId: dok.dateiId, fname: dok.name, akteur: ref.current.akteur,
          baustelle: box.title, von: iso(box.von), bis: iso(box.bis), tage,
        });
      } catch (err) {
        // Le depot est refuse : rien n est ecrit, et l appelant (la fenetre du
        // Datencenter, LnManagementView.jsx) se referme au lieu de rester
        // ouverte sur un rejet que personne ne voyait.
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      sync(r.ln);
      // LA CLOTURE SUIT LE DEPOT, ET NE LE NIE PAS. Si elle etait refusee, le
      // LN serait tout de meme ECRIT : on dit le motif, et la suite s execute
      // — la reclamation reste simplement ouverte.
      try { await lnAnfrageRepository.erledigen({ key: box.key, grund: "aus_datencenter" }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); }
      anfragenQ.refetch();
      verlaufQ.refetch();
      toast && toast(`${tt("LN aus dem Datencenter zugeordnet")} · ${dok.name} ✓${ohneLohn(r)}`);
      return r;
    };

    const lnSelbstHochladen = async (box, file) => {
      const tage = box.zaehlendTage && box.zaehlendTage.length ? box.zaehlendTage : box.aktiveTage || [];
      const d0 = tage[0];
      if (d0 == null) { toast && toast(tt("Keine Schicht zum Zuordnen"), "warn"); return; }
      const key = `${week.tag}|${box.bi}|${d0}`; const vorab = vorabUrteil("dateien", "lnHochladen"); if (vorab) { toast && toast(vorab, "err"); return null; }   /* REV-LN 1111 · P072-1 : le refus AVANT tout binaire écrit (plus de fichier orphelin) */ const altRec = ((await sGet("state:ln", {})) || {})[key] || null, ersetzt = !!altRec && LN_AKZEPTIERT_ST.includes(altRec.st); if (ersetzt && !await frage({ titel: tt("Geprüften Leistungsnachweis ersetzen?"), text: box.title, details: tt("Der bisherige Nachweis kommt in den Papierkorb, seine Prüfung bleibt im Verlauf. Der neue muss wieder geprüft werden."), gefahr: true, okLabel: tt("Ja, ersetzen") })) return null;   /* REV-LN 1111 · P092-3 */ const lnPf = await lnPapierDatei(file); if (!lnPf) await nurPdfPruefen(file); /* 23.10.2026 · Wortlaut « oui tout ce qui est LN uniquement en pdf » : le depot du LN-Manager lui-meme (source c, §92) passe par la MEME autorite que celui du Sakra, et le verdict se prend sur les octets */
      const pf = lnPf || await prepFile(file, 1600);   // HOTFIX LN-PAPIER 12.11 (AN) : la photo WhatsApp arrive ici déjà en PDF (lib/lnPapier.js)
      const fileId = await saveFile(uid(), pf, { einmal: true, nurIn: "state:ln" });   // perf-0311 : même contenu, même clé
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      let r;
      try {
        r = await lnManagementRepository.lnHochladen({
          key, fileId, fname: pf.name, akteur: ref.current.akteur, baustelle: box.title,
          von: iso(box.von), bis: iso(box.bis), tage, ersetzenBestaetigt: ersetzt,
        });
      } catch (err) {
        // Dit ICI, a la source, pour TOUS les appelants du hook — la vue
        // (`onFilePicked`) le disait deja pour le sien.
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      sync(r.ln); if (lnPapierErhaltenDarf()) { try { const rE = await lnManagementRepository.alsErhalten({ key, rec: r.rec, akteur: ref.current.akteur, baustelle: box.title, wer: ref.current.akteur }); setHakenTage(box.bi, tage, []); sync(rE.ln); } catch (err) { toast && toast(String((err && err.message) || err), "err"); } }   // HOTFIX LN-PAPIER 12.11 (AN) : le papier reçu est « erhalten » (haken LN liegt vor) ; la Prüfung reste à part (S67)
      verlaufQ.refetch();
      // Wortlaut 24.07 : à l'UPLOAD, tous les chantiers de MÊME NOM et MÊME
      // A-NUMMER sur le Einsatzzeitraum reçoivent CE MÊME LN — toutes semaines
      // confondues. `anr` vient du 1er jour couvert de la box.
      // 05.09.2026 (S67) : ils reçoivent le MÊME REC (même fichier), PAS le
      // haken « LN liegt vor » — le dépôt n'est pas la Prüfung (voir le bloc
      // de `gleicheBaustellenLnRec`).
      // (2) La réclamation se referme d'elle-même dès que le LN arrive.
      // Refusee, elle ne fait pas tomber la propagation qui suit : le LN est
      // ecrit, et les Baustellen de meme nom et meme A-Nummer le recoivent
      // quand meme (Wortlaut 24.07). Seul le motif est dit.
      try { await lnAnfrageRepository.erledigen({ key: box.key, grund: "hochgeladen" }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); }
      anfragenQ.refetch();
      const anrDerBox = ((box.tage || []).find((t) => t.anr) || {}).anr || "";
      const gruppe = anrDerBox
        ? await gleicheBaustellenLnRec({ titel: box.title, anr: anrDerBox,
          von: box.von, bis: box.bis, quelleBoxKey: box.key, fileId, fname: pf.name })
        : { boxen: [], wochen: 0 };
      toast && toast((gruppe.boxen.length > 1
        ? `${tt("LN hochgeladen")} · ${box.title} → ${gruppe.boxen.length} ${tt("Baustellen")} (${anrDerBox}) ✓`
        : `${tt("LN hochgeladen")} · ${box.title} — ${tt("jetzt Zeitraum zuordnen")}`) + (ersetzt ? ` · ${tt("der bisherige geprüfte LN liegt im Papierkorb")}` : "") + ohneLohn(r));   // REV-LN 1111 · P092-3 : le remplacement se dit
      return gruppe;
    };

    const alsErhalten = async (e) => {
      let r;
      try {
        r = await lnManagementRepository.alsErhalten({ key: e.gedecktVon || e.key, rec: e.rec, akteur: ref.current.akteur, baustelle: e.title, wer: e.sakra,
          monat: e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null });
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return null;
      }
      { const zr = (r.rec && r.rec.zeitraum) || (e.rec && e.rec.zeitraum) || null, bi = Number(String(e.key).split("|")[1]), tage = zr ? hakenTageAkzeptanz(week, bi, e.gedecktVon || e.key, zr) : []; if (tage.length) setHakenTage(bi, tage, []); else setHaken(e, "ln", true); }   // M10-B2 (04.12) : « erhalten » vaut acceptation (rec « whatsapp », Zeitraum gardé) → mêmes jours que akzeptieren (n°61)
      sync(r.ln);
      await notifySakra(e); await lnAbrechenbarMelden(e, { weekTag: week.tag, datum: e.dd ? dateLabel(e.dd) : "" });   // L3 v2 (3)
      verlaufQ.refetch();
      toast && toast(tt("LN als erhalten markiert — Haken gesetzt ✓") + ohneLohn(r));
    };

    // R3.3 (Koordinator-Entscheid c) — « RE setzen ✓ » schrieb direkt in den
    // Plan, ohne Recht und ohne Monatssperre : auch der Teamleiter ohne
    // `schreiben.ln` setzte RE, und ein abgeschlossener Monat bekam eine
    // Rechnungsmarke. Beides gilt jetzt, wie für jede andere LN-Entscheidung.
    const reSetzen = async (e, on = true, rolle = null, schreibRechte = null) => {
      if (!darfSchreiben("ln", rolle, schreibRechte)) {
        toast && toast(tt("Keine Berechtigung"), "err");
        return null;
      }
      const zu = await lnMonatVerriegeltFuer(e.dd instanceof Date ? isoDay(e.dd).slice(0, 7) : null, e.key) || (on ? tt(reOhneLnText(e) || "") : "");
      if (zu) { toast && toast(zu, "err"); return null; }
      setHaken(e, "re", on); if (on) lnAbrechenbarErledigt([e.key, e.gedecktVon]);   // L3 v2 (3) : la RE posée éteint « abrechenbar »
      await logEreignis({ aktion: "re_gesetzt", akteur: ref.current.akteur, ref: e.key, details: { baustelle: e.title, on } });
      verlaufQ.refetch();
      toast && toast(on ? tt("RE gesetzt ✓") : tt("RE entfernt"));
    };

    const sakraAnschreiben = async (e, text, rolle = null, schreibRechte = null) => {
      // 17.10.2026 (BUGS-947, train 4, W1) — LE DROIT VIENT DE L'ECRAN, LA
      // PORTE L'EXIGE, ELLE NE LE DEVINE PAS (meme regle que akzeptanzZurueck
      // ci-dessus) : ecrire aux Sakras est une ecriture du domaine ln, et
      // elle se refuse a qui la matrice ne la donne pas.
      if (!darfSchreiben("ln", rolle, schreibRechte))
        throw new Error(tt("Diese Rolle darf hier nichts senden"));
      const { ziele, sakras, anTeam } = sakraZiele(e);
      const n = sendMitteilung(e, text);
      if (!n) { toast && toast(tt("Kein Mitarbeiter gefunden"), "warn"); return 0; }
      await logEreignis({ aktion: "sakra_angeschrieben", akteur: ref.current.akteur, ref: e.key,
        details: { baustelle: e.title, sakra: sakras.join(", ") || null, anTeam, empfaenger: ziele } });
      verlaufQ.refetch();
      toast && toast(`${tt("Nachricht gesendet an")} ${anTeam ? `${tt("ganze Team (kein Sakra)")}: ${ziele.join(", ")}` : `Sakra: ${ziele.join(", ")}`}`);
      return n;
    };

    // n°198 : la relance GROUPEE ne laissait qu un `{anzahl}` — ni chantier,
    // ni destinataire — la ou la relance unitaire trace
    // `{baustelle, sakra, anTeam, empfaenger}`. Et ce compte n etait meme pas
    // affiche : la vue ne rend `anzahl` que pour `ln_abgelehnt`. Un auditeur
    // lisait donc « Sakra angeschrieben » tout court, impossible a rapprocher
    // de quoi que ce soit. On enregistre ce que le geste a REELLEMENT couvert.
    const anmahnen = async () => {
      const offen = arbeitsliste(liste).filter((e) => e.needsLn && e.lnStand !== "kommt" && e.lnStand !== "pruefen");   // S5 23.12 : seulement ce qui manque vraiment — ni une Schicht à venir, ni un Nachweis déjà reçu (lnZahlen1223.js)
      const { msgs: M, setMsgs: setM } = ref.current;
      const alle = [], orte = [], empf = [];
      for (const e of offen) {
        const add = setM ? baueMitteilungen(e) : [];
        if (!add.length) continue;              // aucun destinataire : rien a tracer
        alle.push(...add);
        if (e.title && !orte.includes(e.title)) orte.push(e.title);
        // n°199 : les destinataires viennent des messages REELLEMENT construits,
        // pas de `ziele` — un nom absent des Stammdaten ne produit aucun message
        // et n a donc rien a faire dans la trace.
        for (const m of add) if (m.name && !empf.includes(m.name)) empf.push(m.name);
      }
      const total = alle.length; if (!(await anmahnenFreigegeben({ total, orte }))) return 0;   // E2 22.11 · ln:anmahnen_bestaetigen_1122 : sous AN, « Fehlende LN anmahnen? » comme la vue classique, AVANT toute écriture ; AUS = rend vrai sans rien demander
      if (total) {
        setM([...(M || []), ...alle]);          // UNE seule ecriture, apres la boucle
        await logEreignis({ aktion: "sakra_angeschrieben", akteur: ref.current.akteur, ref: "sammel",
          details: { anzahl: total, sammel: true, baustellen: orte, empfaenger: empf } });
        verlaufQ.refetch();
      }
      toast && toast(total ? `${total} ${tt("Erinnerung(en) gesendet")}` : tt("Nichts anzumahnen"), total ? undefined : "warn");
      return total;
    };

    // 04.09.2026 — le motif voyage jusqu'à la porte (l'écran l'exige par la
    // `frage()` de la maison) ; le fichier va à la corbeille, pas au néant.
    const dateiLoeschen = async (e, grund = "") => {
      const r = await lnManagementRepository.dateiLoeschen({ key: e.gedecktVon || e.key, rec: e.rec,
        akteur: ref.current.akteur, baustelle: e.title, grund });
      sync(r.ln);
      verlaufQ.refetch();
      toast && toast(tt("Datei gelöscht — Nachweis bleibt erhalten"));
      return r;
    };

    const tankbelegDateiLoeschen = async (b) => {
      // 17.09.2026 (Gate Sweep ⑤) — detacher la piece d'un Tankbeleg (qui
      // porte de l'argent) se motive. La boite de la maison capture le texte
      // et rend `{ ok, text }`.
      const antwort = await frage({
        titel: tt("Tankbeleg-Datei wirklich entfernen?"),
        text: b && b.dateiName ? String(b.dateiName) : "",
        gefahr: true,
        details: tt("Die Datei wandert in den Papierkorb des Belegs — der Beleg selbst bleibt."),
        okLabel: tt("Ja, Datei entfernen"),
        eingabe: { label: tt("Grund"), pflicht: true },
      });
      if (!antwort || !antwort.ok) return;
      // R3.3 — der Refus der Porte wird gesagt (vorher: ungefangen, stummer Klick).
      try { await lnManagementRepository.tankbelegDateiLoeschen({ belegId: b.belegId, dateiId: b.dateiId,
        akteur: ref.current.akteur, grund: String(antwort.text || "").trim() }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; }
      fuelreqQ.refetch();
      verlaufQ.refetch();
      toast && toast(tt("Tankbeleg-Datei gelöscht"));
    }; const tankbelegDateiWiederherstellen = async (b) => { try { await lnManagementRepository.tankbelegDateiWiederherstellen({ belegId: b.id || b.belegId, akteur: ref.current.akteur }); } catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; } fuelreqQ.refetch(); verlaufQ.refetch(); toast && toast(tt("Tankbeleg-Datei wiederhergestellt")); return true; };   // AB-122 (M1.ba-03)

    // --- Tankbeleg → Baustellenkasten (+ note) : Wortlaut §94 ---
    const tankbelegZuordnen = async (b, baustelleKey, baustelle, note) => {
      if (!baustelleKey) { toast && toast(tt("Bitte einen Baustellenkasten wählen"), "warn"); return; }
      // R3.3 — der Refus der Porte wird gesagt (vorher: ungefangen, stummer Klick).
      try { await lnManagementRepository.tankbelegZuordnen({ belegId: b.belegId, baustelleKey, baustelle, note, akteur: ref.current.akteur }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; }
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(`${tt("Tankbeleg zugeordnet")} → ${baustelle}`);
    };
    // ============================================================
    //  04.09.2026 — RÈGLE (1) : LA GARDE EST DANS LA PORTE, PAS DANS L'ÉCRAN.
    //
    //  Audit bestaetigung-kacheln § E, point 1 : la MÊME porte est exposée par
    //  TROIS écrans (`LnManagementView:1234/1273`, `LeitstandZuordnung:151`,
    //  `BaustellenPostfach:673`) — A1-32, A1-33, A2-13. Poser la question dans
    //  chaque composant, c'est trois occasions d'en oublier un ; la poser ici,
    //  c'est les couvrir tous, aujourd'hui et au prochain écran.
    //
    //  Pas de mot d'irréversibilité : le Tankbeleg lui-même n'est pas détruit,
    //  seule sa Zuordnung est défaite, et il se réattribue. Sans `eingabe`,
    //  `frage()` rend un BOOLÉEN — d'où `if (!ja) return;`.
    // ============================================================
    const tankbelegAufheben = async (b) => {
      const ja = await frage({
        titel: tt("Zuordnung des Tankbelegs aufheben?"),
        text: [b.baustelle || "—", b.betrag == null ? "" : euro(b.betrag)]
          .filter(Boolean).join(" · "),
        details: tt("Der Tankbeleg zählt danach nicht mehr zu dieser Baustelle. Die Kosten verschwinden aus ihrer Auswertung. Der Beleg selbst bleibt erhalten und kann neu zugeordnet werden."),
        gefahr: true,
        okLabel: tt("Zuordnung aufheben"),
        // 23.09.2026 (Gate Sweep ⑤) — la porte exige le MOTIF depuis le 17.09 :
        // ce qui détache de l'argent d'un chantier dit pourquoi. Avec
        // `eingabe`, la boîte répond `{ ok, text }` (un objet : on lit `ok`).
        eingabe: { label: tt("Grund"), pflicht: true },
      });
      if (!ja || !ja.ok) return;
      // R3.3 — der Refus der Porte wird gesagt (vorher: ungefangen, stummer Klick).
      try { await lnManagementRepository.tankbelegAufheben({ belegId: b.belegId, akteur: ref.current.akteur, baustelle: b.baustelle, grund: String(ja.text || "").trim() }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; }
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(tt("Tankbeleg-Zuordnung aufgehoben"));
    };
    // ============================================================
    //  24.09.2026 — ORDRE DE PROPRIETAIRE (100 % Seitenabdeckung) : LA PORTE
    //  MORTE DU VORSCHLAG AUTOMATIQUE.
    //
    //  `tankbelegZuordnungFreigeben`/`tankbelegZuordnungVerwerfen` existent
    //  depuis le 17.09 (managementRepository.js) — la garde `torWache("ln",
    //  …)` les couvre déjà — mais AUCUN écran ne les appelait : la fiche
    //  d'Abbildung (`lnb-tankbeleg`) les nomme comme l'étape ④ du même geste
    //  que `tankbelegZuordnen`, et elles manquaient ici. Wortlaut 25.07 (34) :
    //  « tout ce qui se fait automatiquement doit toujours être freigegeben
    //  par l'homme » — une proposition écartée ne se garde pas, elle
    //  repolluerait la file (managementRepository.js, commentaire de la
    //  porte), d'où le motif obligatoire sur `verwerfen` seulement.
    // ============================================================
    const tankbelegZuordnungFreigeben = async (b) => {
      // R3.3 — der Refus der Porte wird gesagt (vorher: ungefangen, stummer Klick).
      try { await lnManagementRepository.tankbelegZuordnungFreigeben({ belegId: b.belegId, akteur: ref.current.akteur }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; }
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(`✓ ${tt("Zuordnung freigegeben")} → ${b.baustelle}`);
    };
    const tankbelegZuordnungVerwerfen = async (b) => {
      const ja = await frage({
        titel: tt("Vorgeschlagene Zuordnung verwerfen?"),
        text: b && b.baustelle ? String(b.baustelle) : "",
        details: tt("Der Tankbeleg wird wieder ohne Kasten geführt — der Beleg selbst bleibt erhalten."),
        gefahr: true,
        okLabel: tt("Vorschlag verwerfen"),
        eingabe: { label: tt("Grund"), pflicht: true },
      });
      if (!ja || !ja.ok) return;
      // R3.3 — der Refus der Porte wird gesagt (vorher: ungefangen, stummer Klick).
      try { await lnManagementRepository.tankbelegZuordnungVerwerfen({ belegId: b.belegId, akteur: ref.current.akteur, grund: String(ja.text || "").trim() }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return null; }
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(tt("Vorschlag verworfen"));
    };
    // --- Tankbeleg par LEISTUNGSZEITRAUM (Wortlaut §131) : le Tankbeleg couvre
    // TOUS les Baustellenkästen dont un jour tombe dans [vonD,bisD]. ---
    const tankbelegZeitraumZuordnen = async (b, vonD, bisD, note) => {
      if (vonD == null || bisD == null) { toast && toast(tt("Bitte einen Zeitraum wählen"), "warn"); return 0; }
      const ziele = kaestenImZeitraum(week, vonD, bisD);
      if (!ziele.length) { toast && toast(tt("Keine Baustelle in diesem Zeitraum"), "warn"); return 0; }
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      try { await lnManagementRepository.tankbelegMehrfachZuordnen({
        belegId: b.belegId, ziele: ziele.map((k) => ({ baustelleKey: k.key, baustelle: k.title })),
        note, modus: "zeitraum",
        zrVon: iso(dayDate(week.monday, Math.min(vonD, bisD))), zrBis: iso(dayDate(week.monday, Math.max(vonD, bisD))),
        akteur: ref.current.akteur,
      }); } catch (err) { toast && toast(String((err && err.message) || err), "err"); return 0; }   // MOD-LN 1111 · 12 : mois clos ou droit absent — la porte jette, le refus se dit (avant : clic muet)
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(`${tt("Tankbeleg per Zeitraum →")} ${ziele.length} ${tt("Baustellen")} ✓`);
      return ziele.length;
    };
    // --- Tankbeleg par A-NUMMER (Wortlaut §139), éventuellement ∩ Einsatzzeitraum. ---
    const tankbelegAnrZuordnen = async (b, anr, vonD = null, bisD = null, note) => {
      if (!anr || !String(anr).trim()) { toast && toast(tt("Bitte eine A-Nummer wählen"), "warn"); return 0; }
      const ziele = kaestenNachAnr(week, anr, vonD, bisD);
      if (!ziele.length) { toast && toast(tt("Keine Baustelle mit dieser A-Nummer"), "warn"); return 0; }
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      const hatZr = vonD != null && bisD != null;
      try { await lnManagementRepository.tankbelegMehrfachZuordnen({
        belegId: b.belegId, ziele: ziele.map((k) => ({ baustelleKey: k.key, baustelle: k.title })),
        note, modus: "anr", anr: String(anr).trim(),
        zrVon: hatZr ? iso(dayDate(week.monday, Math.min(vonD, bisD))) : null,
        zrBis: hatZr ? iso(dayDate(week.monday, Math.max(vonD, bisD))) : null,
        akteur: ref.current.akteur,
      }); } catch (err) { toast && toast(String((err && err.message) || err), "err"); return 0; }   // MOD-LN 1111 · 12 : mois clos ou droit absent — la porte jette, le refus se dit (avant : clic muet)
      tbZuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(`${tt("Tankbeleg · A-Nr.")} ${String(anr).trim()} → ${ziele.length} ${tt("Baustellen")} ✓`);
      return ziele.length;
    };

    /** Wortlaut 24.07 : une RECHNUNG attribuee vaut, elle aussi, pour tous les
     *  chantiers de MEME NOM et MEME A-NUMMER sur le Einsatzzeitraum — toutes
     *  semaines confondues. `e` porte l'entree (Kasten/Baustelle) traitee.
     *
     *  LA PROPAGATION ETAIT INERTE POUR TOUTE RECHNUNG (constat de K6B, relu
     *  champ par champ sur rechnung.js#baustellenDerWoche, 13.10.2026). `e`
     *  est un eintrag de rechnungAbgleich : { bi, key, title, anrs, kunden,
     *  tage, rechnr, reGesetzt, … } — `e.anr` N'EXISTE PAS (le champ est
     *  `anrs`, AU PLURIEL, un tableau) ; `e.tage` est une liste d'INDICES de
     *  jours (des nombres 0..6), jamais d'objets, donc `t.anr` y valait
     *  toujours `undefined`. `clean(undefined)` rend "", le `if (!anr)`
     *  sortait donc à chaque appel : aucune Rechnung n'a jamais propagé à un
     *  chantier frère. `anrs[0]` est la lecture directe de ce que le repli
     *  cassé cherchait en vain dans `tage`. */
    // R34 · R1 — la semaine ÉCRITE redevient celle de l'écran (même règle que
    // la file de sauvegarde d'App.jsx : `r.woche` est la base du geste suivant).
    const wocheUebernehmen = (e, woche) => {
      const { updateWeek: uw } = ref.current;
      if (!uw || !woche) return;
      uw(tagDerBox(e), (ww) => { Object.keys(ww).forEach((k) => { delete ww[k]; }); Object.assign(ww, JSON.parse(JSON.stringify(woche))); });
    };
    const reAufGleicheBaustellen = (e) => {
      const anr = clean(e && (e.anrs || [])[0]);
      if (!anr || !e || !e.title) return { boxen: [], wochen: 0 };
      // R3.3 — nie ohne Grenze : die Woche der Zeile (rechnung.js, zeileZeitraum).
      const zr = (e.von && e.bis) ? { von: e.von, bis: e.bis } : zeileZeitraum(week, e);
      if (!zr) return { boxen: [], wochen: 0 };
      return gleicheBaustellenZuordnen({ titel: e.title, anr,
        von: zr.von, bis: zr.bis, feld: "re" });
    };

    // ============ Rapprochement Rechnung ============
    // Confirmer le Vorschlag 1:1 : pose rechnr + RE sur la Baustelle, note l'audit.
    const rechnungBestaetigen = async (e) => {
      const nr = e.vorschlag && e.vorschlag.nr;
      if (!nr) return;
      // BUGS-947 S158-4 (voir le bloc de `zeitraumAufAlleAnwenden`) : la porte
      // d'abord, le plan ensuite. 28.10.2026 · Inhaber-Entscheid : la porte ne
      // refuse plus un mois de paie clos — elle accepte et le note au Verlauf
      // (« nach Abschluss zugeordnet ») ; elle peut encore refuser (droits).
      // R34 · R1 — la Zuordnung ET le plan, attendus (rechnungInsPlan.js).
      let reOffen;
      try {
        const r = await rechnungZuordnenMitPlan({ e, nr, betrag: e.vorschlag.betrag, akteur: ref.current.akteur, manuell: false });
        wocheUebernehmen(e, r.woche); reOffen = reOffenText(r.ohneLn);
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        zuordnungQ.refetch();
        return;
      }
      zuordnungQ.refetch();
      verlaufQ.refetch();
      const g = reAufGleicheBaustellen(e);
      toast && toast(g.boxen.length > 1
        ? `${tt("Rechnung bestätigt")} ${nr} → ${g.boxen.length} ${tt("Baustellen")} ✓${reOffen ? " · " + reOffen : ""}`
        : `${tt("Rechnung bestätigt")} ${nr} — ${reOffen || tt("RE auf der Baustelle gesetzt ✓")}`);
    };
    // Audit 10.11.2026 (baustelle-ln M5) — « Zugeordnet · RE fehlt — Hier nachsetzen » n'avait AUCUN geste : il fallait
    // défaire la Zuordnung et la refaire. Ici la même écriture que « Bestätigen & RE setzen » (la porte de la Zuordnung,
    // puis le plan, attendus tous les deux) avec la Nr. déjà posée ; la Zuordnung existante garde son montant et son mode.
    const rechnungReNachsetzen = async (e) => {
      const nr = clean(e && e.rechnr);
      if (!nr) return;
      const z = (e && e.zrec) || null;
      let reOffen;
      try {
        const r = await rechnungZuordnenMitPlan({ e, nr, betrag: z && z.betrag != null ? z.betrag : null,
          akteur: ref.current.akteur, manuell: z ? !!z.manuell : true });
        wocheUebernehmen(e, r.woche); reOffen = reOffenText(r.ohneLn);
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        zuordnungQ.refetch();
        return;
      }
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(reOffen ? `${tt("Rechnung")} ${nr} · ${reOffen}` : `${tt("RE gesetzt ✓")} — ${tt("Rechnung")} ${nr}`, reOffen ? "warn" : "ok");
    };
    // Refuser un Vorschlag auto (Wortlaut : « le ln manager doit pouvoir
    // refuser »). N'attribue rien (pas de rechnr / RE) : marque abgelehnt + audit.
    // 23.09.2026 (Gate Sweep ⑤) — UN REFUS EXIGE SON MOTIF (décision du 09.08),
    // et la porte le réclame depuis le 17.09 : ce refus partait d'un clic nu.
    // La proposition refusée reste visible ; celui qui la reprendra lit POURQUOI.
    const rechnungVorschlagAblehnen = async (e) => {
      const vorab = vorabUrteil("ln", "ablehnen"); if (vorab) { toast && toast(vorab, "err"); return; } const fo = folgeFuer("re_nein", { e }, "Ablehnen"); const a = await frage({ folgen: fo,   // REV-LN 1111 · P072-D2 (TRANCHÉ) : sans droit, le refus vient au clic — pas après la saisie du Grund
        titel: tt("Vorschlag ablehnen?"),
        text: [e.title || "—", e.vorschlag && e.vorschlag.nr ? tt("Rechnung") + " " + e.vorschlag.nr : ""]
          .filter(Boolean).join(" · "),
        okLabel: tt("Vorschlag ablehnen"),
        eingabe: { label: tt("Grund (Pflicht)"), pflicht: true },
      });
      if (!a || !a.ok) return;
      // R3.3 — der Refus der Porte (Recht ; die Monatssperre gilt seit dem
      // 28.10.2026 nicht mehr, Inhaber-Entscheid) wird gesagt.
      try {
        await rechnungRepository.ablehnen({ key: e.key,
          nr: e.vorschlag && e.vorschlag.nr, betrag: e.vorschlag && e.vorschlag.betrag,
          akteur: ref.current.akteur, baustelle: e.title, grund: String(a.text || "").trim(), tage: e.tage });
      } catch (err) { toast && toast(String((err && err.message) || err), "err"); return; }
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(tt("Vorschlag abgelehnt — nichts zugeordnet")); folgeTun(fo);
    };
    // Re-proposer un Vorschlag refusé (retire la trace → redevient Vorschlag auto).
    const rechnungVorschlagWiederherstellen = async (e) => {
      try { await rechnungRepository.vorschlagWiederherstellen({ key: e.key, akteur: ref.current.akteur, baustelle: e.title, tage: e.tage }); }
      catch (err) { toast && toast(String((err && err.message) || err), "err"); return; }
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(tt("Vorschlag wiederhergestellt"));
    };
    // Corriger / attribuer manuellement une facture choisie (file manuelle, multi-chantiers…).
    const rechnungManuellZuordnen = async (e, nr, betrag = null) => {
      if (!nr) { toast && toast(tt("Bitte eine Rechnung wählen"), "warn"); return; }
      // BUGS-947 S158-4 : la porte d'abord, le plan ensuite.
      // R34 · R1 — un clic : la Zuordnung ET le plan, attendus tous les deux.
      let reOffen;
      try {
        const r = await rechnungZuordnenMitPlan({ e, nr, betrag, akteur: ref.current.akteur, manuell: true });
        wocheUebernehmen(e, r.woche); reOffen = reOffenText(r.ohneLn);
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        zuordnungQ.refetch();
        return;
      }
      zuordnungQ.refetch();
      verlaufQ.refetch();
      const gm = reAufGleicheBaustellen(e);
      toast && toast(gm.boxen.length > 1
        ? `${tt("Rechnung manuell zugeordnet")} ${nr} → ${gm.boxen.length} ${tt("Baustellen")} ✓${reOffen ? " · " + reOffen : ""}`
        : `${tt("Rechnung manuell zugeordnet")} ${nr} ✓${reOffen ? " · " + reOffen : ""}`);
    };
    // Retirer une Zuordnung (rechnr + RE) — corrige un rapprochement erroné.
    // 04.09.2026 — MÊME RAISON, MÊME PLACE (§ E point 1 : A1-31 + A2-12).
    // `RechnungAbgleich:361/392` et `BaustellenPostfach:663` partagent cette
    // porte ; la question vit donc dans la porte. La Zuordnung d'une facture
    // à une Baustelle est nommée par la doctrine — et le geste efface aussi
    // les coches RE des jours (`setRechnung(e,"",false)`, juste en dessous).
    const rechnungAufheben = async (e) => {
      const vorab = vorabUrteil("dateien", "aufheben"); if (vorab) { toast && toast(vorab, "err"); return; } const fo = folgeFuer("re_auf", { e }, "Aufheben"); const ja = await frage({ folgen: fo,   // REV-LN 1111 · P072-D2 (TRANCHÉ) : même porte que rechnungRepository.aufheben (domaine « dateien »)
        titel: tt("Rechnungs-Zuordnung aufheben?"),
        text: [e.title || "—", e.rechnr ? tt("Rechnung") + " " + e.rechnr : ""]
          .filter(Boolean).join(" · "),
        details: tt("Die Rechnungsnummer und die RE-Häkchen dieser Baustelle werden entfernt. Der Erlös zählt danach nicht mehr zu dieser Baustelle. Die Rechnung selbst bleibt im Ausgang und kann neu zugeordnet werden."),
        gefahr: true,
        okLabel: tt("Zuordnung aufheben"),
        // 23.09.2026 (Gate Sweep ⑤) — le MOTIF, que la porte exige depuis le 17.09.
        eingabe: { label: tt("Grund"), pflicht: true },
      });
      if (!ja || !ja.ok) return;
      // BUGS-947 S158-4 : effacer les coches RE avant que la porte n'accepte
      // laissait, sur un refus, un chantier sans facture au plan et une
      // Zuordnung intacte au magasin.
      let bezahltWeg = null; try {   // M3 AUDIT C23 (clé ln:audit_fix_1208) : AN, la porte rend le Zahlungseingang retiré avec la Zuordnung — l'écran le dit
        const aufg = await rechnungRepository.aufheben({ key: e.key, akteur: ref.current.akteur, baustelle: e.title, grund: String(ja.text || "").trim(), nr: e.rechnr, tage: e.tage }); bezahltWeg = (aufg && aufg.bezahltEntfernt) || null;
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return;
      }
      try { wocheUebernehmen(e, await rechnungImPlanSetzen(e, "", false)); } catch (err) { zuordnungQ.refetch(); verlaufQ.refetch(); toast && toast(`${tt("Zuordnung aufgehoben, aber der Plan wurde nicht gespeichert:")} ${String((err && err.message) || err)}`, "err"); return; }   // M3 AUDIT C11 (08.12) : le plan s'écrit ATTENDU par la porte de l'attribution (rechnungImPlanSetzen) — `setRechnung` partait sans attente ni contrôle, et un plan refusé gardait les coches RE pendant que l'écran disait « aufgehoben »
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && toast(bezahltWeg ? `${tt("Rechnungs-Zuordnung aufgehoben")} · ${tt("Zahlungseingang entfernt")}: ${bezahltWeg}` : tt("Rechnungs-Zuordnung aufgehoben")); folgeTun(fo);
    };
    // Rechnung sur un LEISTUNGSZEITRAUM (Wortlaut §88) : la Nr (reprise de
    // l'Ausgangstabelle) est posée sur TOUTES les Baustellen dont un jour tombe
    // dans [vonD,bisD]. Pose rechnr + RE sur chaque Baustelle (updateWeek).
    const rechnungZeitraumZuordnen = async (nr, betrag, vonD, bisD) => {
      if (!nr) { toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn"); return 0; }
      let ziele = baustellenImZeitraum(week, vonD, bisD); let ohneLn = new Set();   // M3 AUDIT C10 (clé ln:audit_fix_1208) : AN, la porte rend les Kästen sans LN accepté — ni Nr ni RE pour eux
      if (!ziele.length) { toast && toast(tt("Keine Baustelle in diesem Zeitraum"), "warn"); return 0; }
      const { updateWeek: uw, wi: w } = ref.current;
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      // BUGS-947 S158-4 : la porte d'abord, le plan ensuite.
      try {
        ohneLn = new Set(((await rechnungRepository.zeitraumZuordnen({
          keys: ziele.map((o) => o.key), nr, betrag,
          von: iso(dayDate(week.monday, Math.min(vonD, bisD))),
          bis: iso(dayDate(week.monday, Math.max(vonD, bisD))),
          baustellen: ziele.map((o) => o.title), akteur: ref.current.akteur,
        })) || {}).ohneLn || []);
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return 0;
      }
      const ohneTitel = ziele.filter((o) => ohneLn.has(o.key)).map((o) => o.title); ziele = ziele.filter((o) => !ohneLn.has(o.key)); const reJe = await reTageJeZiel(week, ziele), reWarten = ziele.filter((o) => (reJe.get(o.bi) || { ohne: [] }).ohne.length).map((o) => `${o.title}: ${reOffenText(reJe.get(o.bi).ohne)}`); if (uw) uw(w, (ww) => {
        ziele.forEach((o) => {
          const b = ww.blocks[o.bi];
          if (!b) return;
          b.rechnr = nr;
          // R3.3 — nur die Tage IM gewählten Zeitraum (wie der A-Nr-Modus unten).
          (reJe.get(o.bi) || { mit: [] }).mit.forEach((d) => { if (b.days[d]) b.days[d].re = "X"; });   // un jour sans LN reste sans RE : le serveur refuserait toute la semaine
        });
      });
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && (ohneTitel.length || reWarten.length ? (m) => toast(m, "warn") : (m) => toast(m))(`${tt("Rechnung")} ${nr} → ${ziele.length} ${tt("Baustellen (Zeitraum) ✓")}${ohneTitel.length ? ` · ${tt("ohne akzeptierten LN, nicht zugeordnet")}: ${ohneTitel.join(", ")}` : ""}${reWarten.length ? " · " + reWarten.join(" · ") : ""}`);
      return ziele.length;
    };
    // Rechnung par A-NUMMER (Wortlaut §139 : « chaque zuordnung rechnung … doit
    // egalement se faire selon le Anummer du baustelle et selon le
    // einsatzzeitraum »). La Nr (reprise de l'Ausgangstabelle) est posée sur
    // TOUTES les Baustellen portant l'A-Nummer, éventuellement bornée à un
    // Einsatzzeitraum [vonD,bisD] (combinable). Pose rechnr + RE sur les jours
    // couverts de chaque Baustelle. vonD/bisD null = A-Nummer seule (toute la semaine).
    const rechnungAnrZuordnen = async (nr, betrag, anr, vonD = null, bisD = null) => {
      if (!nr) { toast && toast(tt("Bitte eine Rechnung aus dem Ausgang wählen"), "warn"); return 0; }
      if (!anr || !String(anr).trim()) { toast && toast(tt("Bitte eine A-Nummer wählen"), "warn"); return 0; }
      let ziele = baustellenNachAnr(week, anr, vonD, bisD); let ohneLn = new Set();   // M3 AUDIT C10 (clé ln:audit_fix_1208)
      if (!ziele.length) { toast && toast(tt("Keine Baustelle mit dieser A-Nummer"), "warn"); return 0; }
      const { updateWeek: uw, wi: w } = ref.current;
      // n°251 — même règle qu'à la l. 283, restée inappliquée ici : LOCAL.
      const iso = (dd) => (dd instanceof Date ? isoDay(dd) : dd || null);
      const hatZr = vonD != null && bisD != null;
      // BUGS-947 S158-4 : la porte d'abord, le plan ensuite.
      try {
        ohneLn = new Set(((await rechnungRepository.zeitraumZuordnen({
          keys: ziele.map((o) => o.key), nr, betrag, anr: String(anr).trim(),
          von: hatZr ? iso(dayDate(week.monday, Math.min(vonD, bisD))) : null,
          bis: hatZr ? iso(dayDate(week.monday, Math.max(vonD, bisD))) : null,
          baustellen: ziele.map((o) => o.title), akteur: ref.current.akteur,
        })) || {}).ohneLn || []);
      } catch (err) {
        toast && toast(String((err && err.message) || err), "err");
        return 0;
      }
      const ohneTitel = ziele.filter((o) => ohneLn.has(o.key)).map((o) => o.title); ziele = ziele.filter((o) => !ohneLn.has(o.key)); const reJe = await reTageJeZiel(week, ziele), reWarten = ziele.filter((o) => (reJe.get(o.bi) || { ohne: [] }).ohne.length).map((o) => `${o.title}: ${reOffenText(reJe.get(o.bi).ohne)}`); if (uw) uw(w, (ww) => {
        ziele.forEach((o) => {
          const b = ww.blocks[o.bi];
          if (!b) return;
          b.rechnr = nr;
          (reJe.get(o.bi) || { mit: [] }).mit.forEach((d) => { if (b.days[d]) b.days[d].re = "X"; });   // un jour sans LN reste sans RE : le serveur refuserait toute la semaine
        });
      });
      zuordnungQ.refetch();
      verlaufQ.refetch();
      toast && (ohneTitel.length || reWarten.length ? (m) => toast(m, "warn") : (m) => toast(m))(`${tt("Rechnung")} ${nr} · A-Nr. ${String(anr).trim()} → ${ziele.length} ${tt("Baustellen")} ✓${ohneTitel.length ? ` · ${tt("ohne akzeptierten LN, nicht zugeordnet")}: ${ohneTitel.join(", ")}` : ""}${reWarten.length ? " · " + reWarten.join(" · ") : ""}`);
      return ziele.length;
    };

    return {
      liste,
      // S154-4 : toutes les semaines, pour le Mehrerlöspotenzial du §8.1.
      alleWochenListe, ausgabeRueckgabe,
      arbeit: arbeitsliste(liste),
      pruef: pruefliste(liste),
      bilanz: mgmtBilanz(liste),
      // P4-Korr : file par Baustellenbox (LN sur Leistungszeitraum).
      boxen,
      boxArbeit: boxenArbeitsliste(boxen),
      boxBilanz: boxenBilanz(boxen),
      boxAkzeptieren, boxManuellZuordnen, boxZuordnungAufheben,
      // Leistungszeitraum multi-Baustelle + par A-Nummer + réassignation + upload (source c).
      zeitraumAufAlleAnwenden, lnAnrAnwenden, boxNeuZuordnen, lnSelbstHochladen, lnPapierMehrfachHochladen: (box, file, o) => lnPapierMehrfachFuer({ lies: () => ref.current, sync, toast, verlaufQ })(box, file, o),   // HOTFIX LN-PAPIER phase 3 (AN) : écran 07, plusieurs LN papier, chacun sa période (fin de fichier)
      // Attribution groupée nom+A-Nummer sur toutes les semaines (LN ou RE).
      gleicheBaustellenZuordnen,
      lnAnfordern: lnAnfordernEinmal, lnAusDatencenter, anfragen: anfragenQ.data || [],
      qualitaet,
      tankbelege,
      tankbelegZuordnen, tankbelegAufheben, tankbelegZeitraumZuordnen, tankbelegAnrZuordnen,
      // 24.09.2026 — le geste humain que le Vorschlag automatique attend
      // (Wortlaut 25.07, §34) : libérer, ou écarter avec un motif.
      tankbelegZuordnungFreigeben, tankbelegZuordnungVerwerfen,
      verlauf: verlaufQ.data || [], verlaufNeuLesen: verlaufQ.refetch,   // MA-1 24.12 : « Erneut laden » im Reiter Verlauf
      laedt: verlaufQ.isLoading, zaehlerLaedt: !!dokQ.isLoading,   // AUD-D08-410 (05.11.2026) : les compteurs (bilanz, boxBilanz) attendent la Dokumentenablage — sans elle un LN dérivé du plan compte « ohne LN » (9 → 5 au premier rendu)
      akzeptieren, akzeptanzZurueck, entkoppeln, ablehnen, neuZuordnen, alsErhalten, reSetzen,
      sakraAnschreiben, anmahnen, dateiLoeschen, dateiWiederherstellen, tankbelegDateiLoeschen, tankbelegDateiWiederherstellen, tankbelegeImKorb: ((fuelreqQ.data && fuelreqQ.data.belege) || []).filter((b) => b && !b.dateiId && b.dateiPapierkorb && b.dateiPapierkorb.fileId && !b.deletedAt),   // AB-122
      // Rechnung
      rechnung: abgleich,
      // S66 : ce que la semaine affichée ne montre pas — les Vorschläge ailleurs.
      rechnungFremdeWochen, rechnungUeberfaellig: rechnungUeberfaelligListe(rechnreg, zuordnungQ.data || {}, berlinTag(new Date())),   // JUMEAU-2 25.12 : RechnungAbgleich nennt sie mit ihrer Lösung
      // R34 · R2 : « liegt schon auf … » DÈS le choix ①, pas après le geste.
      rechnungSchonAuf: (nr, titel) => schonZugeordnetAuf(data, rechnreg, nr, titel),
      rechnungBestaetigen, rechnungManuellZuordnen, rechnungAufheben, rechnungZeitraumZuordnen,
      rechnungAnrZuordnen, rechnungReNachsetzen,
      rechnungVorschlagAblehnen, rechnungVorschlagWiederherstellen,
    };
    // `alleWochenListe` (S154-4) : la liste de TOUTES les semaines, que le
    // panneau du §8.1 lit pour le Mehrerlöspotenzial.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liste, alleWochenListe, boxen, ausgabeRueckgabe, qualitaet, tankbelege, verlaufQ.data, verlaufQ.isLoading, abgleich, rechnungFremdeWochen, rechnreg, data]); useEffect(() => bandKontextSetzen("ln", "ln_fehlt", (fakt) => { const bs = String((fakt && fakt.baustelle) || "").trim().toLowerCase(); if (!bs || !Array.isArray(ergebnis.boxen)) return null; const offen = (box) => (ergebnis.anfragen || []).some((a) => a && a.key === box.key && a.status === "offen"); const treffer = ergebnis.boxen.filter((b) => b && b.needsLn && !(b.tage || []).some((t) => t && ["eingereicht", "abgelehnt"].includes(t.lnStatus)) && String(b.title || "").trim().toLowerCase() === bs && (!fakt.tag || (b.tage || []).some((t) => t && t.dd && isoDay(t.dd) === fakt.tag))); if (treffer.length !== 1 || offen(treffer[0])) return null; const box = treffer[0]; return { box, offen: () => offen(box), anfordern: () => ergebnis.lnAnfordern(box) }; }), [ergebnis]); return ergebnis;   /* Z1 F5b Fähigkeit 9 (13.12) : la box du fait ln_fehlt pour la bande (verhalten/bandKontext.js) — la box que l'écran Zeitraum montre (même Baustelle, le jour du fait dans la box, une seule, sans demande ouverte) et la porte du bouton « LN anfordern » ; clé zwilling:band_handeln_1213 AUS : rien ne la lit */
}

// ============================================================
//  Hook Sakra-Kanal — canal groupe (Wortlaut §14). Fil KV state:sakrakanal,
//  membres calculés depuis les Stammdaten. `mich` = { name, drole, id? } du
//  membre courant (LN-Manager, Geschäftsführung, Administrator ou Sakra).
// ============================================================
export function useSakraKanal(data, mich = {}) {
  const storeQ = useQuery({ queryKey: KANAL_QK, queryFn: () => kanalRepository.list() });
  const mitglieder = useMemo(() => sakraKanalMitglieder(data), [data]);

  // Temps réel : un message posté par un autre membre invalide le fil (§16).
  useEffect(() => subscribeBroadcast(KANAL_TOPIC, [KANAL_QK]), []);

  const michId = mich && (mich.id || (mich.drole ? "drole:" + mich.drole : null));
  // CE QUE CE LECTEUR VOIT — pas tout le magasin (inventaire 08.08).
  //
  // `nachrichtenFuerLeser` existait, était testée, et n'était appelée par
  // PERSONNE : l'écran affichait `kanalNachrichten(store)`, la liste entière.
  // Un message adressé nommément à UN Sakra était donc lisible par tous les
  // membres du canal. Le module savait déjà répondre « ceci ne te regarde
  // pas » ; personne ne lui posait la question.
  //
  // La règle qu'elle applique : aucun destinataire = message de groupe, visible
  // de tous · destinataires nommés = visible d'eux seuls · et l'auteur voit
  // toujours ce qu'il a écrit.
  // R3.3 : épinglés et badge se calculent sur la même liste filtrée.
  const sicht = useMemo(
    () => kanalSichtFuerLeser(storeQ.data, { michId, michName: (mich && mich.name) || "" }),
    [storeQ.data, michId, mich]);
  const { nachrichten, gepinnt, bilanz } = sicht;

  // Un membre non-Sakra (LN-Manager, Chefin, Admin, Teamleiter) peut épingler.
  const darfPinnen = !!(mich && mich.drole && istKanalRolle(mich.drole));

  const [nurMitlesen, setNurMitlesen] = useState(() => zuGemerkt(mich && mich.id)), tuer = sakraTuerGilt(mich);   // 26.12 (ln:sakra_schreibt_1226) : le Sakra dans l'app passe par ses deux portes ; refusé ou porte absente : il lit
  const ref = useRef({});
  useEffect(() => {
    ref.current = { mich, michId };
  }, [mich, michId]);

  return useMemo(() => {
    // Cahier §5 (Bloc 4.4) : `extra` = { an, dateien, schichtRef } — le
    // destinataire individuel, les pièces et le rattachement à une Schicht.
    const senden = async (text, extra = {}) => {
      const { mich: m, michId: id } = ref.current;
      if (tuer && nurFuerAlle(extra)) { try { const r = sakraWartenAn() && extra.clientRequestId ? await sakraWarten.sendenOderWarten({ id: extra.clientRequestId, text, dateien: extra.dateien || null, am: new Date().toISOString() }) : await sakraSchreiben({ text, dateien: extra.dateien, ruf: extra.clientRequestId }, { qk: KANAL_QK }); storeQ.refetch(); return r; } catch (e) { if (tuerZu(e)) setNurMitlesen(zuMerken(ref.current.michId, true)); throw e; } }
      const vonRolle = m && m.drole && istKanalRolle(m.drole) ? m.drole
        : (m && m.rolle) || (m && m.istSakra ? "sakra" : null);
      const vonName = (m && m.name) || (m && m.drole && DROLE_LABEL[m.drole]) || "—";
      const r = await kanalRepository.senden({ text, vonName, vonRolle, vonId: id, ...extra });
      storeQ.refetch();
      return r;
    };
    const pinnen = async (id, on = true) => {
      await kanalRepository.pinnen({ id, on });
      storeQ.refetch();
    }; const zuruecknehmen = async (id, grund) => { const { mich: m, michId: mid } = ref.current; const r = await kanalRepository.zuruecknehmen({ id, vonId: mid, vonName: (m && m.name) || null, grund }); storeQ.refetch(); return r; };   // T49 (interrupteur komm:zuruecknehmen)
    const alsGelesen = async () => {
      const { michId: id } = ref.current;
      if (!id) return;
      if (tuer) { try { if (await sakraGelesen()) storeQ.refetch(); setNurMitlesen(zuMerken(id, false)); } catch (e) { if (tuerZu(e)) setNurMitlesen(zuMerken(id, true)); } return; }
      await kanalRepository.alsGelesen({ michId: id });
      storeQ.refetch();
    };
    return {
      laedt: storeQ.isLoading,
      mitglieder,
      nachrichten,
      gepinnt,
      bilanz,
      michId,
      darfPinnen, tuer, nurMitlesen, neuLesen: storeQ.refetch,
      senden, pinnen, alsGelesen, zuruecknehmen, darfZurueck: (m) => zuruecknehmenAn() && darfZuruecknehmen(m, michId),   // T49
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mitglieder, nachrichten, gepinnt, bilanz, michId, darfPinnen, storeQ.isLoading, tuer, nurMitlesen]);
}

// ============================================================
//  HOTFIX LN-PAPIER · PHASE 3 (13.11.2026, propriétaire) — ÉCRAN 07,
//  « 📎 LN hochladen » / « LN selbst hochladen » sous AN, pour lnb, master et
//  chefin. Le dialogue donne le Leistungszeitraum (von → bis) de CE dépôt ;
//  les cibles sont toutes les Baustellenboxen de même nom dans la période,
//  toutes semaines confondues (même règle que le Baustellen-Postfach). Aucun
//  Nachweis n'est remplacé (lib/lnPapierMehrfach.js). Le haken du plan suit
//  la porte du plan (016-F5) ; « liegt vor » se lit par la période.
// ============================================================
function lnPapierMehrfachFuer({ lies, sync, toast, verlaufQ }) {
  return async (box, file, { von, bis, drole = null, vorhanden = null } = {}) => {
    const { weeks, akteur, updateWeek } = lies() || {};
    const ziele = ablageZieleP3(weeks || [], { name: box && box.title, vonISO: von, bisISO: bis }).ziele;
    let r;
    try {
      r = await lnPapierMehrfachAblegen({ ziele, file, vorhanden, von, bis, akteur: akteur || "", drole,
        repo: lnManagementRepository, lnLesen: () => sGet("state:ln", {}) });   // le fichier : magasin par contenu, réservé au LN (lib/lnPapierMehrfach.js)
    } catch (err) {
      toast && toast(tt(String((err && err.message) || err)), "err");
      return null;
    }
    for (const g of r.geschrieben) lnPlanMarkeP3(updateWeek, g.z);
    sync(await sGet("state:ln", {}));
    if (verlaufQ && verlaufQ.refetch) verlaufQ.refetch();
    toast && toast(lnPapierMehrfachText(r, tt));
    return r;
  };
}
