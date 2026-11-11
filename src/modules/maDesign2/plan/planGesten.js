// ============================================================
//  MA-DESIGN-2b · PLAN — die Gesten, die MaPlan (legacy/App.jsx) INLINE im
//  Render trägt (kein benannter Handler, an den man binden könnte).
//  Gleiche Schreibwege, gleiche Wortlaute, gleiche Prüfungen wie dort ;
//  MaPlan bleibt unverändert als Rückfall (MQ2.plan aus).
//  Alles, was MaPlan als benannte Funktion hat (antworte, wocheOk, saveIst,
//  upLn, sendProblem, askNotif), kommt über `k` und wird NICHT nachgebaut.
//
//  Entscheidungen (cmp/INTERACTIONS.md, Wilfrid 08.11) :
//   · D1 A : Kann nicht / Problem / Notfall bleiben msgs + Glocke maMeldung.
//   · D2 A : der Präsenz-Status schreibt state:anwesen (Durchführung) UND
//     ma_checkin_status (statusMelden) — eine Geste, zwei Magasins.
// ============================================================
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { uid } from "../../../lib/format.js";
import { DAYS, dateLabel, isoDay, monthKey } from "../../../lib/dates.js";
import { maMeldungSenden } from "../../notifications/maMeldung.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { statusMelden as statusMeldenEcht } from "../../antraege/checkinStatus.js";
import { checkinRef, schichtStartIso } from "../../antraege/logic.js";
import { lnLohnWirkungText, lnNachAbschlussText } from "../../ln/lnMonatSperre.js";
import { dateiEntfernen } from "../../../lib/files.js";
import { entfernenAnkuendigen } from "../../../lib/schrumpfRefus.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { schreibFehlerText } from "../../../lib/storage.js";
import { fahrgemeinschaftenRepository, fgProblemRepository } from "../../fahrgemeinschaft/repository.js";

const jetzt = () => new Date().toISOString();

/** « ✋ Kann nicht — Einsatzleitung informieren » (PL-14).
 *  PR-ma-c-04 (M1.ba-01, 11.11) : `setMsgs` rend le verdict de l'écriture (App.jsx:1965). Refusée (false), AUCUNE
 *  cloche ne part vers un message qui n'existe pas ; l'avis le dit et la boîte se rouvre avec le texte tapé
 *  (`eingabe.vorgabe`), pour « erneut senden » sans tout retaper. `undefined` (appelant sans verdict) = écrit. */
export async function kannNicht({ e, dd, name, me, setMsgs, toast }, vorgabe = "") {
  const a = await frage({ titel: tt("Kann nicht — Einsatzleitung informieren"),
    text: `${e.baustelle} · ${tt(DAYS[e.tag])}${dd ? " " + dateLabel(dd) : ""}`,
    eingabe: { label: "Warum kannst du nicht? (geht an die Einsatzleitung)", pflicht: true, mehrzeilig: true, ...(vorgabe ? { vorgabe } : {}) },
    okLabel: tt(vorgabe ? "Erneut senden" : "Absagen") });
  if (!a || !a.ok) return;
  const m = { id: uid(), maId: me && me.id, name, from: "ma", topic: "allgemein",
    text: `✋ ABSAGE · ${e.baustelle} · ${tt(DAYS[e.tag])}${dd ? " " + dateLabel(dd) : ""}: ${a.text}`,
    ts: jetzt(), rd: false, rm: true };
  if (await setMsgs((p) => [...(p || []), m]) === false) {
    toast(tt("Absage NICHT gespeichert — bitte erneut senden"), "err");
    return kannNicht({ e, dd, name, me, setMsgs, toast }, a.text || "");
  }
  const ok = await maMeldungSenden(notificationsRepository, "absage", { msgId: m.id, text: m.text });
  ok ? toast(tt("Absage gemeldet — die Einsatzleitung plant um"))
    : toast(tt("Absage im Chat gespeichert — Benachrichtigung nicht gesendet"), "warn");
}

/** « 📍 Meinen Standort senden » (QM-04).
 *  PR-ma-c-03 (M1.ba-01, 11.11) : UN envoi à la fois. Au téléphone la localisation prend des secondes sans retour :
 *  trois taps faisaient trois alertes Notfall et neuf cloches. `standortLaeuft` est posé avant getCurrentPosition et
 *  levé dans les deux rappels (GPS muet : timeout 15 s, filet 20 s) ; un tap pendant ce temps dit « wird gesendet … » et ne fait rien d'autre.
 *  PR-ma-c-04 : écriture refusée → pas de cloche. */
