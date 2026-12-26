// ============================================================
//  MA-DESIGN-2b · PLAN — die Gesten, die MaPlan (legacy/App.jsx) INLINE im
//  Render trägt (kein benannter Handler, an den man binden könnte).
//  Gleiche Schreibwege, gleiche Wortlaute, gleiche Prüfungen wie dort ;
//  MaPlan bleibt unverändert als Rückfall (MQ2.plan aus).
//  Alles, was MaPlan als benannte Funktion hat (antworte, wocheOk, saveIst,
//  upLn, sendProblem, askNotif), kommt über `k` und wird NICHT nachgebaut.
//
//  Entscheidungen (cmp/INTERACTIONS.md, Proprietaire 08.11) :
//   · D1 A : Kann nicht / Problem / Notfall bleiben msgs + Glocke maMeldung.
//   · D2 A : der Präsenz-Status schreibt state:anwesen (Durchführung) UND
//     ma_checkin_status (statusMelden) — eine Geste, zwei Magasins.
// ============================================================
import { wartetInSchlange, wortOderWartet } from "../../../lib/ehrlicheRueckmeldung.js";
import { tt } from "../../../i18n.js";
import { frage } from "../../../lib/frage.js";
import { uid } from "../../../lib/format.js";
import { DAYS, dateLabel, dayDate, isoDay, monthKey } from "../../../lib/dates.js";
import { maMeldungSenden } from "../../notifications/maMeldung.js"; import { absageGlockenIds } from "../../notifications/absageZurueck1124.js"; import { DOCH_KOPF } from "../../maHeute/tagesStand.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { durchfuehrungRepository } from "../../durchfuehrung/repository.js";
import { statusMelden as statusMeldenEcht, wartetText } from "../../antraege/checkinStatus.js"; import { nichtWarten } from "../../antraege/statusVorlegen1226.js"; import { anwesenZuerstLegen } from "./anwesenWarten1226.js";
import { checkinRef, schichtStartIso } from "../../antraege/logic.js"; import { abZeit } from "../../maHeute/logic.js";
import { lnLohnWirkungText, lnNachAbschlussText } from "../../ln/lnMonatSperre.js"; import { lnAuditFixAn } from "../../ln/auditFix1208.js";   // M3 GROS-3 n°2
import { dateiEntfernen } from "../../../lib/files.js"; import { anwesenGehoertZu } from "../../zeitbefund/adapter.js";   // AUDIT A1 : la présence suit la personne (lecture seule)
import { entfernenAnkuendigen } from "../../../lib/schrumpfRefus.js";
import { logEreignis } from "../../../lib/verlauf.js";
import { schreibFehlerText } from "../../../lib/storage.js"; import { readFromKarte, schalterAn } from "../../../data/backendFlag.js"; import { WARTET_TEXT, rueckmeldung } from "../../../lib/ehrlicheRueckmeldung.js";   // nuit 1121 (n°69) : les gestes LN lisent le verdict
import { fahrgemeinschaftenRepository, fgProblemRepository } from "../../fahrgemeinschaft/repository.js"; import { textTag } from "../../../lib/datumKlartext1121.js";   // n°211 (clé AUS)

const jetzt = () => new Date().toISOString();
/** MA-1 (23.12) : le jour d'une question se lit TT.MM.JJJJ, jamais « 2026-12-23 ». */
const tagDeutsch = (iso) => String(iso || "").replace(/^(\d{4})-(\d{2})-(\d{2}).*$/, "$3.$2.$1");

/** « ✋ Kann nicht — Einsatzleitung informieren » (PL-14). */
/** MA-1 (23.12, décision COORD4 sur délégation du Chef) : « Ich kann doch kommen » après une Absage. Un message de plus et sa cloche ; l'Absage reste
 *  dans le fil, sa cloche est retirée si le serveur le permet. Le plan ne bouge pas : la Einsatzleitung décide si un Ersatz est déjà là. */
