// ============================================================
//  27.10.2026 — LES EFFETS D'UNE ABSENCE ACCORDÉE, UNE SEULE FOIS ÉCRITS.
//
//  Une absence se pose par deux portes : le formulaire des Anträge (décision,
//  ou saisie téléphonique qui vaut tout de suite, n°103) et la Zeiterfassung
//  (`zeitbefundRepository.abwesenheitEintragen`, absence déjà accordée). Les
//  effets — le décompte du congé et la libération demandée à l'Einsatzleitung
//  (Wortlaut 33), l'avis « krank im Urlaub » (n°111), le message au salarié —
//  vivaient en closures d'App.jsx : la Zeiterfassung n'en déclenchait aucun.
//  Un congé saisi là ne quittait pas le compte, et personne n'était prévenu.
//
//  Ils vivent ici, au mot près, et les deux portes les appellent. CHAQUE effet
//  est idempotent par l'id de l'Antrag : `urlaubVerbuchen` (gebuchteAntraege),
//  `einsatzFreigabeAnfordern` (offen[antragId]), les cloches (id stable), et le
//  message (id `abw-erfasst:<antragId>`). Deux appels pour le même Antrag ne
//  font jamais deux effets.
// ============================================================
import { tt, ttFor } from "../../i18n.js";
import { maByName } from "../../lib/lohn.js";
import { einsaetzeImZeitraum } from "../../lib/woche.js";
import { akteurPerson, verlaufAkteur } from "../../lib/verlauf.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { notificationsRepository } from "../notifications/repository.js";
import { KRANK_IM_URLAUB_EMPFAENGER, urlaubstageImKrank } from "./logic.js";

const leise = () => {};