let standortLaeuft = false;
export function standortSenden({ name, me, setMsgs, toast }) {
  if (typeof navigator === "undefined" || !navigator.geolocation) return toast(tt("Kein GPS verfügbar"), "warn");
  if (standortLaeuft) return toast(tt("Standort wird gesendet …"));
  standortLaeuft = true;
  // Un GPS qui ne rappelle jamais ne doit pas fermer le bouton pour toujours : `timeout` force le rappel d'échec,
  // et le filet de 20 s rouvre de toute façon.
  const filet = setTimeout(() => { standortLaeuft = false; }, 20000);
  const frei = () => { clearTimeout(filet); standortLaeuft = false; };
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const url = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
      const m = { id: uid(), maId: me && me.id, name, from: "ma", topic: "problem",
        text: `🚨 NOTFALL-STANDORT von ${name}: ${url}`, ts: jetzt(), rd: false, rm: true };
      if (await setMsgs((p) => [...(p || []), m]) === false)
        return toast(tt("Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen"), "err");
      const ok = await maMeldungSenden(notificationsRepository, "notfall", { msgId: m.id, text: m.text });
      ok ? toast(tt("Standort an die Einsatzleitung gesendet"))
        : toast(tt("Standort im Chat gespeichert — Benachrichtigung nicht gesendet"), "warn");
    } finally { frei(); }
  }, () => { frei(); toast(tt("Standort nicht verfügbar"), "warn"); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 });
}

