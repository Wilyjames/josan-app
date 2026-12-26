// ============================================================
//  JOSAN HANDELN 12b (24.12.2026) — LA SUITE DES ORDRES DU MITARBEITER : Vorschuss, Schichttausch, un mot à la Disposition (« ich komme später »
//  compris), une demande libre au Teamleiter (Handschuhe, Arbeitskleidung). Toujours pour SOI. `lesen` n'écrit rien ; portes : ma2Tueren.js.
//  Un Vorschuss et un message envoyés ne se reprennent pas : la carte le dit avant le « Ja ».
// ============================================================
import { euro } from "../../../lib/format.js"; import { txt, klein, rufNeu, periodeLesen } from "../handelnBueroHilfe.js"; import { ab } from "./wortAnfang1225.js"; import { zahlen } from "./klartextWorte.js"; import { ausNebensatz } from "../ausNebensatz1225.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js"; import { berlinTag } from "../../../lib/dates.js";

export const MA2_TUER = Object.freeze({ VORSCHUSS: "maVorschuss", TAUSCH: "maTausch", NACHRICHT: "maNachricht", ANLIEGEN: "maAnliegen" });
const ohneProfil = { halt: "Dein Profil lädt gerade nicht. Es wird nichts gesendet." };
const satz1 = (t) => { const s = txt(t).replace(/[\s.!]+$/u, ""); return s ? `${s[0].toUpperCase()}${s.slice(1)}${/\?$/u.test(s) ? "" : "."}` : ""; };
const nachPunkt = (s) => { const i = s.search(/:\s/u); return i > 0 ? txt(s.slice(i + 1)) : ""; };
/** Le motif : après « : », ou derrière « weil » / « wegen ». */
const grundIm = (s) => nachPunkt(s) || txt((/\b(?:weil|wegen|denn)\b.*$/iu.exec(s) || [""])[0]).replace(/[.!]+$/u, "");

// ---- 1. Vorschuss -------------------------------------------------------------------------
/** « könnts ihr mir fünfhundert vorstrecken » : die Zahl ist der Betrag, auch ohne « Euro » (Z0 26.12). Tage, Uhrzeiten und Autos sind keiner. */
const GELD_NACKT = /(\d{2,5})(?:,(\d{1,2}))?(?=\s+(?:vorstreck|vorschie|vorschuss|vorab|leih|geb|auszahl|im\s+voraus))/iu, geldNackt = ab(GELD_NACKT, /(?:[\d.,:]|(?:^|\s)(?:am|um|bis|kw|vor|seit)\s)$/iu);
async function vorschussLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const m = /(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:,(\d{1,2}))?\s*(?:€|euro|eur)(?![a-zäöü])/iu.exec(o.satz) || /\bvorschuss\s+(?:von|über)\s+(\d{1,5})(?:,(\d{1,2}))?\b/iu.exec(o.satz) || geldNackt.exec(zahlen(txt(o.satz)));
  const betrag = m ? Number(`${m[1].replace(/\./g, "")}.${m[2] || "0"}`) : null, grund = grundIm(o.satz.replace(m ? m[0] : "", " ")); const zeilen = [["Antrag", "Vorschuss"], ["Betrag", betrag ? euro(betrag) : "fehlt"], ...(grund ? [["Grund", grund]] : [])];
  if (!betrag) return { halt: "Wie viel brauchst du? Zum Beispiel: Ich brauche einen Vorschuss von 200 Euro", zeilen };
  return { zeilen, offen: ["Ein gesendeter Vorschuss-Antrag lässt sich hier nicht zurückholen."], schritt: { porte: MA2_TUER.VORSCHUSS, args: { betrag, grund, ruf: rufNeu() }, text: "Den Antrag senden; Verwaltung und Lohn entscheiden" } };
}

