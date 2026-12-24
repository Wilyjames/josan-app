// ============================================================
//  JOSAN HANDELN 12b (24.12.2026) — LA SUITE DES ORDRES DU MITARBEITER : Vorschuss, Schichttausch, un mot à la Disposition (« ich komme später »
//  compris), une demande libre au Teamleiter (Handschuhe, Arbeitskleidung). Toujours pour SOI. `lesen` n'écrit rien ; portes : ma2Tueren.js.
//  Un Vorschuss et un message envoyés ne se reprennent pas : la carte le dit avant le « Ja ».
// ============================================================
import { euro } from "../../../lib/format.js"; import { txt, klein, rufNeu, periodeLesen } from "../handelnBueroHilfe.js"; import { ausNebensatz } from "../unterwegs.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { baustellenPersonal } from "../../../lib/einsatzbereich.js"; import { berlinTag } from "../../../lib/dates.js";

export const MA2_TUER = Object.freeze({ VORSCHUSS: "maVorschuss", TAUSCH: "maTausch", NACHRICHT: "maNachricht", ANLIEGEN: "maAnliegen" });
const ohneProfil = { halt: "Dein Profil ist gerade nicht gelesen. Es wird nichts gesendet." };
const satz1 = (t) => { const s = txt(t).replace(/[\s.!]+$/u, ""); return s ? `${s[0].toUpperCase()}${s.slice(1)}.` : ""; };
const nachPunkt = (s) => { const i = s.search(/:\s/u); return i > 0 ? txt(s.slice(i + 1)) : ""; };
/** Le motif : après « : », ou derrière « weil » / « wegen ». */
const grundIm = (s) => nachPunkt(s) || txt((/\b(?:weil|wegen|denn)\b.*$/iu.exec(s) || [""])[0]).replace(/[.!]+$/u, "");

// ---- 1. Vorschuss -------------------------------------------------------------------------
async function vorschussLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const m = /(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:,(\d{1,2}))?\s*(?:€|euro|eur)(?![a-zäöü])/iu.exec(o.satz) || /\bvorschuss\s+(?:von|über)\s+(\d{1,5})(?:,(\d{1,2}))?\b/iu.exec(o.satz);
  const betrag = m ? Number(`${m[1].replace(/\./g, "")}.${m[2] || "0"}`) : null, grund = grundIm(o.satz.replace(m ? m[0] : "", " ")); const zeilen = [["Antrag", "Vorschuss"], ["Betrag", betrag ? euro(betrag) : "fehlt"], ...(grund ? [["Grund", grund]] : [])];
  if (!betrag) return { halt: "Wie viel brauchst du? Zum Beispiel: Ich brauche einen Vorschuss von 200 Euro", zeilen };
  return { zeilen, offen: ["Ein gesendeter Vorschuss-Antrag lässt sich hier nicht zurückholen."], schritt: { porte: MA2_TUER.VORSCHUSS, args: { betrag, grund, ruf: rufNeu() }, text: "Den Antrag senden; Verwaltung und Lohn entscheiden" } };
}

// ---- 2. échanger une Schicht ----------------------------------------------------------------
async function tauschLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; if (!Array.isArray(M.weeks) || !Array.isArray(M.stamm)) return { halt: "Dein Plan ist gerade nicht gelesen. Es wird nichts gesendet." };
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
async function nachrichtLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const s = kahl(o.satz); const text = satz1(AN_DISPO.test(s) ? ausNebensatz(txt(s.replace(AN_DISPO, ""))) : s); const zeilen = [["An", "Disposition"], ["Text", text || "fehlt"]];
  if (text.split(/\s+/).filter(Boolean).length < 2) return { halt: "Was soll in der Nachricht stehen? Zum Beispiel: Schreib der Disposition: Ich komme heute 30 Minuten später", zeilen };
  return { zeilen, offen: ["Eine gesendete Nachricht lässt sich nicht zurückholen."], schritt: { porte: MA2_TUER.NACHRICHT, args: { text, thema: SPAETER.test(text) || /\bnicht\b/iu.test(text) ? "problem" : "allgemein", ruf: rufNeu() }, text: "Die Nachricht im Chat an die Disposition senden" } };
}

