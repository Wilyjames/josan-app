// ZWILLING-SMART-1, 25.12.2026 (ordre du Chef : un Auftrag pour chaque bouton) — FÜNF KNÖPFE, DIE WILY NOCH NICHT KANNTE : Prüfung einer Aufgabe aufheben, Zusage eines Termins zurücknehmen, an fällige Aufgaben erinnern, Unterhaltung ins Archiv und zurück, mein Status.
// Jede Tür ist die des Bildschirms (Koordination, Aufgaben, Posteingang, Team), mit ihrem Recht und ihrem Grund. Die Karte zeigt, was gemeint ist ; geschrieben wird erst nach dem « Ja ».
import { txt, klein, nein, RUECKNAHME, stand, NICHT_GELESEN } from "../handelnBueroHilfe.js"; import { anzeigeTag } from "../../../lib/dates.js"; import { darfSchreiben } from "../../../lib/roles.js";
import { aufgabe, finde } from "./koord.js"; import { ich } from "./rest1225.js"; import { kurz } from "./projektHilfe.js";

const repo = async () => (await import("../../koordination/repository.js")).koordinationRepository, todo = async () => (await import("../../todo/repository.js")).todoRepository, chat = async () => (await import("../../chat/repository.js")).chatRepository;
const ANDERS = () => nein("geaendert", "Das wurde inzwischen geändert. Es wird nichts überschrieben."), FRAGE = /\?\s*$|^(?:bitte\s+)?(?:wer|wie\p{L}*|was|wann|wo|welche\p{L}*|ist|hat|haben|zeig\p{L}*|gibt)(?!\p{L})/iu;
const versuch = (tu) => async (a = {}) => { try { return (await tu(a)) || { ok: true }; } catch (e) { return nein("nicht_moeglich", txt(e && e.message)); } };