// ---- 2. échanger une Schicht ----------------------------------------------------------------
async function tauschLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; if (!Array.isArray(M.weeks) || !Array.isArray(M.stamm)) return { halt: "Dein Plan lädt gerade nicht. Es wird nichts gesendet." };
  const { tauschSchichten } = await o.lesen.maTauschSchichten(); const alle = tauschSchichten({ weeks: M.weeks, me: { id: M.maId, name: M.name }, heute: berlinTag(o.jetzt) }), grund = grundIm(o.satz), kopf = o.satz.replace(/(?::\s|\b(?:weil|wegen|denn)\b).*$/iu, " ");
  const wann = periodeLesen(kopf, o.jetzt), am = wann ? alle.filter((x) => x.datum >= wann.von && x.datum <= wann.bis) : alle, ort = am.filter((x) => klein(kopf).includes(klein(x.baustelle))), l = ort.length ? ort : am;
  const kollegen = baustellenPersonal(M.stamm).filter((m) => txt(m.id) !== txt(M.maId)), P = personenImSatz(kopf, kollegen), wer = P.personen.length === 1 ? P.personen[0] : null; const s = l.length === 1 ? l[0] : null;
  const zeilen = [["Schicht", s ? s.label : "fehlt"], ["Tauschen mit", wer ? wer.name : "fehlt"], ["Grund", grund || "fehlt"]]; const bsp = "Zum Beispiel: Ich möchte die Schicht am Montag mit Vorname Nachname tauschen, weil ich einen Arzttermin habe";
  if (!s) return { halt: !l.length ? (wann ? "An diesem Tag hast du keine Schicht, die du tauschen kannst." : "Du hast keine kommende Schicht, die du tauschen kannst.") : "Welche Schicht möchtest du tauschen? Nenn bitte den Tag.", zeilen: l.length ? [...zeilen, ["Deine Schichten", l.slice(0, 5).map((x) => x.label).join(" / ")]] : zeilen };
  if (P.mehrdeutig.length && !wer) return { halt: `Mehrere Personen heißen ${P.mehrdeutig[0]}. Bitte Vor- und Nachnamen nennen.`, zeilen }; if (!wer) return { halt: `Mit wem möchtest du tauschen? ${bsp}`, zeilen }; if (!grund) return { halt: `Warum möchtest du tauschen? ${bsp}`, zeilen };
  return { zeilen, offen: ["Zuerst sagt dein Kollege zu, dann entscheidet die Einsatzleitung."], schritt: { porte: MA2_TUER.TAUSCH, args: { schichtRef: { ...s }, zielMitarbeiterId: wer.maId, grund, ruf: rufNeu() }, text: `Den Tausch anfragen: ${s.label}` } };
}

// ---- 3. un mot à la Disposition ---------------------------------------------------------------
const AN_DISPO = /^(?:schreib|schick|sag|gib|teil|informier)\S*\s+(?:(?:der|die|dem|den|meiner|an|bitte)\s+)*(?:disposition|dispo|einsatzleit\S*|einsatzplanung|büro)\b\s*(?:mit|bescheid)?[\s,:]*(?:eine\s+nachricht\b[\s,:]*|bescheid\b[\s,:]*)?/iu;
const SPAETER = /^(?:(?:ich|wir|bin|sind|komme?n?|steh\S*|hab\S*)\b.*\b(?:später|spaeter|zu\s+spät|verspät\S*|verspaet\S*|verschlafen|nicht\s+pünktlich|im\s+stau)|verschlafen)(?![\p{L}])/iu;
/** « Ich brauche noch zwei Leute morgen », « Uns fehlt ein Kollege » : le mot part à la Disposition, qui planifie. */
const LEUTE = /^(?:(?:ich|wir)\s+(?:brauche?n?|benötigen?)\b.*\b(?:leute|mann|kollegen?|verstärkung|helfer|sipos?|sicherungsposten|sakra)|(?:mir|uns|hier)\s+fehl(?:t|en)\b.*\b(?:leute|mann|kollegen?|helfer|sipos?|sicherungsposten|sakra)|wir\s+sind\s+zu\s+wenig\S*(?:\s+leute)?)(?![\p{L}])/iu;
export async function nachrichtLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const s = kahl(o.satz); const text = satz1(AN_DISPO.test(s) ? ausNebensatz(txt(s.replace(AN_DISPO, ""))) : s).replace(/^(?:schreib\s+der\s+disposition:\s+)+/iu, ""); const zeilen = [["An", "Disposition"], ["Text", text || "fehlt"]];
  if (text.split(/\s+/).filter(Boolean).length < 2) return { halt: "Was soll in der Nachricht stehen? Zum Beispiel: Schreib der Disposition: Ich komme heute 30 Minuten später", zeilen };
  return { zeilen, offen: ["Eine gesendete Nachricht lässt sich nicht zurückholen."], schritt: { porte: MA2_TUER.NACHRICHT, args: { text, thema: SPAETER.test(text) || /\bnicht\b/iu.test(text) ? "problem" : "allgemein", ruf: rufNeu() }, text: "Die Nachricht im Chat an die Disposition senden" } };
}