/** Ablehnen : der Grund ist Pflicht (wie SchichtBestaetigung). */
export async function ablehnen({ e, antworte }) {
  const a = await frage({ titel: tt("Schicht ablehnen?"), text: e.baustelle || "",
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Ablehnen") });
  if (!a || !a.ok) return;
  await antworte(e, "abgelehnt", a.text);
}

/** Präsenz des Tages (PR-02, D2) : state:anwesen + ma_checkin_status. */
export async function praesenz({ e, s, week, me, name, mutiereAnwesen, toast, statusMelden = statusMeldenEcht }) {
  mutiereAnwesen(e.id, { st: s, ts: jetzt(), name }).catch(() => {});
  const dd = week && week.monday ? new Date(week.monday) : null;
  if (dd) dd.setDate(dd.getDate() + e.tag);
  let r;
  try {
    r = await statusMelden({ ref: checkinRef(week, e, me && me.id), status: s,
      startIso: dd ? schichtStartIso(dd, e.von) : null, baustelle: e.baustelle || null });
  } catch (err) { r = { ok: false, fehler: err && err.message }; }
  if (r && !r.ok && r.fehler !== "Demo") toast(tt(r.fehler || "Status nicht gespeichert"), "warn");
}

/** Sakra meldet sein Team (PR-04) — gleiche Schlüssel wie die Präsenz-Kontrolle. */
export function sakraMelden({ e, k2, s, d, dd, week, name, anwesen, mutiereAnwesen }) {
  const a2 = anwesen && anwesen[k2.id];
  const vorher2 = (a2 && typeof a2 === "object") ? a2 : null;
  mutiereAnwesen(k2.id, { st: s, ts: jetzt(), name, von: "sakra",
    grund: (s === "abwesend" && vorher2 && vorher2.grund) || null },
  { heute: isoDay(new Date()), melderTeam: e.baustelle || "" }).catch(() => {});
  durchfuehrungRepository.sakraMeldung({ weekTag: week.tag, bi: e.block, d, pi: k2.pi,
    schichtDatum: dd ? isoDay(dd) : null, baustelle: e.baustelle,
    name: k2.name, melder: name, status: s, vorher: a2 })
    .catch((err) => console.warn("[ma] Sakra-Meldung", err));
}

/** LN « digital erfasst ✓ ». */
export async function lnDigital({ key, dd, name, setLnState, toast }) {
  const mk = dd ? monthKey(dd) : null;
  const zu = mk && await abschlussRepository.istGeschlossen(mk).catch(() => false);
  setLnState((p) => ({ ...(p || {}), [key]: { st: "digital", wer: name, quelle: "mitarbeiter", ts: jetzt() } }));
  if (zu) toast(`${tt("digital erfasst ✓")} · ${tt(lnLohnWirkungText(mk))}`);
}

/** LN entfernen (Wort LÖSCHEN, wie MaPlan). */
export async function lnEntfernen({ e, d, dd, key, rec, lnState, setLnState, name, toast }) {
  const gleicheDatei = rec.fileId ? Object.keys(lnState).filter((k) => lnState[k] && lnState[k].fileId === rec.fileId) : [key];
  const mitgehen = rec.fileId ? gleicheDatei.filter((k) => k === key || lnState[k].st === "hochgeladen") : [key];
  const bleibt = gleicheDatei.filter((k) => !mitgehen.includes(k));
  const tageText = [...new Set(mitgehen.map((k) => +String(k).split("|")[2]))]
    .filter((x) => Number.isFinite(x)).sort((a, b) => a - b).map((x) => tt(DAYS[x])).join(" · ");
  if (!await frage({ titel: tt("Leistungsnachweis entfernen?"), text: `${e.baustelle || ""} · ${tageText || tt(DAYS[d])}`,
    details: tt("Die Datei wird endgültig gelöscht und kann nur über ein Backup zurückgeholt werden."),
    gefahr: true, wort: tt("LÖSCHEN"), okLabel: tt("Ja, löschen") })) return;
  const mk = dd ? monthKey(dd) : null;
  const zu = mk && await abschlussRepository.istGeschlossen(mk).catch(() => false);
  try { if (rec.fileId && !bleibt.length) await dateiEntfernen(rec.fileId); }
  catch (err) { return toast(tt(schreibFehlerText(err)), "err"); }
  entfernenAnkuendigen("state:ln", [...mitgehen, key]);
  setLnState((p) => { const nn = { ...(p || {}) }; mitgehen.forEach((k) => { delete nn[k]; }); delete nn[key]; return nn; });
  if (zu) logEreignis({ domaene: "ln", aktion: "ln_entfernt", akteur: name, ref: key, vorher: rec.st || null, nachher: null,
    details: { key, nachAbschluss: mk, vermerk: lnNachAbschlussText(mk) } });
  toast(zu ? `${tt("LN entfernt")} · ${tt(lnNachAbschlussText(mk))}` : tt("LN entfernt"));
}

// ---- Fahrgemeinschaft der Schicht : die Gesten von maHeute/components/SchichtFahrgemeinschaft.jsx,
// gleiche Portes (empfangBestaetigen, mitfahrtAbsagen, fgProblemRepository.melden), Grund Pflicht.
export async function fgKommen({ f, me, name, toast }) {
  try { await fahrgemeinschaftenRepository.empfangBestaetigen(f.fg.id, { maId: me && me.id, name }, name); toast && toast("✓ " + tt("Bestätigt — gute Fahrt!")); }
  catch (e) { toast && toast(tt(e.message), "err"); }
}
export async function fgAbsagen({ f, me, name, toast }) {
  const a = await frage({ titel: tt("Nicht mitfahren?"), text: `${f.fg.baustelle || "—"} · ${f.fg.datum || ""}`,
    details: tt("Die Fahrgemeinschaft geht danach auf „Problem“ — die Schicht selbst bleibt bestehen."),
    eingabe: { label: tt("Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Absagen") });
  if (!a || !a.ok || !String(a.text || "").trim()) return;
  try { await fahrgemeinschaftenRepository.mitfahrtAbsagen(f.fg.id, { maId: me && me.id, name }, a.text, name); toast && toast("✓ " + tt("Gemeldet — die Einsatzleitung organisiert neu")); }
  catch (e) { toast && toast(tt(e.message), "err"); }
}
export async function fgProblem({ f, name, toast }) {
  const a = await frage({ titel: tt("Problem melden"), gefahr: false, text: `${f.fg.baustelle || "—"} · ${f.fg.datum || ""}`,
    eingabe: { label: tt("Was ist das Problem? (Verspätung, Treffpunkt, Fahrzeug …)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Melden") });
  if (!a || !a.ok || !String(a.text || "").trim()) return;
  try { await fgProblemRepository.melden({ fgId: f.fg.id, typ: "sonstiges", text: `${name} (${f.fg.baustelle} ${f.fg.datum}): ${a.text}` }, name); toast && toast("✓ " + tt("Gemeldet")); }
  catch (e) { toast && toast(tt(e.message), "err"); }
}

/** « kopieren » (SAP-Nr., Share-ID, A-Nr. de la feuille de la Schicht) — audit 11.11 : « Kopiert » seulement une fois
 *  le texte PRIS par le presse-papiers ; refusé ou absent, l'avis de la maison. Rend true / false, ne lève jamais. */
export async function kopieren(v, toast) {
  try {
    await navigator.clipboard.writeText(String(v));
    toast(tt("Kopiert"));
    return true;
  } catch {
    toast(tt("Kopieren nicht möglich — bitte markieren und kopieren."), "warn");
    return false;
  }
}

/** « Jetzt melden » (feuille Problem melden) — audit 11.11 : sans texte, sendProblem ne fait rien ; le bouton est donc
 *  désactivé et dit pourquoi. Rend le MOTIF (title), vide quand il y a quelque chose à envoyer. */
export const problemGrund = (ptxt) => (String(ptxt == null ? "" : ptxt).trim() ? "" : tt("Bitte beschreibe kurz, was los ist."));
