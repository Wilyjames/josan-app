// ============================================================
//  Z1 · F5b (13.12.2026) — GROUPE « ALARM » à l'écran (clé zwilling:modul_verhalten_1213 ; AUS : rien rendu, rien
//  calculé, rien lu). Règles : alarmZwilling.js. Composant EXTERNE : teste la clé (et le profil destinataire) et rend
//  null ; composant INTERNE : fait les lectures, seulement allumé.
//   · DokumentationZwilling — dans la Dokumentation (archive de l'Abteilung déjà lue par l'écran ; + Kennzeichen du Fuhrpark) ;
//   · DatencenterZwilling   — dans le Datencenter (documents du hook de l'écran ; + réclamations ouvertes de la porte des cloches) ;
//   · ErsatzZwilling        — dans la Bestätigung (unbest), pour l'Einsatzleitung (profil principal Dispo) ; + l'impact
//                             (heures, LN, Fahrt, Bett) lu sous les clés existantes, seulement allumé ;
//   · UnfallAlarm           — dans le GF-Cockpit, pour la Geschäftsführung (profil principal GF).
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { heuteIso } from "../../../lib/dates.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { verlaufListeGezielt } from "../../../lib/verlauf.js";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { verwaltungRepository } from "../../verwaltung/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { fahrgemeinschaftenRepository } from "../../fahrgemeinschaft/repository.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import { sGet } from "../../../lib/storage.js";
import { modulVerhaltenAn } from "./schalter.js";
import { planEinsaetze } from "./PersonalZwilling.jsx";
import { dokumentationBefund, datencenterBefund, ersatzBefund, unfallBefund, UNFALL_AKTION } from "./alarmZwilling.js";
import ZwillingBefund from "./ZwillingBefund.jsx";

/** Les profils destinataires (profil principal `drole`). */
export const ERSATZ_EMPFAENGER = Object.freeze(["einsatzleiter"]);
export const UNFALL_EMPFAENGER = Object.freeze(["chefin"]);
/** Les cloches de réclamation d'un document (Verwaltung, Datencenter). */
export const ANFRAGE_TYPEN = Object.freeze(["dokument_angefordert", "unterlage_angefordert"]);

const ein = (an) => (an === undefined ? modulVerhaltenAn() : !!an);

// ---------------------------------------------------------------- ① Dokumentation
function DokumentationInnen({ archiv, mitarbeiter, oeffnen }) {
  const q = useQuery({ queryKey: ["fuhrpark", "uebersicht"], queryFn: () => fuhrparkRepository.uebersicht(), retry: false });
  const fahrzeuge = q.data && Array.isArray(q.data.fahrzeuge) ? q.data.fahrzeuge : null;
  const daten = useMemo(() => ({ archiv, mitarbeiter, fahrzeuge, oeffnen }), [archiv, mitarbeiter, fahrzeuge, oeffnen]);
  return <ZwillingBefund an rechne={dokumentationBefund} daten={daten} ueber="Zwilling · Dokumentation" anker="zwilling.dokumentation" bereit={!q.isLoading} />;
}
export function DokumentationZwilling({ archiv, mitarbeiter = [], oeffnen = null, an = undefined }) {
  if (!ein(an) || !Array.isArray(archiv)) return null;
  return <DokumentationInnen archiv={archiv} mitarbeiter={Array.isArray(mitarbeiter) ? mitarbeiter : []} oeffnen={oeffnen} />;
}

// ---------------------------------------------------------------- ② Datencenter
function DatencenterInnen({ dz, mitarbeiter, akteur, drole }) {
  const q = useQuery({ queryKey: ["notifications", "zwilling-anfragen"], queryFn: () => notificationsRepository.meldungenVomTyp([...ANFRAGE_TYPEN]), retry: false });
  const vw = (dz.quellen && dz.quellen.verwaltung) || {};
  const darf = darfSchreiben("dateien", drole, schreibRechteAktuell());
  const daten = useMemo(() => ({
    dokumente: dz.alleSichtbar || [], eintraege: vw.maDokumente || [], typen: vw.dokumentTypen || [],
    anfragen: Array.isArray(q.data) ? q.data : null, mitarbeiter,
    // Geste explicite : le Stand « bearbeitet » par la porte du Datencenter (droit dateien + Verlauf), puis la cloche
    // réglée retirée par la porte des cloches — seulement si la première porte a accepté.
    schliessen: darf && typeof dz.bearbStatusSetzen === "function" ? async (dok, anfrage) => {
      const r = await dz.bearbStatusSetzen(dok.id, "bearbeitet", akteur, "Anfrage durch eingegangenes Dokument erledigt");
      if (!r) return;
      await notificationsRepository.zurueckziehenAlle([anfrage.id]);
    } : null,
  }), [dz, vw.maDokumente, vw.dokumentTypen, q.data, mitarbeiter, akteur, darf]);
  return <ZwillingBefund an rechne={datencenterBefund} daten={daten} ueber="Zwilling · Datencenter" anker="zwilling.datencenter" bereit={!dz.laedt && !q.isLoading} />;
}
export function DatencenterZwilling({ dz, mitarbeiter = [], akteur = "", drole = "", an = undefined }) {
  if (!ein(an) || !dz) return null;
  return <DatencenterInnen dz={dz} mitarbeiter={Array.isArray(mitarbeiter) ? mitarbeiter : []} akteur={akteur} drole={drole} />;
}