// ---- 4. une demande libre : au Teamleiter --------------------------------------------------------
const DING = "handschuh\\S*|arbeitshose\\S*|hose\\S*|jacke\\S*|warnweste\\S*|weste\\S*|schuhe?|sicherheitsschuh\\S*|arbeitsschuh\\S*|stiefel|helm\\S*|brille|schutzbrille|gehörschutz|arbeitskleidung|schutzkleidung|schutzausrüstung|lampe\\S*|helmlampe|gurt\\S*|auffanggurt|kleidung|regenjacke|shirts?|t-shirts?|mütze|ausweis";
async function anliegenLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const text = satz1(kahl(o.satz).replace(/^(?:(?:mein\s+anliegen|schreib\s+der\s+disposition):\s+)+/iu, "")), { einreichenAbteilungLabel } = await import("../../chat/einreichenZiel.js");   // les mêmes destinataires que le formulaire
  return { zeilen: [["Antrag", "Sonstiges"], ["Dein Anliegen", text], ["Kommt an", einreichenAbteilungLabel("sonstiges")]], schritt: { porte: MA2_TUER.ANLIEGEN, args: { text: text.replace(/\.$/u, ""), ruf: rufNeu() }, text: "Dein Anliegen senden; die Antwort steht unter Anträge" } };
}

// ---- 5. une question au bureau (« Frag das Büro nach meinem Vertrag ») : une demande libre, la réponse revient sous Anträge ----
const AN_BUERO = "(?:(?:im|das|die|den|der|dem|beim|bei|an|mal|bitte|doch)\\s+)*(?:büro|verwaltung|personal\\S*|lohn\\S*|disposition|dispo|einsatzleit\\S*|geschäftsführung|chef\\S*)";
const FRAG = new RegExp(`^frag\\S*\\s+${AN_BUERO}(?:\\s+(?:mal|bitte|doch))*[,\\s:]+(nach|ob|wann|wie|warum|wieso|wo|was|wer|welche\\S*)\\s+(\\S.*)$`, "iu");
/** « Frag das Büro: Überstunden » nennt nur das Thema, ohne Fragewort (MA-3 25.12, S5) : es fand die Karte « Nach der Verfügbarkeit fragen ». */
const FRAG_THEMA = new RegExp(`^frag\\S*\\s+${AN_BUERO}\\s*:\\s+(\\S.*)$`, "iu");
export function bueroFrage(satz) {
  const th = FRAG.test(kahl(satz)) ? null : FRAG_THEMA.exec(kahl(satz)); if (th) { const x = txt(th[1]).replace(/^(?:wegen|zu[rm]?|über)\s+(?:(?:dem|der|den|des|die|das)\s+)?/iu, ""); return /\?$/u.test(x) ? `Meine Frage: ${satz1(x).replace(/\.$/u, "?")}` : `Ich habe eine Frage zu: ${satz1(x)}`; }
  const m = FRAG.exec(kahl(satz)); if (!m) return ""; const direkt = /^frag[^:]{0,60}:\s*(\S.*\?)\s*$/iu.exec(kahl(satz)); if (direkt) return `Meine Frage: ${satz1(direkt[1]).replace(/\.$/u, "?")}`; const [kern, ...rest] = m[2].split(/:\s+/u), dazu = txt(rest.join(": ")), k = txt(kern).replace(/[\s.!?]+$/u, ""); if (!k) return "";
  return `${m[1].toLowerCase() === "nach" ? `Ich habe eine Frage zu ${k}.` : `Ich möchte wissen, ${m[1].toLowerCase()} ${k}.`}${dazu ? ` ${satz1(dazu)}` : ""}`;
}
const klar = (s) => klein(s).replace(/[^\p{L}\p{N}]+/gu, " ").trim();
async function frageLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const text = bueroFrage(o.satz), { einreichenAbteilungLabel } = await import("../../chat/einreichenZiel.js");
  const zeilen = [["Deine Frage", text], ["Kommt an", einreichenAbteilungLabel("sonstiges")]], da = (Array.isArray(M.antraege) ? M.antraege : []).find((a) => a && !a.deletedAt && !["genehmigt", "abgelehnt", "erledigt", "entfallen"].includes(txt(a.status)) && klar(a.detail || a.grund) === klar(text));
  if (da) return { halt: "Diese Frage liegt schon beim Büro. Die Antwort kommt unter Anträge.", fertig: true, zeilen };
  return { zeilen, schritt: { porte: MA2_TUER.ANLIEGEN, args: { text: text.replace(/\.$/u, ""), ruf: rufNeu() }, text: "Deine Frage an das Büro senden; die Antwort steht unter Anträge" } };
}