// ---- 4. une demande libre : au Teamleiter --------------------------------------------------------
const DING = "handschuh\\S*|arbeitshose\\S*|hose\\S*|jacke\\S*|warnweste\\S*|weste\\S*|schuhe?|sicherheitsschuh\\S*|arbeitsschuh\\S*|stiefel|helm\\S*|brille|schutzbrille|gehörschutz|arbeitskleidung|kleidung|regenjacke|shirts?|t-shirts?|mütze|ausweis";
async function anliegenLesen(o) {
  const M = o.welt && o.welt.ma; if (!M || !txt(M.maId)) return ohneProfil; const text = satz1(kahl(o.satz)), { einreichenAbteilungLabel } = await import("../../chat/einreichenZiel.js");   // les mêmes destinataires que le formulaire
  return { zeilen: [["Antrag", "Sonstiges"], ["Dein Anliegen", text], ["Kommt an", einreichenAbteilungLabel("sonstiges")]], schritt: { porte: MA2_TUER.ANLIEGEN, args: { text: text.replace(/\.$/u, ""), ruf: rufNeu() }, text: "Dein Anliegen senden; die Antwort steht unter Anträge" } };
}

const kahl = (s) => txt(s).replace(/^(?:(?:josan|w[iy]l+(?:[iy]e?|ey))[,:]?\s+|bitte\s+|kannst\s+du\s+)+/iu, "").replace(/\s+bitte(?=[.!]*$)/iu, "");
const passt = (re) => (s) => !/\?\s*$/u.test(s) && re.test(kahl(s));
const g = (id, titel, auftrag, re, lesen, nicht = null) => ({ id, titel, auftrag, re: { test: (s) => passt(re)(s) && !(nicht && nicht.test(s)) }, lesen });
/** Lues après « krank » et avant les autres : « Schreib der Dispo, dass ich zwei Stunden später komme » n'est pas une Ist-Zeit. */
export const MA2_GESTEN = Object.freeze([
  g("ma_vorschuss", "Vorschuss beantragen", "vorschuss-beantragen", /^(?:(?:ich|beantrag\S*|stell\S*)\b.*\bvorschuss\b|vorschuss\b.*(?:\d|beantragen))/iu, vorschussLesen, /\b(?:wie\s+viel|habe\s+ich|bekommen)\b/iu),
  g("ma_nachricht", "Nachricht an die Disposition", "nachricht-disposition", AN_DISPO, nachrichtLesen, /\b(?:krankmeldung|tankbeleg|abweichung)\b/iu),
  g("ma_spaeter", "Verspätung melden", "nachricht-disposition", SPAETER, nachrichtLesen, /\b(?:kann|darf|möchte|vorschuss|urlaub|tausch\S*)\b/iu),
  g("ma_leute", "Leute anfragen", "nachricht-disposition", LEUTE, nachrichtLesen, /\b(?:nummer|telefon\S*|namen?|wissen|adresse)\b/iu),
  g("ma_tausch", "Schicht tauschen", "schicht-tauschen", /^(?:(?:ich|tausch\S*)\b.*\b(?:schicht|dienst)\b.*\btausch\S*|tausch\S*\b.*\b(?:schicht|dienst)\b|ich\b.*\btausch\S*\b.*\b(?:schicht|dienst)\b|ich\b.*\bschichttausch\b)/iu, tauschLesen),
  g("ma_anliegen", "Anliegen senden", "anliegen-senden", new RegExp(`^(?:ich\\s+(?:brauche|benötige|bräuchte)\\b.*\\b(?:${DING})(?![\\p{L}])|(?:mein\\S*\\s+)(?:${DING})\\s+(?:ist|sind)\\s+(?:kaputt|verloren|zerrissen|weg|defekt|zu\\s+(?:klein|groß)))`, "iu"), anliegenLesen),
]);
export const MA2_LESEN = Object.freeze({ maTauschSchichten: () => import("../../antraege/tauschSchichten.js") });