export async function dochKommen({ e, dd, name, me, absage, setMsgs, toast }) {
  const tag = `${e.baustelle} · ${tt(DAYS[e.tag])}${dd ? " " + dateLabel(dd) : ""}`;
  const a = await frage({ titel: tt("Ich kann doch kommen"), text: tag, details: tt("Die Einsatzleitung liest es sofort. Hat sie schon Ersatz gefunden, meldet sie sich."), gefahr: false, okLabel: tt("Melden") });
  if (!a || (typeof a === "object" && !a.ok)) return;
  const m = { id: uid(), maId: me && me.id, name, from: "ma", topic: "allgemein", text: `${DOCH_KOPF}${tag}: ${tt("Ich kann doch kommen.")}`, ts: jetzt(), rd: false, rm: true };
  let urteil; try { urteil = await setMsgs((p) => [...(p || []), m]); } catch { urteil = false; }
  if (urteil === false) return toast(tt("NICHT gespeichert — bitte erneut tippen"), "err");
  const ok = await maMeldungSenden(notificationsRepository, "doch", { msgId: m.id, text: m.text });
  if (absage) { try { await notificationsRepository.zurueckziehenAlle(absageGlockenIds(absage)); } catch { /* la cloche reste : le message neuf dit le contraire */ } }
  if (wartetInSchlange("state:msgs")) return toast(tt("Kein Netz — deine Nachricht liegt auf dem Telefon und geht von allein raus. Ruf im Zweifel bitte an."), "warn");
  ok ? toast(tt("Gemeldet — die Einsatzleitung weiß, dass du kommen kannst")) : toast(tt("Im Chat gespeichert — Benachrichtigung nicht gesendet"), "warn");
}
export async function kannNicht({ e, dd, name, me, setMsgs, toast }, vorgabe = "") {
  const a = await frage({ titel: tt("Kann nicht — Einsatzleitung informieren"),
    text: `${e.baustelle} · ${tt(DAYS[e.tag])}${dd ? " " + dateLabel(dd) : ""}`,
    eingabe: { label: "Warum kannst du nicht? (geht an die Einsatzleitung)", pflicht: true, mehrzeilig: true, ...(vorgabe ? { vorgabe } : {}) },
    okLabel: tt(vorgabe ? "Erneut senden" : "Absagen") });
  if (!a || !a.ok) return;
  const m = { id: uid(), maId: me && me.id, name, from: "ma", topic: "allgemein",
    text: `✋ ABSAGE · ${e.baustelle} · ${tt(DAYS[e.tag])}${dd ? " " + dateLabel(dd) : ""}: ${a.text}`,
    ts: jetzt(), rd: false, rm: true };
  // PR-ma-c-04 : le verdict de l'écriture (App.jsx setMsgs : false = refusé, « NICHT gespeichert » déjà dit) décide de la cloche —
  // pas d'alerte vers un message qui n'est pas en base (règle de W1-f / dispoSenden).
  let urteil; try { urteil = await setMsgs((p) => [...(p || []), m]); } catch { urteil = false; }
  // M1.ba-01 (merge 33) : refusée → l'avis le dit et la boîte se rouvre avec le texte tapé (`eingabe.vorgabe`), pour renvoyer sans retaper.
  if (urteil === false) {
    toast(tt("Absage NICHT gespeichert — bitte erneut senden"), "err");
    return kannNicht({ e, dd, name, me, setMsgs, toast }, a.text || "");
  }
  const ok = await maMeldungSenden(notificationsRepository, "absage", { msgId: m.id, text: m.text, von: name });
  if (wartetInSchlange("state:msgs")) return toast(tt(ABSAGE_WARTET), "warn");   // MA-TELEFON 23.12 : « Absage gemeldet — plant um » alors que rien n'était parti
  ok ? toast(tt("Absage gemeldet — die Einsatzleitung plant um"))
    : toast(tt("Absage im Chat gespeichert — Benachrichtigung nicht gesendet"), "warn");
}