// ---- 6. « Sag mir jeden Abend, wo ich morgen arbeite » : un ordre permanent du compte ; la cloche dit la Schicht (migration 20261224009400) ----
export const ABEND_SATZ = "Wo arbeite ich morgen?";
const JEDEN = "(?:jeden\\s+(?:abend|tag)|jede\\s+nacht|täglich|abends|immer\\s+abends)", ARBEIT = "(?:wo|wann|ob|was|meine\\s+schicht|den\\s+plan)";
const ABEND = new RegExp(`^(?:sag|schreib|schick|zeig|melde?|erinner|gib)\\S*\\s+(?:mir|mich)\\b(?=.*\\b${JEDEN}\\b)(?=.*\\b${ARBEIT}\\b)(?=.*\\b(?:morgen|nächsten\\s+tag|schicht|plan)\\b)`, "iu");
const ABEND_AUS = new RegExp(`^(?:(?:sag|schreib|schick|melde?|erinner)\\S*\\s+(?:mir|mich)\\b.*\\b(?:nicht\\s+mehr|keine\\S*)\\b.*\\b(?:abend\\S*|täglich|morgen)\\b|(?:stopp\\S*|beend\\S*|hör\\S*)\\b.*\\b(?:abend\\S*|dauerauftrag)\\b)`, "iu");
function abendZeit(s) { const m = /\b(?:um|gegen|ab)\s+(\d{1,2})(?:[:.]([0-5]\d))?(?:\s*uhr)?\b/iu.exec(s); if (!m) return "19:00"; let h = Number(m[1]); if (h >= 1 && h < 12 && !m[2] && /\babend/iu.test(s)) h += 12; return h > 23 ? null : `${String(h).padStart(2, "0")}:${m[2] || "00"}`; }
async function abendLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const uhr = abendZeit(kahl(o.satz)); if (!uhr) return { halt: "Diese Uhrzeit verstehe ich nicht. Zum Beispiel: Sag mir jeden Abend um 19 Uhr, wo ich morgen arbeite" };
  const zeilen = [["Was", "Wo und wann du morgen arbeitest"], ["Wann", `jeden Tag um ${uhr} Uhr`], ["Wo", "in deiner Glocke, auch wenn die App zu ist"]], da = await o.lesen.maAbend(); if (!da) return { halt: "Deine täglichen Nachrichten laden gerade nicht. Es wird nichts angelegt.", zeilen };
  const gleich = da.find((x) => x.rhythmus && x.rhythmus.uhrzeit === uhr); if (gleich) return { halt: `Das läuft schon, jeden Tag um ${uhr} Uhr.`, fertig: true, zeilen };
  return { zeilen, offen: da.length ? [`Bisher um ${txt(da[0].rhythmus && da[0].rhythmus.uhrzeit)} Uhr. Danach gilt nur noch ${uhr} Uhr.`] : [], schritte: [...da.map((x) => ({ porte: "dauerBeenden", args: { satz: ABEND_SATZ, rhythmus: x.rhythmus, ergebnis: { id: x.id } }, text: `Die alte Uhrzeit beenden: ${txt(x.rhythmus && x.rhythmus.uhrzeit)} Uhr` })), { porte: "dauerAnlegen", args: { satz: ABEND_SATZ, rhythmus: { taeglich: true, uhrzeit: uhr } }, text: `Jeden Tag um ${uhr} Uhr klingelt deine Glocke mit deiner Schicht von morgen` }] };
}
async function abendAusLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const da = await o.lesen.maAbend(); if (!da) return { halt: "Deine täglichen Nachrichten laden gerade nicht. Es wird nichts geändert." }; if (!da.length) return { halt: "Bei dir läuft keine tägliche Nachricht über deine Schicht." };
  return { zeilen: [["Was", "Wo und wann du morgen arbeitest"], ["Bisher", `jeden Tag um ${txt(da[0].rhythmus && da[0].rhythmus.uhrzeit)} Uhr`]], schritte: da.map((x) => ({ porte: "dauerBeenden", args: { satz: ABEND_SATZ, rhythmus: x.rhythmus, ergebnis: { id: x.id } }, text: "Die tägliche Nachricht beenden" })) };
}