// ---------------------------------------------------------------- ③ Abwesenheit → Ersatz
// L'impact (heures, LN, Fahrt, Bett) : les sources que l'app lit déjà, sous leurs clés existantes (state:ln comme le
// Zeitbefund-Abgleich, les Fahrgemeinschaften bestätigt et les Unterkünfte comme leurs écrans). Une lecture tombée = null
// → « nicht gemessen », jamais zéro.
const oderNull = (q) => (q.isError || q.data == null ? null : q.data);
function ErsatzInnen({ weeks, abwesend, mitarbeiter, einstellungen, heute }) {
  const q = useQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: () => verwaltungRepository.uebersicht(), retry: false });
  const ql = useQuery({ queryKey: ["ln", "zwilling-verhalten"], queryFn: () => sGet("state:ln", {}), staleTime: 60000 });
  const qf = useQuery({ queryKey: ["fahrgemeinschaft", "bestaetigt"], queryFn: () => fahrgemeinschaftenRepository.liste(), retry: false });
  const qu = useQuery({ queryKey: UNTERKUNFT_QK, queryFn: () => unterkunftRepository.liste(), retry: false });
  const vw = q.data || null;
  const lnState = oderNull(ql), fahrgemeinschaften = oderNull(qf), unterkuenfte = oderNull(qu);
  const daten = useMemo(() => (vw ? {
    schichten: planEinsaetze(weeks), abwesend, mitarbeiter, maDokumente: vw.maDokumente || [], dokumentTypen: vw.dokumentTypen || [],
    maFunktionen: vw.maFunktionen || {}, einstellungen, heute, lnState, fahrgemeinschaften, unterkuenfte,
  } : null), [vw, weeks, abwesend, mitarbeiter, einstellungen, heute, lnState, fahrgemeinschaften, unterkuenfte]);
  const bereit = !!daten && !ql.isLoading && !qf.isLoading && !qu.isLoading;
  return <ZwillingBefund an rechne={ersatzBefund} daten={daten} ueber="Zwilling · Ersatz" anker="zwilling.ersatz" bereit={bereit} />;
}
/** `abwesend(schicht)` : le prédicat de l'écran (useAbwesenheitsPruefer) — le panneau ne lit aucune absence lui-même. */
export function ErsatzZwilling({ weeks = [], abwesend = null, mitarbeiter = [], einstellungen = null, drole = "", an = undefined, heute = undefined }) {
  if (!ein(an) || !ERSATZ_EMPFAENGER.includes(String(drole || "")) || typeof abwesend !== "function") return null;
  return <ErsatzInnen weeks={Array.isArray(weeks) ? weeks : []} abwesend={abwesend} mitarbeiter={Array.isArray(mitarbeiter) ? mitarbeiter : []} einstellungen={einstellungen} heute={heute || heuteIso()} />;
}

// ---------------------------------------------------------------- ④ Arbeitsunfall → GF
const UNGELESEN = () => { throw new Error("Verlauf nicht gelesen"); };
function UnfallInnen({ heute }) {
  const q = useQuery({ queryKey: ["eventlog", "zwilling-unfall"], queryFn: () => verlaufListeGezielt({ aktionen: [UNFALL_AKTION] }), retry: false });
  const daten = useMemo(() => (Array.isArray(q.data) ? { eintraege: q.data, heute } : null), [q.data, heute]);
  if (q.isError || (Array.isArray(q.data) && q.data.unvollstaendig === true && !q.data.length)) return <ZwillingBefund an rechne={UNGELESEN} daten={null} ueber="Zwilling · Arbeitsunfall" anker="zwilling.unfall" />;   // lecture tombée : la ligne sobre du panneau, jamais « kein Unfall »
  return <ZwillingBefund an rechne={unfallBefund} daten={daten} ueber="Zwilling · Arbeitsunfall" anker="zwilling.unfall" bereit={!!daten} />;
}
export function UnfallAlarm({ drole = "", an = undefined, heute = undefined }) {
  if (!ein(an) || !UNFALL_EMPFAENGER.includes(String(drole || ""))) return null;
  return <UnfallInnen heute={heute || heuteIso()} />;
}