export const ABSAGE_WARTET = "Kein Netz — die Absage liegt auf deinem Telefon und geht von allein raus. Die Einsatzleitung weiß noch nichts: ruf bitte an.";
export const STANDORT_WARTET = "Kein Netz — dein Standort ist NICHT angekommen. Er geht raus, sobald Netz da ist. Im Notfall 112 anrufen.";
/** « 📍 Meinen Standort senden » (QM-04). */
export function standortSenden({ name, me, setMsgs, toast }) {
  if (typeof navigator === "undefined" || !navigator.geolocation) return toast(tt("Kein GPS verfügbar"), "warn");
  // PR-ma-c-03 : un geste = un Notfall-Standort. Verrou pendant la localisation et l'écriture (3 taps → 1 message, 3 cloches) ;
  // il lâche à la fin, sur erreur, et au plus tard après STANDORT_SPERRE_MS (localisation qui ne répond jamais).
  if (standortLaeuft && Date.now() - standortLaeuft < STANDORT_SPERRE_MS) return;
  standortLaeuft = Date.now();
  const frei = () => { standortLaeuft = 0; };
  navigator.geolocation.getCurrentPosition(async (pos) => {
    try {
      const url = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
      const m = { id: uid(), maId: me && me.id, name, from: "ma", topic: "problem",
        text: `🚨 NOTFALL-STANDORT von ${name}: ${url}`, ts: jetzt(), rd: false, rm: true };
      // PR-ma-c-04 : pas de cloche pour un message refusé (verdict de setMsgs : false = « NICHT gespeichert »).
      let urteil; try { urteil = await setMsgs((p) => [...(p || []), m]); } catch { urteil = false; }
      if (urteil === false) return toast(tt("Standort NICHT gespeichert — bitte erneut senden oder 112 anrufen"), "err");
      const ok = await maMeldungSenden(notificationsRepository, "notfall", { msgId: m.id, text: m.text, von: name });
      if (wartetInSchlange("state:msgs")) return toast(tt(STANDORT_WARTET), "err");   // MA-TELEFON 23.12 : jamais « gesendet » quand personne ne l'a reçu
      ok ? toast(tt("Standort an die Einsatzleitung gesendet"))
        : toast(tt("Standort im Chat gespeichert — Benachrichtigung nicht gesendet"), "warn");
    } finally { frei(); }
  }, () => { frei(); toast(tt("Standort nicht verfügbar"), "warn"); });
}
const STANDORT_SPERRE_MS = 60000;
let standortLaeuft = 0;   // PR-ma-c-03 : horodatage du geste en cours (0 = libre)