// Effets d'un Urlaub GENEHMIGT — décompte du solde (CORRECTION 25.07) +
// libération Einsatzleitung si des Schichten sont touchées (Wortlaut 33).
// Partagés entre la décision normale, la saisie téléphonique (n°103) et la
// Zeiterfassung (27.10.2026).
export function urlaubGenehmigtWirkung(a, { data = null, drole = "", toast = leise } = {}) {
  const m = (a.maId && (((data && data.stammdaten && data.stammdaten.mitarbeiter) || []).find((x) => x && x.id === a.maId)))
    || maByName(data && data.stammdaten, a.name);
  if (!m) { toast(tt("Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht"), "err"); return; }
  // ============================================================
  //  03.09.2026 (14 h) — LA LIBÉRATION NE PART PLUS AVANT SA CAUSE.
  //
  //  CONSTAT. Les deux effets étaient posés CÔTE À CÔTE, jamais l'un après
  //  l'autre : `urlaubVerbuchen(...)` lançait sa promesse, et la suite —
  //  `einsatzFreigabeAnfordern`, la Meldung à l'Einsatzleitung, le toast
  //  « Einsatzleitung muss freigeben » — s'exécutait SYNCHRONEMENT, sans
  //  jamais regarder si la réservation avait abouti. Magasin froid, session
  //  morte, refus d'écriture : le compte d'Urlaub ne bougeait pas (l'écran
  //  le disait, depuis A7), et l'Einsatzleitung recevait quand même l'ordre
  //  de libérer des Schichten pour un congé qui n'était décompté nulle
  //  part. Le second effet affirmait un fait que le premier venait de rater.
  //
  //  RÈGLE. Un effet qui NOMME un autre fait attend ce fait. La libération
  //  est donc CHAÎNÉE au succès de la réservation ; sur échec, on ne
  //  réclame rien à personne, et le message d'erreur reste le seul mot dit.
  // ============================================================
  // Wortlaut (33) : le congé ne retire personne du plan tout seul. Si des
  // Schichten sont touchées, l'EINSATZLEITUNG doit libérer d'abord —
  // c'est elle qui sait si le chantier tient sans lui. Déclaré ici, JOUÉ
  // seulement après une réservation réussie (voir ci-dessous).
  const freigabeAnfordern = () => {
    const betroffen = einsaetzeImZeitraum(data, a.name, a.von, a.bis);
    if (!betroffen.length) return;
    verwaltungRepository.einsatzFreigabeAnfordern({ antragId: a.id, maId: m.id, maName: a.name,
      von: a.von, bis: a.bis, schichten: betroffen }).catch((e) => console.warn("[urlaub] Freigabe", e));
    notificationsRepository.sende({ an: "dispo:einsatzleiter", typ: "urlaub_freigabe",
      prioritaet: "wichtig", id: "urlaub-frei:" + a.id,
      titel: tt("Urlaub genehmigt — Einsatz freigeben?"),
      text: `${a.name}: ${betroffen.length} ${tt("geplante Schicht(en) betroffen")} (${a.von} – ${a.bis || a.von}).`,
      // La cible menait au Wochenplan, ou RIEN ne montrait la demande : on
      // reclamait une decision a quelqu'un qui n'avait nulle part ou la
      // prendre. Elle mene desormais a l'ecran qui porte l'arbitrage (n°33).
      ziel: { view: "abwesenheiten" } }).catch(() => {});
    toast(`⚠ ${betroffen.length} ${tt("geplante Schicht(en) — Einsatzleitung muss freigeben")}`, "warn");
  };
  return verwaltungRepository.urlaubVerbuchen({ maId: m.id, antragId: a.id, von: a.von, bis: a.bis,
    akteur: akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Verwaltung" })
    .then((r) => {
      if (r.tage > 0) toast(`🏖 ${r.tage} ${tt("Urlaubstag(e) vom Konto abgezogen")}`);
      // n°217 : deux Anträge chevauchants — les jours déjà comptés ne se
      // recomptent pas, et l'écran le DIT au lieu de se taire.
      else if (r.schonGedeckt) toast(`🏖 ${tt("Tage schon durch anderen Urlaub gezählt — 0 abgezogen")}`, "warn");
      // 27.10.2026 : déjà décompté pour CET Antrag (seconde porte, second
      // appel) — rien n'est redemandé à l'Einsatzleitung.
      if (!r.schonGebucht) freigabeAnfordern();
    })
    // 02.09.2026, agents — A7 « le refus d'écriture se dit » : hors ligne
    // ou sur un 401, le congé était approuvé à l'écran et le compte n'avait
    // pas bougé, sans un mot — l'échec n'allait qu'à la CONSOLE.
    .catch((e) => { console.warn("[urlaub] Verbuchung", e); toast("Urlaubstage konnten NICHT vom Konto abgezogen werden", "err"); });
}

// La RÈGLE (qui prévenir, et combien de jours sont en cause) vit dans
// ./logic.js ; ceci ne fait que l'APPELER au bon moment (n°111).
export function krankImUrlaubWirkung(a, { antraege = [], toast = leise } = {}) {
  const jours = urlaubstageImKrank(antraege || [], a);
  const tage = jours.length;
  if (!tage) return;
  const von = String(a.von || "").slice(0, 10);
  const bis = String(a.bis || a.von || "").slice(0, 10);
  const txt = `${a.name}: ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung")} `
    + `(${von} – ${bis}). ${tt("Der Nachweis zählt den Tag als Krank — das Urlaubskonto noch nicht.")}`;
  // L'ID PORTE LE DESTINATAIRE. Sans lui, le second avis écrase le premier
  // et un seul profil reçoit quoi que ce soit — le n°60.
  for (const rolle of KRANK_IM_URLAUB_EMPFAENGER)
    notificationsRepository.sende({ an: "dispo:" + rolle, typ: "krank_im_urlaub",
      prioritaet: "wichtig", id: `krank-im-urlaub:${rolle}:${a.id}`,
      titel: tt("Krank im genehmigten Urlaub — Urlaubskonto prüfen"),
      text: txt, ziel: { view: "urlaubverw" } }).catch(() => {});
  toast(`⚠ ${tage} ${tt("Urlaubstag(e) fallen in eine Krankmeldung — Urlaubskonto prüfen")}`, "warn");
}

/** Le salarié retrouve la saisie dans SES messages, dans SA langue. UN message
 *  par Antrag (`abw-erfasst:<id>`) : la seconde porte ne le redit pas. */
export function erfassungsNachricht(a, { data = null, msgs = [], setMsgs = null, drole = "",
  sofort = true, label = "Antrag", ts = new Date().toISOString() } = {}) {
  if (!setMsgs || !data) return;
  const id = "abw-erfasst:" + a.id;
  if ((msgs || []).some((x) => x && x.id === id)) return;
  const m = maByName(data.stammdaten, a.name); const L = (m && m.sprache) || "de";
  setMsgs([...(msgs || []), { id, maId: m ? m.id : a.name, name: a.name, from: "dispo",
    von: akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "Disposition", topic: "allgemein",
    text: (sofort ? "✅ " : "⏳ ") + ttFor(L, label) + " — " + ttFor(L, sofort ? "telefonisch erfasst" : "erfasst, wartet auf Entscheidung"),
    ts, rd: false, rm: false }]);
}

/** Les trois effets d'une absence ACCORDÉE, quelle que soit la porte. */
export function abwesenheitGenehmigtWirkungen(a, { data = null, antraege = [], drole = "", toast = leise,
  msgs = [], setMsgs = null, label = "Antrag" } = {}) {
  if (!a || !a.id) return;
  const typ = String(a.typ || "").toLowerCase();
  if (typ === "urlaub") urlaubGenehmigtWirkung(a, { data, drole, toast });
  if (typ === "krank") krankImUrlaubWirkung(a, { antraege, toast });
  erfassungsNachricht(a, { data, msgs, setMsgs, drole, sofort: true, label });
}
