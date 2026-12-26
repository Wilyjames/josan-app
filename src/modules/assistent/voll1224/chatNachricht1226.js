// ZWILLING-SMART-1, 26.12.2026 (ordre du Chef : un Auftrag pour chaque bouton) — VIER KNÖPFE IM TEAM : die eigene letzte Nachricht ändern, eine Datei in einen Chat senden, einen Chat anheften oder zu den Favoriten nehmen, eine Nachricht im Ganzen Team anheften.
// Jede Tür ist die des Bildschirms (dispoteam/komm, chat/teamAnhang1225.js), mit derselben Frist, denselben Grenzen und demselben Recht. Wer was darf, entscheidet der Server ; die Karte sagt es vor dem « Ja ».
import { GLEICH_WAHL } from "../handelnBueroHilfe.js";
import { txt, klein, nein, maVon } from "../handelnBueroHilfe.js"; import { rechtOderStandard } from "../../../lib/rechteSpeicher.js"; import { gemeint, personen, gruppenFehler as versuch } from "./chatGruppen1225.js"; import { ich } from "./rest1225.js";
const B = () => import("../../dispoteam/komm/nachrichtBearbeiten.js"), TEAM = async () => (await import("../../dispoteam/gruppe.js")), kopfText = (s) => { const m = /^(.*?):\s+(\S[\s\S]*)$/u.exec(txt(s)); return m ? { kopf: m[1], text: txt(m[2]) } : { kopf: txt(s), text: "" }; }, oben = (s) => txt(s).replace(/^\p{Ll}/u, (c) => c.toUpperCase()), knapp = (t) => { const s = txt(t).replace(/\s+/gu, " "); return s.length > 140 ? `${s.slice(0, 137)} …` : s; };
const uhr = (ts) => new Date(ts).toLocaleString("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }), IM_TEAM = /(?:^|\s)(?:ganze[nms]?\s+team|dispo-?team|team(?:-?chat)?)(?!\p{L})/iu, AN_ALLE = /alle\s+mitarbeiter|an\s+alle(?!\p{L})/iu, GRUPPE = /(?:^|\s)(?:chat-?)?(?:\p{L}+-?)?gruppe(?!\p{L})/iu;
const UNGELESEN = { halt: "Die Nachrichten sind gerade nicht gelesen. Es wird nichts geändert." };

/** Meine Nachrichten eines Chats, die jüngste zuletzt : { quelle, ort, l } ; `null` : nicht gelesen. */
async function teamNachrichten() { const p = await ich(), r = p ? await (await TEAM()).dispoGruppeRepository.lesen(p) : null; if (!r) return null; const K = [p.id, p.email].map(klein).filter(Boolean); return r.nachrichten.map((m) => ({ ...m, mein: K.includes(klein(m.fromId)) || K.includes(klein(m.from)) })); }
const lesen = { team: async (o) => ({ quelle: "dispo_gruppe", ort: "Ganzes Team", l: o.lesen.chatTeam ? await o.lesen.chatTeam() : null }), alle: async (o) => ({ quelle: "alle", ort: "Alle Mitarbeiter", l: o.lesen.chatAlle ? await o.lesen.chatAlle() : null }), gruppe: async (o, g) => { const v = o.lesen.chatGruppe ? await o.lesen.chatGruppe(g.id) : null; return { quelle: "gruppe", ort: `Gruppe „${txt(g.name)}“`, l: v ? v.nachrichten || [] : null }; } };

async function aendernLesen(o) {
  const { kopf, text } = kopfText(o.satz), F = await B(), jetzt = o.jetzt.getTime(), bsp = "Zum Beispiel: Ändere meine letzte Nachricht im Team in: Treffpunkt ist um 7 Uhr"; let Q;
  if (GRUPPE.test(kopf)) { const r = await gemeint(o, kopf.replace(/\s+(?:in|auf|zu)$/iu, "")); if (!r.g) return r; Q = [await lesen.gruppe(o, r.g)]; }
  else if (AN_ALLE.test(kopf)) Q = [await lesen.alle(o)]; else if (IM_TEAM.test(kopf)) Q = [await lesen.team(o)];
  else { const G = o.lesen.chatGruppen ? await o.lesen.chatGruppen() : null; Q = await Promise.all([lesen.team(o), lesen.alle(o), ...((G && G.gruppen) || []).slice(0, 12).map((g) => lesen.gruppe(o, g))]); }
  if (Q.every((q) => !q.l)) return UNGELESEN; const alle = Q.flatMap((q) => (q.l || []).filter((m) => m && m.mein && !m.zurueckgezogen && !m.zurueckgezogen_am && F.sendeZeit(m) != null && F.sendeZeit(m) <= jetzt + 60000).map((m) => ({ m, q }))).sort((a, b) => F.sendeZeit(b.m) - F.sendeZeit(a.m)), da = alle[0];
  if (!da) return { halt: `${Q.length === 1 ? `In „${Q[0].ort.replace(/[„“]/gu, "")}“ steht` : "Im Team, bei allen Mitarbeitern und in deinen Gruppen steht"} keine Nachricht von dir. Nachrichten an eine einzelne Person lassen sich in der App nicht ändern.` };
  const alt = F.textVon(da.m), zeilen = [["Chat", da.q.ort], ["Gesendet", `${uhr(F.sendeZeit(da.m))} Uhr`], ["Jetzt steht da", knapp(alt) || "kein Text"]]; if (!F.bearbeitbar(da.m, { mein: true, jetzt })) return { halt: F.sendeZeit(da.m) < jetzt - F.FRIST_MS ? "Ändern geht nur in den ersten 15 Minuten nach dem Senden. Du kannst eine neue Nachricht schreiben." : "Diese Nachricht lässt sich nicht ändern. Das geht nur bei einem Text.", zeilen };
  const neu = oben(text); if (!neu) return { halt: `Wie soll sie heißen? ${bsp}`, zeilen }; if (!F.textGueltig(da.q.quelle, neu)) return { halt: "Der Text ist zu lang.", zeilen: [...zeilen.slice(0, 2)] }; if (neu === txt(alt)) return { halt: "So steht es schon da.", zeilen, fertig: true };
  return { zeilen: [...zeilen, ["Danach", neu]], offen: ["Alle im Chat sehen den neuen Text und das Wort „Bearbeitet“.", "Zurücknehmen kannst du es nur in den ersten 15 Minuten nach dem Senden."], schritt: { porte: "nachrichtAendern1226", args: { quelle: da.q.quelle, id: da.m.id, text: neu, war: alt }, text: "Deine Nachricht ändern" } };
}

/** Der gemeinte Chat in der Liste des Teams : { zeile, name } oder { halt }. */
async function chatGemeint(o) {
  if (GRUPPE.test(o.satz)) { const r = await gemeint(o, kopfText(o.satz).kopf.replace(/\s+(?:an|auf|in\s+die\s+favoriten|zu\s+den\s+favoriten|aus\s+den\s+favoriten)(?:\s+(?:auf|hinzu|heraus|raus))?[.!]*$/iu, "")); return r.g ? { zeile: `g:${r.g.id}`, name: `Gruppe „${txt(r.g.name)}“` } : r; }
  if (IM_TEAM.test(o.satz)) return { fest: "Das Ganze Team" }; if (AN_ALLE.test(o.satz)) return { fest: "„Alle Mitarbeiter“" }; const T = o.lesen.chatTeamLeute ? await o.lesen.chatTeamLeute() : null; if (!T) return { halt: "Die Chats sind gerade nicht gelesen. Es wird nichts geändert." };
  const dispo = T.filter((x) => txt(x.email)).map((x) => ({ id: `dm:${txt(x.email)}`, name: x.name })), da = new Set(dispo.map((x) => klein(x.name))), leute = maVon(o.welt).filter((m) => m && txt(m.id) && m.aktiv !== false && !da.has(klein(m.name))).map((m) => ({ id: `ma:${txt(m.id)}`, name: m.name })), p = personen(o.satz, [...dispo, ...leute]);
  return p.l.length === 1 && !p.mehr.length ? { zeile: p.l[0].id, name: `Chat mit ${txt(p.l[0].name)}` } : { halt: p.mehr.length ? `Wen meinst du? ${p.mehr.join(" · ")}` : p.l.length ? "Nenn bitte einen Chat nach dem anderen." : "Welcher Chat? Zum Beispiel: Hefte den Chat mit Max Muster an" };
}
async function merkenLesen(o) {
  const fav = /favorit/iu.test(o.satz), an = fav ? !/(?:^|\s)(?:aus|entfern\p{L}*|raus|heraus|weg)(?!\p{L})/iu.test(o.satz) : !/^(?:bitte\s+)?(?:löse?|lös|mach)(?!\p{L})/iu.test(o.satz), M = await import("../../dispoteam/komm/chatMerker.js"), c = await chatGemeint(o); if (c.halt) return c; if (c.fest) return { halt: `${c.fest} steht immer oben. Das lässt sich nicht ändern.` };
  const m = o.lesen.chatMerkerStand ? await o.lesen.chatMerkerStand() : null, zeilen = [["Chat", c.name]]; if (!m) return { halt: "Deine Chats sind gerade nicht gelesen. Es wird nichts geändert.", zeilen }; const st = m.get(c.zeile) || {}, ist = fav ? !!st.favorit : !!st.angeheftet_am; if (ist === an) return { halt: fav ? (an ? "Dieser Chat ist schon bei deinen Favoriten." : "Dieser Chat ist nicht bei deinen Favoriten.") : an ? "Dieser Chat ist schon angeheftet." : "Dieser Chat ist nicht angeheftet.", zeilen, fertig: true };
  if (!fav && an && M.angeheftetZahl(m) >= M.MAX_ANGEHEFTET) return { halt: `Mehr als ${M.MAX_ANGEHEFTET} Chats lassen sich nicht anheften. Löse zuerst einen anderen.`, zeilen };
  return { zeilen: [...zeilen, ["Danach", fav ? (an ? "bei deinen Favoriten" : "nicht mehr bei deinen Favoriten") : an ? "oben in deiner Liste" : "wieder nach der Zeit sortiert"]], offen: ["Das siehst nur du."], schritt: { porte: "chatMerken1226", args: { zeile: c.zeile, art: fav ? "favorit" : "anheften", an }, text: fav ? (an ? "Den Chat zu deinen Favoriten nehmen" : "Den Chat aus deinen Favoriten nehmen") : an ? "Den Chat anheften" : "Den Chat lösen" } };
}

/** Die Nachricht im Ganzen Team, die angeheftet oder gelöst wird : nach ihrem Text, sonst die jüngste. */
async function heftenLesen(o) {
  const an = !/^(?:bitte\s+)?löse?(?!\p{L})/iu.test(o.satz); if (!rechtOderStandard("schreiben.chat_anheften", o.kontext.drole, ["master", "chefin", "teamleiter"])) return { halt: "Eine Nachricht für alle anheften dürfen Geschäftsführung, Teamleiter und Administrator. Einen ganzen Chat kannst du für dich anheften." };
  const l = o.lesen.chatTeam ? await o.lesen.chatTeam() : null, oben0 = o.lesen.chatAngeheftet ? await o.lesen.chatAngeheftet() : null; if (!l || !Array.isArray(oben0)) return UNGELESEN; const drin = new Set(oben0.filter((x) => x && x.quelle === "gruppe").map((x) => x.id)), wort = klein(kopfText(o.satz).text), wahl = l.filter((m) => txt(m.text) && (an || drin.has(m.id)) && (!wort || klein(m.text).includes(wort)) && (!/(?:^|\s)meine(?!\p{L})/iu.test(o.satz) || m.mein)), m = wahl.at(-1);
  if (!m) return { halt: an ? (wort ? "Im Ganzen Team steht keine Nachricht mit diesen Worten." : "Im Ganzen Team steht noch keine Nachricht.") : "Im Ganzen Team ist keine Nachricht angeheftet." }; const zeilen = [["Chat", "Ganzes Team"], ["Von", m.mein ? "dir" : txt(m.fromName) || "Team"], ["Nachricht", knapp(m.text)]]; if (an && drin.has(m.id)) return { halt: "Diese Nachricht ist schon angeheftet.", zeilen, fertig: true };
  return { zeilen, offen: [an ? "Sie steht danach für das ganze Dispo-Team oben im Chat." : "Sie steht danach für niemanden mehr oben. Im Chat bleibt sie stehen."], schritt: { porte: "nachrichtHeften1226", args: { id: m.id, an }, text: an ? "Die Nachricht anheften" : "Die Nachricht lösen" } };
}

const NUMMER = new Map();   // was erst nach dem Ja gewählt wird, steht danach mit seinem Namen da (AuftragKarte.jsx)
async function dateiLesen(o) {
  const { kopf, text } = kopfText(o.satz), foto = !/dokument|datei|pdf|unterlage/iu.test(kopf), was = foto ? "Foto" : "Datei"; let ort, name; if (GRUPPE.test(kopf)) { const r = await gemeint(o, kopf); if (!r.g) return r; ort = `gruppe:${r.g.id}`; name = `Gruppe „${txt(r.g.name)}“`; } else { if (!(o.lesen.chatTeam ? await o.lesen.chatTeam() : null)) return UNGELESEN; ort = "dispo"; name = "Ganzes Team"; }
  const k = `${ort}|${text}|${foto}`; if (!NUMMER.has(k)) { const { neueGruppenNachrichtId } = await import("../../chat/gruppen.js"); NUMMER.set(k, neueGruppenNachrichtId()); }
  return { zeilen: [["Chat", name], [was, GLEICH_WAHL], ...(text ? [["Text dazu", oben(text)]] : [])], offen: ["Alle im Chat sehen es unter deinem Namen."], schritt: { porte: "chatDatei1226", args: { ort, name, nid: NUMMER.get(k), text: oben(text), foto, merke: k }, text: `${foto ? "Das Foto" : "Die Datei"} senden` } };
}

/** Ein Text in das Ganze Team : dieselbe Tür wie das Feld im Team, und derselbe Rückweg wie für ein Foto. */
async function teamSchreibenLesen(o) {
  const t = oben(txt(kopfText(o.satz).text).replace(/^(?:das\s+)?ganze\s+team$/iu, "")); if (!t) return { halt: "Was soll ich schreiben? Zum Beispiel: Schreib in das Ganze Team: Treffpunkt ist um 6 Uhr" }; const l = o.lesen.chatTeam ? await o.lesen.chatTeam() : null; if (!l) return UNGELESEN;
  const k = `dispo|${t}|text`; if (!NUMMER.has(k)) { const { neueGruppenNachrichtId } = await import("../../chat/gruppen.js"); NUMMER.set(k, neueGruppenNachrichtId()); }
  return { zeilen: [["Chat", "Ganzes Team"], ["Text", t]], offen: ["Alle im Dispo-Team lesen es unter deinem Namen."], schritt: { porte: "teamSchreiben1226", args: { ort: "dispo", nid: NUMMER.get(k), text: t, merke: k }, text: "In das Ganze Team schreiben" } };
}
const g = (id, titel, re, lesenG, passt = () => true) => ({ id, titel, auftrag: "aufgabe-zuweisen", ansichten: ["msgs"], recht: null, re, passt: (s) => !/\?\s*$/u.test(s) && passt(s), lesen: lesenG });
export const CHATNACHRICHT_GESTEN = Object.freeze([
  g("nachricht_aendern", "Eigene Nachricht ändern", /^(?:bitte\s+)?(?:änder|korrigier|bearbeit|verbesser)\p{L}*\s+meine\s+(?:letzte\s+)?nachricht(?!\p{L})/iu, aendernLesen),
  g("nachricht_heften", "Nachricht im Team anheften", /^(?:bitte\s+)?(?:hefte?\s.*nachricht\s.*an[.!]*(?::\s.*)?$|hefte?\s.*nachricht\s.*an:\s|löse?\s.*nachricht\s.*(?:team|chat))/iu, heftenLesen),
  g("chat_merken", "Chat einordnen", /^(?:bitte\s+)?(?:(?:hefte?|löse?)\s+(?:den|die)\s+(?:chat|unterhaltung|gruppe|chat-?gruppe)(?!\p{L})|nimm\s.*(?:chat|unterhaltung|gruppe)\s.*favoriten)/iu, merkenLesen, (s) => !/nachricht/iu.test(s)),
  g("team_schreiben", "In das Ganze Team schreiben", /^(?:bitte\s+)?schreib\p{L}*\s+in\s+das\s+ganze\s+team(?::\s|\s*$)/iu, teamSchreibenLesen),
  g("chat_datei", "In den Chat senden", /^(?:bitte\s+)?schick\s+(?:ein|eine|das|die)\s+(?:foto|bild|datei|dokument|pdf)\s+in\s+(?:die|das)\s+(?:gruppe|ganze\s+team|team)(?!\p{L})/iu, dateiLesen),
]);

const still = async (tu) => { try { return await tu(); } catch { return null; } };
export const CHATNACHRICHT_LESEN = Object.freeze({
  chatTeam: () => still(teamNachrichten), chatTeamLeute: () => still(async () => { const p = await ich(), r = p ? await (await TEAM()).dispoGruppeRepository.lesen(p) : null; return r ? r.mitglieder.filter((m) => klein(m.email) !== klein(p.email) && (!p.id || m.id !== p.id)) : null; }),
  chatAlle: () => still(async () => { const r = await (await import("../../chat/teamRechte.js")).teamServer.alleLesen(null); return r && Array.isArray(r.nachrichten) ? r.nachrichten : null; }),
  chatMerkerStand: () => still(async () => (await import("../../dispoteam/komm/chatMerker.js")).chatMerker.lesen()), chatAngeheftet: () => still(async () => (await import("../../dispoteam/kommServer.js")).kommServer.angeheftetLesen()),
});

const aendern = async (quelle, id, text) => { const F = await B(); try { await F.nachrichtBearbeiten.setzen(quelle, id, text); return { ok: true }; } catch (e) { return nein("nicht_moeglich", `${F.bearbeitenFehler(e)}. Es ist nichts geändert.`); } };
const merken = versuch(async ({ zeile, art, an }) => { await (await import("../../dispoteam/komm/chatMerker.js")).chatMerker.setzen(zeile, art, an); return null; }), heften = versuch(async ({ id, an }) => { await (await import("../../dispoteam/kommServer.js")).kommServer.anheften("gruppe", id, an); return null; });
const nehmen = async (p) => (await import("./FotoNehmen1225.jsx")).fotoNehmen(p);
export const chatNachrichtTueren = ({ holen = nehmen } = {}) => ({
  nachrichtAendern1226: ({ quelle, id, text } = {}) => aendern(quelle, id, text), nachrichtAendern1226Zurueck: ({ quelle, id, war } = {}) => aendern(quelle, id, war),
  chatMerken1226: merken, chatMerken1226Zurueck: (a = {}) => merken({ ...a, an: !a.an }), nachrichtHeften1226: heften, nachrichtHeften1226Zurueck: (a = {}) => heften({ ...a, an: !a.an }),
  chatDatei1226: async ({ ort, name, nid, text, foto, merke } = {}) => {
    const l = await holen({ titel: `${foto ? "Foto" : "Datei"} für ${name}`, text: foto ? "Nimm ein Foto auf oder wähl eins aus. Alle im Chat sehen es." : "Wähl die Datei aus. Alle im Chat sehen sie.", okLabel: "Senden", accept: foto ? "image/*" : "image/*,application/pdf,.pdf,.docx,.xlsx" }); if (!l || !l[0]) return nein("nicht_bestaetigt", "Nichts gewählt. Es wurde nichts gesendet.");
    const A = await import("../../chat/teamAnhang1225.js"), t = text || A.textFuerDatei(l[0]), T = await TEAM(), wer = ort === "dispo" ? await ich() : null;
    try { if (ort === "dispo") await A.anhangSenden(ort, nid, T.gruppeInhalt({ text: t }), l[0], () => T.dispoGruppeRepository.senden(wer, nid, { text: t })); else { const { gruppenServer } = await import("../../chat/gruppen.js"); await A.anhangSenden(ort, nid, { text: t }, l[0], () => gruppenServer.senden(ort.slice(7), nid, t, false)); } NUMMER.delete(merke); return { ok: true, zeilen: { [foto ? "Foto" : "Datei"]: txt(l[0].name) || "gesendet" } }; }
    catch (e) { return nein("nicht_moeglich", A.anhangFehlerText(e) || (e && e.code === "42501" ? "In diesen Chat darfst du nicht schreiben." : "Das ging gerade nicht. Es ist nichts gesendet.")); }
  },
  teamSchreiben1226: async ({ nid, text, merke } = {}) => { const T = await TEAM(), wer = await ich(); if (!wer) return nein("nicht_moeglich", "Das ging gerade nicht. Es ist nichts gesendet."); try { await T.dispoGruppeRepository.senden(wer, nid, { text }); NUMMER.delete(merke); return { ok: true }; } catch (e) { return nein("nicht_moeglich", e && e.code === "42501" ? "In diesen Chat darfst du nicht schreiben." : "Das ging gerade nicht. Es ist nichts gesendet."); } },
  chatDatei1226Zurueck: versuch(async ({ ort, nid }, s) => { if (ort === "dispo") await (await TEAM()).dispoGruppeRepository.zurueckziehen(await ich(), nid); else await s.zurueckziehen(nid); return null; }),
  teamSchreiben1226Zurueck: versuch(async ({ nid }) => { await (await TEAM()).dispoGruppeRepository.zurueckziehen(await ich(), nid); return null; }),
});