/** Ablehnen : der Grund ist Pflicht (wie SchichtBestaetigung). */
export async function ablehnen({ e, antworte }) {
  const a = await frage({ titel: tt("Schicht ablehnen?"), text: e.baustelle || "",
    eingabe: { label: tt("Grund (Pflicht)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Ablehnen") });
  if (!a || !a.ok) return;
  await antworte(e, "abgelehnt", a.text);
}

/** Präsenz des Tages (PR-02, D2) : state:anwesen + ma_checkin_status. */
export async function praesenz({ e, s, week, me, name, mutiereAnwesen, toast, statusMelden = statusMeldenEcht, anw = null }) { if (UNTERWEGS.has(e.id)) return; UNTERWEGS.add(e.id); try { await praesenzSenden({ e, s, week, me, name, mutiereAnwesen, toast, statusMelden, anw }); } finally { UNTERWEGS.delete(e.id); } }
/** HF11 (17.11.2026) : le même statut redonné garde sa première heure (le serveur fait de même : coalesce) ; sous `ma:status_ehrlich`, un Feierabend que le serveur refuse (« erst vor Ort melden ») n'entre plus dans state:anwesen. */ export const STATUS_EHRLICH_SCHALTER = "ma:status_ehrlich"; const UNTERWEGS = new Set(), ERST_VOR_ORT = "Bitte zuerst „vor Ort“ melden."; export const statusUhr = (ts) => { const d = ts ? new Date(ts) : null; return d && !Number.isNaN(d.getTime()) ? String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") : ""; }; const statusEhrlichAn = () => { try { return readFromKarte()[STATUS_EHRLICH_SCHALTER] === "ein"; } catch { return false; } };
async function praesenzSenden({ e, s, week, me, name, mutiereAnwesen, toast, statusMelden, anw }) { const schreibe = () => { const wert = { st: s, ts: (anw && anw.st === s && anw.ts) || jetzt(), name }; return anwesenZuerstLegen(e.id, wert, () => mutiereAnwesen(e.id, wert)).catch(() => {}); }, erstServer = s === "feierabend" && statusEhrlichAn() && !(nichtWarten() && anw && anw.st === "vorort" && anw.ts); if (!erstServer) schreibe();   // Z3 26.12 : mit bekannter Ankunft kann der Server « erst vor Ort » nicht sagen (sie geht mit) ; der Eintrag liegt sofort auf dem Gerät, sonst blieb nach einem Absturz « Vor Ort » stehen
  const dd = week && week.monday ? dayDate(week.monday, e.tag) : null;   // MA-TELEFON 24.12 : le jour de Berlin, sur tout téléphone
  let r;
  try {
    r = await statusMelden({ ref: checkinRef(week, e, me && me.id), status: s,
      startIso: dd && (e.von || abZeit(e.uhrzeit)) ? schichtStartIso(dd, e.von || abZeit(e.uhrzeit)) : null, baustelle: e.baustelle || null, ...(s === "feierabend" && anw && anw.st === "vorort" && anw.ts ? { vorOrtAm: anw.ts } : {}) });   // AUDIT2-1113 A2-ma-04 : « ab 09:00 » → 09:00 ; sans heure, rien n'est mesuré
  } catch (err) { r = { ok: false, fehler: err && err.message }; } if (erstServer && !(r && !r.ok && r.fehler === ERST_VOR_ORT)) schreibe();
  // MA-1 (23.12) : « Vor Ort » est déjà à l'écran (le Sakra l'a posé), le serveur n'a pas le sien : dire le geste qui manque.
  // D20 (MA-RECETTE) : l'arrivée notée par l'équipe part avec « Feierabend », à son heure ; un geste refusé reste sur le téléphone et se dit.
  if (r && r.wartet) return toast(tt(wartetText(r)));
  if (r && r.vorOrtAm) return toast(`${tt("Feierabend gemeldet. Vor Ort laut Team seit")} ${statusUhr(r.vorOrtAm)}.`);
  if (r && r.bleibt) return toast(`${tt("Dein Feierabend ist noch nicht angekommen und bleibt auf deinem Telefon.")} ${tt(r.fehler || "")}`.trim(), "warn");
  if (r && !r.ok && r.fehler !== "Demo") toast(tt(r.fehler === ERST_VOR_ORT && s === "feierabend" && anw && anw.st === "vorort" ? "„Vor Ort“ hat dein Team gemeldet. Tippe bitte einmal selbst auf „Vor Ort“, danach auf „Feierabend“." : r.fehler || "Status nicht gespeichert"), "warn"); }

/** AUDIT A1 (30.11.2026) : la présence de CETTE personne sur sa case — sous zeitbefund:anwesen_folgt_person_1121, l'entrée qui nomme l'ancien occupant d'un poste réattribué est tue (même règle que le Zeitbefund, `anwesenGehoertZu`) ; l'écho local d'une Meldung Sakra (`von: "sakra"`, que la relecture du serveur remplace) reste lu. */ export function anwesenVon(anwesen, e) { const roh = anwesen && e ? anwesen[e.id] : undefined; if (roh && typeof roh === "object" && roh.von === "sakra") return roh; return anwesenGehoertZu(roh, e) ? roh : undefined; }   /** Sakra meldet sein Team (PR-04) — gleiche Schlüssel wie die Präsenz-Kontrolle. */
export function sakraMelden({ e, k2, s, d, dd, week, name, anwesen, mutiereAnwesen, toast = null }) { /* AUDIT2-1113 A2-ma-10 : le refus de la Sakra-Meldung (Durchführung) se dit — state:anwesen le disait déjà (App) */ const nichtGespeichert = (err) => { if (err && err.message !== "Demo" && toast) toast(tt("Status nicht gespeichert"), "warn"); };
  const a2 = anwesenVon(anwesen, k2);   // AUDIT A1 : pas le motif ni le « vorher » de l'ancien occupant
  const vorher2 = (a2 && typeof a2 === "object") ? a2 : null;
  mutiereAnwesen(k2.id, { st: s, ts: jetzt(), name, von: "sakra",
    grund: (s === "abwesend" && vorher2 && vorher2.grund) || null },
  { heute: isoDay(new Date()), melderTeam: e.baustelle || "" }).catch(() => {});
  durchfuehrungRepository.sakraMeldung({ weekTag: week.tag, bi: e.block, d, pi: k2.pi,
    schichtDatum: dd ? isoDay(dd) : null, baustelle: e.baustelle,
    name: k2.name, melder: name, status: s, vorher: a2 })
    .catch((err) => { console.warn("[ma] Sakra-Meldung", err); nichtGespeichert(err); });
}

// M3 08.12 (ordre de la propriétaire) : le geste « digital erfasst ✓ » (lnDigital) est retiré — digital n'existe plus.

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
  let danach = false; try { danach = schalterAn("ln:entfernen_reihenfolge_1121") === true; } catch { /* carte illisible → AUS */ }   // nuit 1121 (n°74) : « an » → le fichier ne part qu'APRÈS la ligne acceptée ; AUS = l'ordre d'avant
  if (!danach) { try { if (rec.fileId && !bleibt.length) await dateiEntfernen(rec.fileId); } catch (err) { return toast(tt(schreibFehlerText(err)), "err"); } }
  entfernenAnkuendigen("state:ln", [...mitgehen, key]);
  const r = await rueckmeldung(setLnState((p) => { const nn = { ...(p || {}) }; mitgehen.forEach((k) => { delete nn[k]; }); delete nn[key]; return nn; }), "state:ln"); let streng = false; try { streng = schalterAn("ln:gesten_ehrlich_1121") === true; } catch { /* carte illisible → AUS */ } if (!r.ok && streng) return;   // W1-f : refusé → pas de « LN entfernt » (sans clé) ; la ligne de Verlauf ne se tait que sous la clé (AUS = comme avant)
  if (zu) logEreignis({ domaene: "ln", aktion: "ln_entfernt", akteur: name, ref: key, vorher: rec.st || null, nachher: null,
    details: { key, nachAbschluss: mk, vermerk: lnNachAbschlussText(mk) } });
  if (r.ok) toast(r.wartet ? tt(WARTET_TEXT) : zu ? `${tt("LN entfernt")} · ${tt(lnNachAbschlussText(mk))}` : tt("LN entfernt")); if (danach && r.ok && !r.wartet && rec.fileId && !bleibt.length) void Promise.resolve().then(() => dateiEntfernen(rec.fileId)).catch(() => { /* n°74 : en tâche de fond APRÈS la phrase ; échec ou dépôt muet → la ligne est partie, le fichier reste (fichier orphelin plutôt que ligne orpheline) */ });
}

// ---- Fahrgemeinschaft der Schicht : die Gesten von maHeute/components/SchichtFahrgemeinschaft.jsx,
// gleiche Portes (empfangBestaetigen, mitfahrtAbsagen, fgProblemRepository.melden), Grund Pflicht.
export async function fgKommen({ f, me, name, toast }) {
  try { await fahrgemeinschaftenRepository.empfangBestaetigen(f.fg.id, { maId: me && me.id, name }, name); toast && toast(tt(wortOderWartet("✓ Bestätigt — gute Fahrt!", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
  catch (e) { toast && toast(tt(e.message), "err"); }
}
export async function fgAbsagen({ f, me, name, toast }) {
  const a = await frage({ titel: tt("Nicht mitfahren?"), text: `${f.fg.baustelle || "—"} · ${tagDeutsch(f.fg.datum)}`,
    details: tt("Die Fahrgemeinschaft geht danach auf „Problem“ — die Schicht selbst bleibt bestehen."),
    eingabe: { label: tt("Warum kannst du nicht mitfahren? (Pflicht — die Planung organisiert neu)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Absagen") });
  if (!a || !a.ok || !String(a.text || "").trim()) return;
  try { await fahrgemeinschaftenRepository.mitfahrtAbsagen(f.fg.id, { maId: me && me.id, name }, a.text, name); toast && toast(tt(wortOderWartet("✓ Gemeldet — die Einsatzleitung organisiert neu", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
  catch (e) { toast && toast(tt(e.message), "err"); }
}
export async function fgProblem({ f, name, toast }) {
  const a = await frage({ titel: tt("Problem melden"), gefahr: false, text: `${f.fg.baustelle || "—"} · ${tagDeutsch(f.fg.datum)}`,
    eingabe: { label: tt("Was ist das Problem? (Verspätung, Treffpunkt, Fahrzeug …)"), pflicht: true, mehrzeilig: true }, okLabel: tt("Melden") });
  if (!a || !a.ok || !String(a.text || "").trim()) return;
  try { await fgProblemRepository.melden({ fgId: f.fg.id, typ: "sonstiges", text: `${name} (${f.fg.baustelle} ${textTag(f.fg.datum)}): ${a.text}` }, name); toast && toast(tt(wortOderWartet("✓ Gemeldet", ["state:fahrgemeinschaften", "state:fahrgemeinschaft_probleme"]))); }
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