// ---- 1. Aufgaben -----------------------------------------------------------------------------------------------------------
async function pruefungLesen(o) {
  const bsp = "Zum Beispiel: Heb die Prüfung der Aufgabe „Schlüssel zählen“ auf: zwei Schlüssel fehlen", { darfPruefungAufheben } = await import("../../koordination/logic.js"), ich1 = o.kontext.drole, oh = { ...o, satz: o.satz.replace(/(?:^|\s)(?:prüfung|endabnahme)(?!\p{L})/giu, " ") };
  const r = await aufgabe(oh, (t) => t.status === "geprueft", bsp); if (!r.t) return r.zeilen && r.zeilen.length ? r : { halt: "Es gibt gerade keine geprüfte Aufgabe." }; const zeilen = [...r.zeilen, ["Grund", r.z.text || "fehlt"]];
  if (!darfPruefungAufheben(r.t, ich1)) return { halt: "Die Prüfung hebt nur auf, wer geprüft hat, oder die Geschäftsführung.", zeilen }; if (!r.z.text) return { halt: `Warum? ${bsp}`, zeilen };
  return { zeilen, offen: ["Die Aufgabe gilt danach als erledigt, aber nicht mehr als geprüft. Der Grund bleibt stehen."], schritt: { porte: "pruefungAufheben1225", args: { id: r.t.id, grund: r.z.text, profil: ich1 }, text: "Die Prüfung aufheben" } };
}
async function zusageLesen(o) {
  const bsp = "Zum Beispiel: Nimm die Zusage zum Termin der Aufgabe „Schlüssel zählen“ zurück: der Tag geht nicht", { darfOrganisationZuruecknehmen } = await import("../../koordination/logic.js"), ich1 = o.kontext.drole, oh = { ...o, satz: o.satz.replace(/(?:^|\s)(?:zusage|zugesagten?|termin\p{L}*|zurück(?:nehmen|ziehen)?)(?!\p{L})/giu, " ") };
  const r = await aufgabe(oh, (t) => t.organisationStatus === "akzeptiert", bsp); if (!r.t) return r.zeilen && r.zeilen.length ? r : { halt: "Bei keiner Aufgabe ist gerade ein Termin zugesagt." }; const zeilen = [...r.zeilen, ...(r.t.organisationDeadline ? [["Zugesagt", anzeigeTag(r.t.organisationDeadline)]] : []), ["Grund", r.z.text || "fehlt"]];
  if (!darfOrganisationZuruecknehmen(r.t, ich1)) return { halt: "Die Zusage nimmt nur zurück, wer die Aufgabe gegeben hat, oder die Geschäftsführung.", zeilen }; if (!r.z.text) return { halt: `Warum? ${bsp}`, zeilen };
  return { zeilen, offen: ["Der Termin ist danach wieder nur vorgeschlagen. Wer die Aufgabe hat, bekommt eine Nachricht."], schritt: { porte: "zusageZurueck1225", args: { id: r.t.id, grund: r.z.text, profil: ich1 }, text: "Die Zusage zurücknehmen" } };
}
async function mahnenLesen(o) {
  const s = o.lesen.koord ? await o.lesen.koord(o.kontext.drole) : null; if (!s) return { halt: "Die Aufgaben sind nicht gelesen. Es wird nichts gesendet." }; const { aufgabenErinnerungen } = await import("../../todo/aufgabe.js"), l = aufgabenErinnerungen(s.todos || [], o.jetzt); if (!l.length) return { halt: "Gerade ist keine Aufgabe fällig.", fertig: true };
  const namen = l.map((n) => txt(((s.todos || []).find((t) => t.id === n.aufgabeId) || {}).titel)).filter(Boolean), v = o.lesen.koordVorschau ? await o.lesen.koordVorschau(o.jetzt) : null; if (v && v.neu === 0) return { halt: "Heute ist schon an alle fälligen Aufgaben erinnert worden.", fertig: true, zeilen: [["Fällig", kurz(namen, 6)]] };
  return { zeilen: [["Fällige Aufgaben", kurz(namen, 6)], ["Erinnerungen", String(v ? v.neu : l.length)]], offen: ["Eine Erinnerung für jede Aufgabe und jeden Tag, an die Abteilung oder die Person, die sie hat."], schritt: { porte: "aufgabenErinnern1225", args: { profil: o.kontext.drole, schreibRechte: o.kontext.schreibRechte || null }, text: "An die fälligen Aufgaben erinnern" } };
}
// ---- 2. Posteingang ---------------------------------------------------------------------------------------------------------
async function archivLesen(o) {
  const zurueck = /zurück|wieder|aus\s+dem\s+archiv|öffne/iu.test(o.satz), bsp = zurueck ? "Zum Beispiel: Hol die Unterhaltung mit Max Muster aus dem Archiv" : "Zum Beispiel: Leg die Unterhaltung mit Max Muster ins Archiv", { abteilungGesteVerboten, abteilungGesteGrund } = await import("../../chat/abteilungGesten.js");
  const alle = await (o.lesen.posteingang ? o.lesen.posteingang(o.kontext) : null); if (!alle) return { halt: "Der Posteingang ist nicht gelesen. Es wird nichts geändert." }; const name = (f) => txt(f.maName || f.name || f.wer), wo = (f) => txt(f.abteilung && f.abteilung.label) || txt(f.abteilungName) || txt(f.abteilungLabel), l = alle.filter((f) => (zurueck ? f.archiviert : !f.archiviert) && name(f));
  if (!l.length) return { halt: zurueck ? "Im Archiv liegt keine Unterhaltung." : "Im Posteingang steht keine offene Unterhaltung." }; const s = ` ${klein(o.satz).replace(/[^\p{L}\s-]/gu, " ")} `, ganz = l.filter((f) => s.includes(` ${klein(name(f))} `)), t = ganz.length ? ganz : l.filter((f) => klein(name(f)).split(/\s+/u).some((w) => w.length > 2 && s.includes(` ${w} `)));
  if (t.length !== 1) return { halt: `${t.length ? "Mehrere Unterhaltungen passen." : "Welche Unterhaltung meinst du?"} ${bsp}`, zeilen: [[zurueck ? "Im Archiv" : "Offen", kurz((t.length ? t : l).map((f) => [name(f), wo(f)].filter(Boolean).join(", ")), 6)]] }; const f = t[0], zeilen = [["Unterhaltung mit", name(f)], ...(wo(f) ? [["Bei", wo(f)]] : []), ["Danach", zurueck ? "wieder im Posteingang" : "im Archiv"]];
  if (abteilungGesteVerboten(o.kontext.drole, f.konvId)) return { halt: `${abteilungGesteGrund(f.konvId).replace(/^Nur Ansicht — d/u, "D")}.`, zeilen };
  return { zeilen, offen: zurueck ? [] : ["Schreibt die Person wieder, steht die Unterhaltung von allein im Posteingang."], schritt: { porte: "unterhaltungArchiv1225", args: { konvId: f.konvId, hin: !zurueck, profil: o.kontext.drole }, text: zurueck ? "Die Unterhaltung wieder öffnen" : "Die Unterhaltung ins Archiv legen" } };
}
// ---- 3. mein Status -----------------------------------------------------------------------------------------------------------
const WEG = /(?:^|\s)(?:lösch\p{L}*|entfern\p{L}*|weg|raus|leer\p{L}*)(?!\p{L})|kein\p{L}*\s+status/iu, DAUER = [["stunde", /,?\s*(?:für\s+)?(?:eine|1)\s+stunde(?!\p{L})/iu, "1 Stunde"], ["offen", /,?\s*bis\s+ich\s+(?:es|ihn)\s+änder\p{L}*/iu, "bis du ihn änderst"], ["heute", /,?\s*(?:nur\s+)?(?:für\s+)?heute(?!\p{L})/iu, "bis heute Abend"]];
async function statusLesen(o) {
  const M = await import("../../dispoteam/modern.js"), [P, wer] = await Promise.all([stand("state:dispoprofiles", {}), ich()]); if (!P || P.gefallen) return { halt: NICHT_GELESEN }; if (!wer) return { halt: "Wily weiß gerade nicht, mit welchem Konto du angemeldet bist. Es wird nichts geändert." };
  const war = M.statusVon(P, { email: wer.email, id: wer.id }), bisher = ["Bisher", war ? M.statusZeile(war) : "kein Status"]; if (WEG.test(o.satz)) return war ? { zeilen: [bisher, ["Danach", "kein Status"]], schritt: { porte: "meinStatus1225", args: { status: null, war }, text: "Deinen Status löschen" } } : { halt: "Du hast gerade keinen Status.", fertig: true };
  let t = txt((/\sstatus(?:\s+(?:bitte\s+)?(?:auf|als|zu)|\s*:)\s*(.+)$/iu.exec(` ${o.satz}`) || [])[1]).replace(/[\s.!]+$/u, "").replace(/^[„“"»«]+|[“”"»«]+(?=,|$)/gu, ""); const d = DAUER.find(([, re]) => re.test(t)); if (d) t = txt(t.replace(d[1], " ")).replace(/[,\s]+$/u, "");
  if (!t) return { halt: "Welcher Status? Zum Beispiel: Setz meinen Status auf Im Termin, für eine Stunde", zeilen: [bisher] }; if (t.length > M.STATUS_MAX) return { halt: `Ein Status hat höchstens ${M.STATUS_MAX} Zeichen.`, zeilen: [bisher] };
  const fest = M.STATUS_SCHNELL.find((x) => klein(x.text).replace(/^(?:im|auf)\s+/u, "") === klein(t).replace(/^(?:im|in|auf)\s+(?:einem?\s+|der\s+)?/u, "")), text = fest ? fest.text : t[0].toUpperCase() + t.slice(1), dauer = d ? d[0] : "heute";
  return { zeilen: [bisher, ["Danach", text], ["Gilt", (d || DAUER[2])[2]]], offen: ["Alle im Team sehen ihn neben deinem Namen."], schritt: { porte: "meinStatus1225", args: { status: { text, emoji: fest ? fest.emoji : "", dauer }, war }, text: "Deinen Status setzen" } };
}
const statusTun = async (status) => { const [{ dispoRpc }, M, { DEMO }] = await Promise.all([import("../../dispoteam/nachrichtenRepository.js"), import("../../dispoteam/modern.js"), import("../../../lib/storage.js")]), wer = await ich(); if (!wer) return nein("ohne_konto", "Wily weiß gerade nicht, mit welchem Konto du angemeldet bist."); if (DEMO) return nein("demo", "In der Demo gibt es kein Konto mit einem Status."); await M.meinStatusSpeichern({ dispoProfiles: {}, ich: wer, status, schreiben: null, rpc: dispoRpc }); return { ok: true }; };