const kahl = (s) => txt(s).replace(/^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+|bitte\s+|kannst\s+du\s+)+/iu, "").replace(/\s+bitte(?=[.!]*$)/iu, "");
const passt = (re) => (s) => !/\?\s*$/u.test(s) && re.test(kahl(s));
const g = (id, titel, auftrag, re, lesen, nicht = null) => ({ id, titel, auftrag, re: { test: (s) => passt(re)(s) && !(nicht && nicht.test(s)) }, lesen });
/** Lues après « krank » et avant les autres : « Schreib der Dispo, dass ich zwei Stunden später komme » n'est pas une Ist-Zeit. */
export const MA2_GESTEN = Object.freeze([
  g("ma_abend_aus", "Tägliche Nachricht beenden", "dauerauftrag-anlegen", ABEND_AUS, abendAusLesen),
  g("ma_abend", "Jeden Abend Bescheid geben", "dauerauftrag-anlegen", ABEND, abendLesen),
  { ...g("ma_frage", "Frage an das Büro", "anliegen-senden", FRAG, frageLesen), re: { test: (s) => FRAG.test(kahl(s)) || FRAG_THEMA.test(kahl(s)) } },   // S5 25.12 : « Frag das Büro: Wann kommt die Jacke? » endet mit « ? » und ist doch ein Auftrag
  g("ma_vorschuss", "Vorschuss beantragen", "vorschuss-beantragen", /^(?:(?:ich|beantrag\S*|stell\S*)\b.*\bvorschuss\b|vorschuss\b.*(?:\d|beantragen))/iu, vorschussLesen, /\b(?:wie\s+viel|habe\s+ich|bekommen)\b/iu),
  g("ma_nachricht", "Nachricht an die Disposition", "nachricht-disposition", AN_DISPO, nachrichtLesen, /\b(?:krankmeldung|tankbeleg|abweichung)\b/iu),
  g("ma_spaeter", "Verspätung melden", "nachricht-disposition", SPAETER, nachrichtLesen, /\b(?:kann|darf|möchte|vorschuss|urlaub|tausch\S*)\b/iu),
  g("ma_leute", "Leute anfragen", "nachricht-disposition", LEUTE, nachrichtLesen, /\b(?:nummer|telefon\S*|namen?|wissen|adresse)\b/iu),
  g("ma_tausch", "Schicht tauschen", "schicht-tauschen", /^(?:(?:ich|tausch\S*)\b.*\b(?:schicht|dienst)\b.*\btausch\S*|tausch\S*\b.*\b(?:schicht|dienst)\b|ich\b.*\btausch\S*\b.*\b(?:schicht|dienst)\b|ich\b.*\bschichttausch\b)/iu, tauschLesen),
  g("ma_anliegen", "Anliegen senden", "anliegen-senden", new RegExp(`^(?:mein\\s+anliegen:\\s|ich\\s+(?:brauche|benötige|bräuchte)\\b.*\\b(?:${DING})(?![\\p{L}])|(?:mein\\S*\\s+)(?:${DING})\\s+(?:ist|sind)\\s+(?:kaputt|verloren|zerrissen|weg|defekt|zu\\s+(?:klein|groß)))`, "iu"), anliegenLesen),
]);
export const MA2_LESEN = Object.freeze({ maTauschSchichten: () => import("../../antraege/tauschSchichten.js"),
  /** Mes ordres « Wo arbeite ich morgen? » encore en route ; `null` : pas lu. */
  maAbend: async () => { try { const { dauerauftragServer } = await import("../dauerauftragServer.js"); return (await dauerauftragServer().lesen()).filter((x) => x && x.stand === "aktiv" && x.satz === ABEND_SATZ); } catch { return null; } } });