const darfKoord = (k) => { try { return !!k && !!k.drole && darfSchreiben("koordination", k.drole, k.schreibRechte || undefined); } catch { return false; } };
const g = (id, titel, ansichten, re, lesen, passt = () => true, recht = null) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten, recht, re, passt: (s, w, k) => !FRAGE.test(s) && passt(s, w, k), lesen }), AUFG = "(?:aufgabe|to-?do)";
export const KNOPF1225_GESTEN = Object.freeze([
  g("pruefung_auf", "Prüfung einer Aufgabe aufheben", ["todos"], new RegExp(`^(?:bitte\\s+)?(?:heb|nimm|zieh)\\p{L}*\\s.*(?:prüfung|endabnahme)(?!\\p{L}).*\\b${AUFG}(?!\\p{L})`, "iu"), pruefungLesen, (s) => /(?:^|\s)(?:auf|zurück)(?!\p{L})/iu.test(s.split(/:\s/u)[0])),
  g("termin_zurueck", "Zusage zum Termin zurücknehmen", ["todos"], new RegExp(`^(?:bitte\\s+)?(?:nimm|zieh)\\p{L}*\\s.*(?:zusage|termin)(?!\\p{L}).*\\b${AUFG}(?!\\p{L}).*\\szurück(?!\\p{L})`, "iu"), zusageLesen),
  g("aufgaben_mahnen", "An fällige Aufgaben erinnern", ["todos"], /^(?:bitte\s+)?(?:erinnere?|mahne?)\s+(?:alle|jeden)\s.*(?:fällig\p{L}*|überfällig\p{L}*|offenen?)\s+aufgaben(?!\p{L})/iu, mahnenLesen, (s, w, k) => darfKoord(k)),
  g("chat_archiv", "Unterhaltung im Archiv", ["msgs"], /^(?:bitte\s+)?(?:leg|hol|öffne|archivier|nimm)\p{L}*\s.*(?:unterhaltung|gespräch|chat)(?!\p{L})/iu, archivLesen, (s) => /archiv/iu.test(s) || /^(?:bitte\s+)?hol\p{L}*\s.*zurück/iu.test(s)),
  g("mein_status", "Mein Status", ["msgs"], /(?:^|\s)mein(?:en|e|em)?\s+status(?!\p{L})/iu, statusLesen, (s) => /^(?:bitte\s+)?(?:setz|stell|änder|lösch|entfern|mach|trag)\p{L}*\s/iu.test(s) && !/bestellung|antrag/iu.test(s)),
]);
/** Was die Karten lesen ; `null` : nicht gelesen. */
export const KNOPF1225_LESEN = Object.freeze({
  koordVorschau: async (jetzt) => { try { return await (await todo()).aufgabeErinnerungenVorschau({ now: new Date(jetzt) }); } catch { return null; } },
  posteingang: async (k) => { try { const wer = await ich(); return await (await chat()).abteilungPosteingang({ drole: k.drole, michId: (wer && wer.id) || null }); } catch { return null; } },
});
export const knopf1225Tueren = () => ({
  pruefungAufheben1225: versuch(async ({ id, grund, profil }) => { await (await repo()).todoPruefungAufheben({ id, wer: profil, grund }); }),
  pruefungAufheben1225Zurueck: versuch(async ({ id, profil, von }) => { const t = await finde("todos", id); if (!t || t.status !== "erledigt") return ANDERS(); await (await repo()).todoStatus({ id, status: "geprueft", wer: von, rolle: profil, grund: RUECKNAHME }); return null; }),
  zusageZurueck1225: versuch(async ({ id, grund, profil }) => { await (await repo()).todoOrganisationZurueckziehen({ id, wer: profil, grund }); }),
  zusageZurueck1225Zurueck: versuch(async ({ id }) => { const t = await finde("todos", id); if (!t || t.organisationStatus !== "vorgeschlagen") return ANDERS(); await (await repo()).todoOrganisationAkzeptieren({ id }); return null; }),
  aufgabenErinnern1225: versuch(async ({ profil, schreibRechte, von }) => { const r = await (await todo()).aufgabeErinnerungenSenden({ drole: profil, akteur: von, schreibRechte }); return r && r.neu ? null : nein("nichts", "Es ging keine Erinnerung hinaus. Heute ist schon erinnert worden."); }),
  unterhaltungArchiv1225: versuch(async ({ konvId, hin, profil, von }) => archivTun(konvId, hin, profil, von)), unterhaltungArchiv1225Zurueck: versuch(async ({ konvId, hin, profil, von }) => archivTun(konvId, !hin, profil, von)),
  meinStatus1225: versuch(async ({ status }) => statusTun(status ? (await import("../../dispoteam/modern.js")).statusBauen(status) : null)), meinStatus1225Zurueck: versuch(async ({ war }) => statusTun(war || null)),
});
const archivTun = async (konvId, hin, drole, akteur) => { const r = await (await chat())[hin ? "archivieren" : "reaktivieren"](konvId, { akteur, drole }); return r && r.schon ? ANDERS() : r && (r.nurAnsicht || r.fehler) ? nein("nicht_moeglich", "Das kann nur die Abteilung, der die Unterhaltung gehört.") : null; };
