// ============================================================
//  DIE AUFTRÄGE DES TEAMLEITERS, KURZ GESAGT (MA-3, 25.12.2026, Ordre des Chefs « tous les Aufträge »). PUR.
//  « max is da », « wochenbericht: 40 meter fertig », « die aufgabe schaff ich erst freitag » → der klare Satz, den die Karte schon liest. Karte, Recht und « Ja » bleiben, wo sie sind.
//  Gemessen an 117 eigenen Sätzen : 48 fanden ihre Karte. « schick den wochenbericht » bot « Plan senden » an, « mach die leistungsnachweise fertig » schloss die Woche ab.
// ============================================================
import { paketSatz } from "./gefahr1225.js"; import { ausNebensatz } from "../ausNebensatz1225.js"; import { berlinTag, berlinTagPlus, anzeigeTag } from "../../../lib/dates.js"; import { tlBuehne } from "./tlBuehne1225.js"; import { tlWorte } from "./tlWorte1225.js"; import { tlMehr } from "./tlMehr1225.js"; import { satzAus, tlAlltag, tlFrageKlar } from "./tlAlltag1225.js"; import { frageAus, tlKarten } from "./tlKarten1225.js"; import { getippt, tlVier } from "./tlVier1225.js"; import { tlSprache, tlZweiNamen } from "./tlSprache1226.js"; import { stelleFuer } from "./aussage1225.js";
const GEBAUT = new Map(), R = (t) => { let r = GEBAUT.get(t); if (!r) { r = new RegExp(t, "iu"); if (GEBAUT.size < 600) GEBAUT.set(t, r); } return r; }, gross = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1)}` : ""), fest = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
const WT = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], TAG = "(?:heute|gestern|vorgestern|morgen|übermorgen|(?:am\\s+|nächsten\\s+|letzten\\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)|(?:am\\s+)?\\d{1,2}\\.(?:0?[1-9]|1[0-2])(?![\\d])(?:\\.(?:\\d{4})?)?(?!\\s*uhr))";
const ZAHLWORT = { ein: 1, einen: 1, eine: 1, zwei: 2, drei: 3, vier: 4, fünf: 5 };
/** Der genannte Tag als Datum ; `zurueck` : ein Wochentag meint den letzten, sonst den nächsten. */
function tagIso(wort, jetzt, zurueck) {
  const w = String(wort || "").toLowerCase().replace(/^(?:am|nächsten|letzten)\s+/u, ""), heute = berlinTag(jetzt); if (!w) return null; const fern = { heute: 0, gestern: -1, vorgestern: -2, morgen: 1, übermorgen: 2 }; if (w in fern) return berlinTagPlus(heute, fern[w]);
  const m = /^(\d{1,2})\.(\d{1,2})\.?(\d{4})?$/u.exec(w); if (m) { const p = (n) => String(n).padStart(2, "0"), J = Number(heute.slice(0, 4)), bau = (j) => `${j}-${p(m[2])}-${p(m[1])}`; if (m[3]) return bau(m[3]); const hier = bau(J); return zurueck ? (hier > heute ? bau(J - 1) : hier) : hier < heute ? bau(J + 1) : hier; }
  const z = WT.indexOf(w), h = new Date(`${heute}T12:00:00Z`).getUTCDay(); if (z < 0) return null; return berlinTagPlus(heute, zurueck ? -((h - z + 7) % 7 || 7) : (z - h + 7) % 7 || 7);
}
const ABT = [["einsatzleitung|disposition|dispo", "die Einsatzleitung"], ["verwaltung|personal(?:büro|abteilung|stelle)", "die Verwaltung"], ["fuhrpark", "den Fuhrpark"], ["materialwirtschaft|lager", "die Materialwirtschaft"], ["lohnabteilung|lohnbuchhaltung|lohn", "die Lohnbuchhaltung"], ["qualitätsmanagement|qm", "das Qualitätsmanagement"], ["ln-?management", "das LN-Management"]];
const ABT_ALLE = ABT.map(([a]) => a).join("|"), abt = (w) => ABT.find(([a]) => R(`^(?:${a})$`).test(w))[1];
const TEAM = "(?:team|jungs|leuten?|truppe|mannschaft|kolonne|kollegen)";

/** Zuerst die Baustellen, auf denen heute jemand arbeitet : sie stehen auf den Knöpfen. */
export function orteZuerst(orte, weeks, jetzt = new Date()) {
  const h = berlinTag(jetzt), an = new Set(); for (const w of weeks || []) { const mo = w && w.monday ? berlinTag(new Date(w.monday)) : ""; if (!mo || h < mo || h > berlinTagPlus(mo, 6)) continue; const d = Math.round((Date.parse(`${h}T12:00:00Z`) - Date.parse(`${mo}T12:00:00Z`)) / 864e5); for (const b of w.blocks || []) if (b && b.titles && b.titles[d] && (b.pers || []).some((p) => p && p.perDay && p.perDay[d] && String(p.perDay[d].abgerechnet || p.perDay[d].gemeldet || "").trim())) an.add(String(b.titles[d]).trim()); }
  return [...orte].sort((a, b) => Number(an.has(b)) - Number(an.has(a)));
}
/** « wo is der sicherungsplan für musterstadt » : die Baustelle heißt « Musterstadt Gbf », gesagt wird ihr eigenes Wort. Nur wenn es genau eine Baustelle meint und in keinem Namen steht. */
const ORT_ART = /^(?:bahnhof|gleis\p{L}*|tunnel|strecke|brücke|abschnitt|baustelle|bereich|nord|süd|ost|west)$/iu;
function ortKurz(s, orte, andere) {
  const worte = (x) => String(x || "").split(/[^\p{L}\d]+/u).filter((w) => w.length > 4 && !ORT_ART.test(w)).map((w) => w.toLowerCase()), da = new Set(worte(s)), fremd = new Set(andere.flatMap(worte)), l = [];
  for (const o of new Set(orte)) for (const w of worte(o)) if (da.has(w) && !fremd.has(w)) l.push({ ort: o, wort: w }); return l.length && new Set(l.map((x) => x.ort)).size === 1 ? l[0] : null;
}
/** → null · Text des klaren Satzes · { kopf, mehr, frage, chips } : eine Rückfrage (tlBuehne1225.js). namen, orte, kunden : die vollen Namen aus den Stammdaten und dem Plan. */
/** « bis Freitag », gesagt an einem Freitag : heute oder in einer Woche? Das fragt Wily mit zwei Knöpfen. */
function heuteOderWoche(roh, satz, jetzt) {
  const heute = berlinTag(jetzt), wd = WT[new Date(`${heute}T12:00:00Z`).getUTCDay()], in7 = anzeigeTag(berlinTagPlus(heute, 7)), da = anzeigeTag(heute), s = String(roh || ""); if (!R(`(?:^|\\s)bis\\s+(?:zum\\s+)?${wd}(?![\\p{L}])`).test(s) || R("(?:^|\\s)(?:heute|morgen|nächst\\p{L}*|kommend\\p{L}*|diese[nr]?)(?![\\p{L}])|\\d\\.\\d").test(s)) return null;
  const steht = [in7, da].find((d) => satz.includes(d)); if (!steht) return null; const mit = (d) => satz.split(steht).join(d);
  return { kopf: "Bis wann genau?", mehr: ["Heute ist selbst dieser Wochentag."], frage: "Heute oder in einer Woche?", chips: [{ text: `Heute, ${da.slice(0, 6)}`, frage: mit(da) }, { text: `In einer Woche, ${in7.slice(0, 6)}`, frage: mit(in7) }] };
}
/** « sag den Leuten, dass sie Helme mitbringen sollen » : an sie selbst heißt das « Bitte Helme mitbringen ». Fängt der Text mit einem Tag an, geht er an das Team dieses Tages. */
function anSie(r, jetzt) {
  const m = typeof r === "string" ? /^Gib dem Team in (.+?)(?: (heute|morgen|übermorgen))? Bescheid: (.+)$/u.exec(r) : null; if (!m) return r;
  const text = m[3].replace(/^Sie (?:sollen|müssen) (?:bitte )?(.{4,})$/u, "Bitte $1"), wort = m[2] || (/^(heute|morgen|übermorgen|(?:am\s+)?(?:montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag))(?![\p{L}\s]*\bfrüh?schicht)(?=\s)/iu.exec(text) || [])[1], tag = wort ? tagIso(wort, jetzt, false) : null;
  return tag ? `Schick dem Team von ${m[1]} am ${anzeigeTag(tag)} eine Nachricht: ${text}` : `Gib dem Team in ${m[1]} Bescheid: ${text}`;
}
export function tlAuftrag(roh, o = {}) { const r = anSie(tlGelesen(roh, o), o.jetzt || new Date()), w = typeof r === "string" ? heuteOderWoche(roh, r, o.jetzt || new Date()) : null; return w || r || (getippt(roh || "") !== String(roh || "") ? getippt(roh) : null); }
function tlGelesen(roh, o = {}) {
  const r0 = lesenTl(roh, o), fr = typeof r0 === "string" ? /^(Frag [^:]{4,40}: )(Wann|Wo|Wie|Was|Warum|Wer) (.+)\?$/u.exec(r0) : null, r = fr ? `${fr[1]}${fr[2]} ${frageAus(fr[2], fr[3])}?` : r0, orte = o.orte || [], t = typeof r === "string" && orte.length > 1 ? /^Gib dem Team Bescheid: (.+)$/u.exec(r) : null; if (!t) return r;
  return { kopf: `Verstanden, Bescheid an das Team: ${t[1]}`, frage: "Welche Baustelle ist es?", chips: orte.slice(0, 3).map((x) => ({ text: x, frage: `Schick dem Team von ${x} am ${anzeigeTag(tagIso((R(`(?:^|\\s)(${TAG})(?![\\p{L}\\d])`).exec(t[1]) || [])[1] || "heute", o.jetzt || new Date(), false))} eine Nachricht: ${t[1].replace(/[.!]+$/u, "")}.` })) };   // ohne Baustelle weiß die Karte nicht, wer das Team ist
}
function lesenTl(roh, { jetzt = new Date(), namen = [], orte = [], kunden = [] } = {}) {
  let s = getippt(roh || "").trim().replace(/[\s.!]+$/u, "").replace(/(^|\s)is(?=\s)/giu, "$1ist").replace(/\s+/gu, " "); if (!s || s.length > 220) return null; const frageZeichen = /\?$/u.test(s); s = s.replace(/\?$/u, "").trim();
  const ohneBitte = s.replace(/^(?:bitte\s+|mal\s+)?(?:kannst\s+du|könntest\s+du|kannste)\s+(?:bitte\s+|mal\s+)*/iu, ""), gebeten = ohneBitte !== s; s = ohneBitte.replace(/^bitte\s+/iu, ""); if (frageZeichen && !gebeten) return null;
  let m; const hat = (x) => R(x).test(s), nimm = (x) => (m = R(x).exec(s));
  { const f = tlFrageKlar(s, { namen, orte }); if (f) return f; }
  if (/^(?:wer|wann|wo|wie|warum|wieso|welche\S*|was)\s/iu.test(s) && !/\b(?:wetter|sicherungsplan|sicherungsanweisung|lageplan)\b|^wer\s.*\b(?:bei|mit)\s+mir$|^wer\s.*\bin\s+meine[mr]\s+\S+$/iu.test(s) && !hat("\\b(?:erinner|mahn)\\p{L}*\\s+(?:die|sie|alle)$|^wer\\s.*\\bleistungsnachweis\\p{L}*\\b.*\\bsoll\\b")) return null;
  const ganzer = [...orte].sort((a, b) => b.length - a.length).find((o) => o && s.toLowerCase().includes(o.toLowerCase())) || "", kurz = ganzer ? null : ortKurz(s, orte, [...namen, ...kunden]), ort = ganzer || (kurz ? kurz.ort : ""), ortRe = ganzer ? fest(ganzer) : kurz ? fest(kurz.wort) : "", ohneOrt = ort ? s.replace(new RegExp(ortRe, "iu"), " ") : s;
  const kunde = kunden.find((k) => k && ohneOrt.toLowerCase().includes(k.toLowerCase())) || "", ohneKunde = kunde ? ohneOrt.replace(new RegExp(fest(kunde), "iu"), " ") : ohneOrt;
  const treffer = namen.filter((n) => n && R(`(?:^|[\\s,:])${fest(n)}(?![\\p{L}])`).test(ohneKunde)), teil = treffer.length ? treffer : namen.filter((n) => n && n.split(/\s+/u).some((w) => w.length > 2 && namen.filter((x) => String(x).split(/\s+/u).includes(w)).length === 1 && R(`(?:^|[\\s,:])${fest(w)}(?![\\p{L}])`).test(ohneKunde)));
  const wer = teil.length === 1 ? teil[0] : "", WER = wer ? `(?:${[wer, ...wer.split(/\s+/u)].map(fest).join("|")})` : "(?!)", mehrere = teil.length > 1; if (mehrere) { const h = berlinTag(jetzt), t2 = tagIso((R(`(?:^|\\s)(${TAG})(?![\\p{L}\\d])`).exec(s) || [])[1] || "", jetzt, false), z2 = tlZweiNamen(s, { namen, R, fest, tag: t2, D: anzeigeTag, gross }); return z2 ? `Weise der Einsatzleitung eine Aufgabe zu: ${z2.auftrag}, bis ${anzeigeTag(h)}` : null; }
  const tag = (m = R(`(?:^|\\s)(${TAG})(?![\\p{L}\\d])`).exec(s)) ? m[1] : "", vor = tagIso(tag, jetzt, true), nach = tagIso(tag, jetzt, false), heute = berlinTag(jetzt), D = (iso) => anzeigeTag(iso);
  const text = (t) => { const x = String(t || "").trim().replace(/^[,:\s]+/u, "").replace(/^das\s+(?=(?:wir|ihr|ich|alle|morgen|heute|die|der)\s)/iu, "dass "); const y = /^dass\s/iu.test(x) ? ausNebensatz(x) : x; return gross(/^dass\s/iu.test(x) && y.replace(/^dass\s+/iu, "").toLowerCase() === x.replace(/^dass\s+/iu, "").toLowerCase() ? satzAus(x) : y); };

  const ZK = { abt, ABT_ALLE, TAG, TEAM, s, hat, R, ort, ortRe, orte, wer, WER, tag, vor, nach, heute, D, text, gross }, neu = tlSprache({ ...ZK, jetzt }, { stelle: stelleFuer }) || tlVier(ZK) || tlKarten(ZK) || tlMehr(ZK) || tlAlltag(ZK); if (neu) return neu;   // MA-3 25.12 : Karten, die nur mit dem genauen Satz aufgingen

  //  Das Team, der Ort steht dabei
  if (ort && (nimm(`^(?:sag|gib|schreib|info|informier)\\p{L}*\\s+(?:an\\s+)?(?:dem|den|der|die|das|allen|alle)?\\s*(?:${TEAM}\\s+)?(?:in|auf|bei|von)\\s+${ortRe}\\s*(?:bescheid)?\\s*[,:]?\\s*(?:(heute|morgen|übermorgen)\\s+)?(.{4,})$`) || nimm(`^(?:dem|den|der|allen|alle)\\s*(?:${TEAM}\\s+)?(?:in|auf|bei|von)\\s+${ortRe}\\s+(?:bescheid\\s+)?(?:geben|sagen|schreiben)\\s*[,:]?\\s*(?:(heute|morgen|übermorgen)\\s+)?(.{4,})$`)))
    return `Gib dem Team in ${ort}${m[1] ? ` ${m[1].toLowerCase()}` : ""} Bescheid: ${m[1] && /^(?:geht|gehts|ist|sind|kommt|kommen|fangen|fängt|beginnt|beginnen|treffen|wird|werden|gibt|haben|hat|starten|startet|bleibt|fällt|brauchen|müssen)\s/iu.test(m[2]) ? `${gross(m[1].toLowerCase())} ${m[2]}` : text(m[2])}`;
  if (nimm(`^info\\s+an\\s+(?:die|das|den|alle|meine?)?\\s*${TEAM}?\\s*[,:]\\s*(.{4,})$`)) return `Gib dem Team Bescheid: ${text(m[1])}`;

  //  Aufgaben
  if (wer && nimm(`^${WER}(?:\\s+${WER})?\\s+(.{4,}?)[,.]?\\s+(?:mach|leg|erstell)\\p{L}*\\s+(?:(?:ihm|ihr|mal|da|bitte)\\s+)*(?:eine?|ne)\\s+aufgabe(?:\\s+(?:draus|daraus|an))?$`)) { const k = R("^kümmer\\p{L}*\\s+sich\\s+(.*?)\\bum\\s+(.+)$").exec(m[1]); return `Weise ${wer} eine Aufgabe zu: ${k ? `Um ${k[2].trim()} kümmern` : text(m[1])}, bis ${D(nach || heute)}`; }
  if (hat("\\baufgabe\\b") && !wer) {
    if (hat("\\blehn\\p{L}*\\b.*\\bab$|\\bablehnen\\b") && !hat("\\burlaub")) { const g = R("(?:ablehnen|ab)\\s*[,:]\\s*(?:weil\\s+)?(.{3,})$").exec(s); return `Lehn die Aufgabe ab${g ? `: ${text(g[1])}` : ""}`; }
    if (nach && nach > heute && !hat("\\b(?:zu|für|gib|geb|leg|weis|erstell|neue|mach)\\p{L}*\\s+(?!bis|erst)") && hat("\\b(?:verschieb\\p{L}*|schieb\\p{L}*|erst|später|warten|verläng\\p{L}*|nicht\\s+vor)\\b")) return `Verschieb die Aufgabe auf ${D(nach)}`;
    if (nimm("^(?:ich\\s+)?brauch\\p{L}*\\s+für\\s+die\\s+aufgabe\\s+(?:noch\\s+)?(\\d{1,2}|einen|zwei|drei|vier|fünf)\\s+tage?\\s+(?:länger|mehr)$") || nimm("^(?:ich\\s+)?brauch\\p{L}*\\s+(?:noch\\s+)?(\\d{1,2}|einen|zwei|drei|vier|fünf)\\s+tage?\\s+(?:länger|mehr)\\s+für\\s+die\\s+aufgabe$")) return `Verschieb die Aufgabe um ${ZAHLWORT[m[1].toLowerCase()] || m[1]} ${(ZAHLWORT[m[1].toLowerCase()] || Number(m[1])) === 1 ? "Tag" : "Tage"}`;
  }
  //  Krank, mit dem Schein
  if (wer && nach && hat("\\bkrank\\p{L}*") && hat("\\bverläng\\p{L}*")) return `Verlänger die Krankmeldung von ${wer} bis ${D(nach)}`;
  if (wer && hat("\\b(?:krankenschein|krankschein|krankmeldung|krankschreibung|attest|au)\\b") && hat("^(?:frag|erinner)\\p{L}*\\b|\\berinner\\p{L}*\\s+(?:ihn|sie|dran|daran)\\b")) return `Erinnere ${wer} an die Krankmeldung vom Arzt`;

  //  Zeiten, Anwesenheit, Durchführung : die Karte zeigt alles vor dem « Ja »
  if (hat("^(?:die\\s+)?(?:ist[\\s-]?)?(?:zeiten|stunden)\\s+(?:von\\s+)?(?:heute|gestern)\\s+(?:sind\\s+)?(?:ok|okay|passen|stimmen|richtig|in\\s+ordnung)$")) return `Gib die Ist-Zeiten ${/gestern/iu.test(s) ? "gestern" : "heute"} frei`;
  if (wer && nimm(`^(?:die\\s+)?(?:${WER}\\s+)+(?:seine?|ihre?)?\\s*(?:ist[\\s-]?)?(?:zeiten|stunden)\\s+(?:stimmen|passen|sind\\s+(?:ok|okay|richtig|in\\s+ordnung))\\b`)) return `Gib die Stunden von ${wer} frei`;
  const plan = hat("\\bwie\\s+(?:es\\s+)?(?:geplant|im\\s+plan)\\b|\\b(?:alles\\s+)?nach\\s+plan\\b");
  if (wer && plan && !hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:bericht|morgen|übermorgen)\\b") && (!tag || vor <= heute)) return `Übernimm die Planzeit von ${wer} am ${D(vor || heute)} als Ist-Zeit`;
  if (wer && (!tag || vor <= heute) && !hat("\\bnicht\\b|\\bnet\\b|\\bnoch\\b|\\bwieder\\b|\\bfür\\s") && (nimm(`^(?:${WER}\\s+)+(?:ist|war)\\s+(?:(?:jetzt|schon|${TAG})\\s+)*(?:da|anwesend|vor\\s+ort|eingetroffen|angekommen|(?:auf\\s+der\\s+baustelle\\s+)?erschienen|auf\\s+der\\s+baustelle)(?:\\s+${TAG})?$`) || nimm(`^(?:trag|notier|schreib)\\p{L}*\\s+ein[\\s,]+dass\\s+(?:${WER}\\s+)+(?:${TAG}\\s+)?(?:da|anwesend)\\s+(?:ist|war)$`))) return `${wer} war ${vor && vor !== heute ? `am ${D(vor)}` : "heute"} anwesend`;
  if ((wer || ort) && (!tag || vor <= heute)) { const wovon = wer ? `von ${wer}` : `in ${ort}`, am = D(vor || heute);
    if (hat("\\bschicht\\b") && hat("\\b(?:stattgefunden|gelaufen|durchgezogen|durchgelaufen)\\b") && !hat("\\bnicht\\b|\\bnet\\b")) return `Die Schicht ${wovon} am ${am} wurde durchgeführt`;
    if (wer && nimm(`^bestätig\\p{L}*[\\s,]+dass\\s+(?:${WER}\\s+)+(?:${TAG}\\s+)?gearbeitet\\s+hat$`)) return `Die Schicht ${wovon} am ${am} wurde durchgeführt`;
    if (hat("\\bschicht\\b") && hat("\\b(?:ausgefallen|nicht\\s+stattgefunden)\\b") && hat("^(?:die\\s+)?schicht\\b")) { const g = R("[,:]\\s*(?:weil\\s+|wegen\\s+)?(.{3,})$").exec(s), klar = `Die Schicht ${wovon} am ${am} ist ausgefallen${g ? `: ${text(g[1])}` : ""}`; return klar.toLowerCase() === s.toLowerCase() ? null : klar; } }
  if (wer && nimm(`^(?:${WER}\\s+)+(?:war|hat)\\s+(.{4,60}?)[,.]?\\s+(?:notier|vermerk|schreib)\\p{L}*\\s+(?:das|es|dir\\s+das)(?:\\s+auf)?$`) && /\b(?:stunden?|minuten|länger|früher|später|uhr)\b/iu.test(m[1])) return `Notier zur Arbeitszeit von ${wer} am ${D(vor && vor <= heute ? vor : heute)}: ${text(m[1])}`;

  //  Qualität
  if (nimm("^(?:neue\\s+)?abweichung\\s*(?:melden|erfassen|eintragen)?\\s*[,:]?\\s+(.{4,})$") && !hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:erledigt|schließen|abschließen|bewerten|öffnen|zeigen)\\b")) { const t = ort ? text(m[1].replace(new RegExp(`^(?:in\\s+)?${ortRe}\\s*[,:]?\\s*`, "iu"), "")) : text(m[1]); return `Erfasse eine Abweichung${ort ? ` in ${ort}` : ""}: ${t}`; }
  if (hat("\\bma(?:ß|ss)nahme\\b") && !hat("^(?:leg|erstell|neue)\\p{L}*\\b")) { if (hat("\\b(?:haben\\s+wir|hab(?:e)?\\s+ich|ist)\\s+(?:schon\\s+)?(?:gemacht|erledigt|fertig|umgesetzt)$")) return `Melde die Maßnahme${ort ? ` in ${ort}` : ""} erledigt`; if (nimm("\\b(eine\\s+woche|zwei\\s+wochen|\\d{1,2}\\s+tage)\\s+(?:länger|mehr)$")) return `Verlängere die Frist der Maßnahme${ort ? ` in ${ort}` : ""} um ${m[1].toLowerCase().replace("woche", "Woche").replace("tage", "Tage")}`; }
  if (nimm("^lektion\\s*(?:festhalten|merken|notieren|aufschreiben)?\\s*[,:]\\s*(.{4,})$") || nimm("^(?:das\\s+)?haben\\s+wir\\s+gelernt\\b[^:]*:\\s*(.{4,})$")) return `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${text(m[1])}`;

  //  Bedarf, Fragen
  if (ort && hat("\\bbedarf\\b") && !hat("^(?:zeig|lösch|änder|lege?\\s+den)\\p{L}*\\b")) { const t = ohneOrt.replace(/\b(?:den\s+)?bedarf(?:\s+(?:anlegen|melden|eintragen))?\b|^(?:melde?|wir)\s+/giu, " ").replace(/\bbrauch\p{L}*\b/iu, " ").replace(/(^|\s)(?:in|für|auf)\s+(?=[\s,]|(?:\d|für|am|nächste))/giu, " ").replace(/^\s*(?:melde?|wir)\s/iu, " ").replace(/[\s,]+$/u, "").replace(/\s+/gu, " ").trim(); if (/\d|\b(?:ein|zwei|drei|vier|fünf)/iu.test(t)) return `Lege den Bedarf für ${ort} an: ${text(t)}`; }
  if (nimm(`^frag\\p{L}*\\s+(?:mal\\s+|bitte\\s+)*(?:die|den|das|beim?|in\\s+der)?\\s*(${ABT_ALLE})\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`) || (gebeten && nimm(`^(?:die|den|das)?\\s*(${ABT_ALLE})\\s+fragen\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`))) return `Frag ${abt(m[1])}: ${gross(m[2].toLowerCase())} ${m[3]}?`;

  //  Schutzausrüstung, Nachweise, Unterweisung
  const DING = "(?:schuhe|sicherheitsschuhe|jacke|warnjacke|hose|helm|weste|warnweste|handschuhe|brille|regenjacke)";
  if (wer && nimm(`^(?:ich\\s+)?hab\\p{L}*\\s+(?:(?:dem|der|ich)\\s+)?(?:${WER}\\s+)+((?:eine?n?\\s+|neue\\s+)*${DING})\\s+(?:gegeben|ausgegeben|übergeben)\\b`)) return `Weise der Verwaltung eine Aufgabe zu: Ausgabe eintragen, ${text(m[1].replace(/^(?:(?:eine?n?|neue)\s+)+/iu, ""))} an ${wer}, bis ${D(heute)}`;
  if (wer && !hat("\\bnicht\\b|\\bkein\\p{L}*") && nimm(`\\b(?:bekam|bekommen|gekriegt|kriegte|erhalten|ausgegeben)\\b`) && nimm(`(${DING})(?![\\p{L}])`) && !frageZeichen) return `Weise der Verwaltung eine Aufgabe zu: Ausgabe eintragen, ${gross(m[1].toLowerCase())} an ${wer}, bis ${D(heute)}`;
  if (wer && (nimm(`(${DING})\\s+(?:zurückgegeben|zurückgebracht|abgegeben)\\b`) || nimm(`^(?:der\\s+|die\\s+)?(${DING})\\s+von\\s+(?:${WER}\\s+)+(?:ist\\s+)?(?:wieder\\s+da|zurück)$`))) return `Weise der Verwaltung eine Aufgabe zu: Rückgabe eintragen, ${gross(m[1].toLowerCase())} von ${wer}, bis ${D(heute)}`;
  if (wer && hat("\\b(?:sicherheits|pflicht)?unterweisung(?:en)?\\b") && hat("\\b(?:braucht|fehlt|zuweisen|nötig)\\b") && !hat("^weise?\\b")) return `Weise ${wer} die Pflichtunterweisungen zu`;
  if (wer && nimm(`^(?:${WER}\\s+)+hat\\s+(?:(?:seinen|ihren|den|einen|das|sein|ihr)\\s+)?(.{2,40}?)[\\s-]*(?:schein|kurs|lehrgang|prüfung)\\s+(?:gemacht|bestanden|bekommen)[\\s,]+(?:trag|erfass)\\p{L}*\\s+(?:das\\s+|ihn\\s+|es\\s+)?ein$`)) return `Trag bei ${wer} den Nachweis ${m[1].split(/\s+/u).map(gross).join(" ")} ein`;
  if (wer && nimm(`^neuer\\s+(?:nachweis|schein)\\s+(?:für|von)\\s+(?:${WER}\\s+)+(.{2,40}?)\\s+(?:gültig\\s+)?bis\\s+(.{4,})$`)) return `Trag für ${wer} den Nachweis ${/^sipo$/iu.test(m[1]) ? "SIPO" : gross(m[1])} ein, gültig bis ${m[2]}`;

  //  Leistungsnachweise, Unterschrift
  if (hat("\\bunterschr\\p{L}+") && hat("\\bkunden?\\b") && hat("\\b(?:hol|forder|schick|anfordern|holen|einholen)\\p{L}*\\b") && !hat("^forder")) return `Fordere die Unterschrift des Kunden${ort ? ` für ${ort}` : ""} an`;
  const LN = "\\b(?:leistungsnachweise?n?|ln)\\b";
  if (hat(LN) && hat("\\b(?:erinner|mahn)\\p{L}*\\s+(?:die|sie|alle)$") && hat("\\bkein\\p{L}*\\b|\\bfehl\\p{L}*\\b")) return "Mahne die fehlenden Leistungsnachweise an";
  if (hat(LN) && hat("^(?:mach|stell)\\p{L}*\\b.*\\bfertig$|\\bvorbereiten$") && !hat("\\bunterschr") && !wer) { const kw = R("\\bkw\\s*(\\d{1,2})\\b").exec(s); return `Bereite die Leistungsnachweise${ort ? ` für ${ort}` : kw ? ` der KW ${kw[1]}` : " der Woche"} vor`; }
  if (nimm("^nachweise?[\\s-]*paket\\b") && ort) return paketSatz(ort, s);
  if (nimm("^dokumentation\\s+(?:für\\s+(?:den\\s+)?)?(januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)\\s+(?:erstellen|machen)$")) return `Erstell die Dokumentation einer Abteilung für ${gross(m[1].toLowerCase())}`;

  //  Bericht, Ziel, Kunde
  if (nimm("^(?:(?:schreib|schick|send|mach)\\p{L}*\\s+(?:den\\s+|einen\\s+|ne?n?\\s+)?)?wochenbericht(?:\\s+(?:schreiben|senden|schicken|machen|abgeben))?(?:\\s*[,:]\\s*(.{3,}))?$")) return `Schreib den Wochenbericht${m[1] ? `: ${text(m[1])}` : ""}`;
  if (nimm("^(?:unser\\s+|mein\\s+|neues\\s+)?(?:ziel\\s+(?:für\\s+)?(?:die|diese)\\s+woche|wochenziel)(?:\\s+(?:setzen|ist|eintragen))?\\s*[,:]?\\s+(.{3,})$")) return `Setz das Wochenziel: ${text(m[1])}`;
  if (hat("\\bkunde\\b") && ort && hat("\\bkommt\\b") && hat("\\b(?:bereite|vorbereiten)\\b")) return `Bereite den Kundentermin für ${ort} vor`;
  if ((kunde || ort) && nimm("^termin\\s+(?:mit|bei|beim)\\s+.*\\bvorbereiten$")) return `Bereite den Kundentermin für ${kunde || ort} vor`;
  if (nimm("^meldung\\s+an\\s+den\\s+auftraggeber\\s*[,:]\\s*(.{4,})$")) return `Bereite eine Meldung an den Auftraggeber vor: ${text(m[1])}`;
  if (nimm("^(?:schreib|sag|schick)\\p{L}*\\s+(?:allen|den)\\s+fahrern\\s*[,:]?\\s+(?:sie\\s+sollen\\s+|dass\\s+)?(.{4,})$") && !/:\s/u.test(s)) return `Schreib allen Fahrern: ${text(m[1])}`;
  const Z = { s, hat, nimm, R, ort, ortRe, orte, wer, WER, namen, kunde, tag, vor, nach, heute, D, text, gross, abt, ABT_ALLE, TEAM, TAG, jetzt, tagIso, gebeten }; return tlBuehne(Z) || nachIdee() || tlWorte(Z);

  /** Zweiter Blick, nach dem Ding und dem Tun statt nach dem Wortlaut. Nur Feststellungen und Bitten, nie eine Frage. */
  function nachIdee() {
    const nach1 = (t) => (R("[:]\\s*(.{3,})$").exec(t) || R(",\\s*(.{3,})$").exec(t) || [])[1] || "", ja = "(?:richtig|passt|passen|stimmt|stimmen|ok|okay|frei|freigeben|in\\s+ordnung)", nein = hat("(?:^|\\s)(?:nicht|nich|net|ned|kein\\p{L}*|nie)(?![\\p{L}])"), vorTag = vor && vor <= heute ? vor : heute;
    //  « …, sag das allen in <Ort> », « …, setz das als Ziel », « …, schreib das dazu » : die Bitte steht hinten
    if (nimm(`^(.{4,}?)[,.]?\\s+(?:sag|schreib|gib|teil)\\p{L}*\\s+(?:das|es)\\s+(?:bitte\\s+)?(?:allen|den\\s+leuten|dem\\s+team|meinen\\s+leuten|den\\s+jungs|der\\s+mannschaft)(?:\\s+(?:in|auf|bei)\\s+.*|\\s+(?:mit|weiter|bescheid))?$`)) return `Gib dem Team${ort ? ` in ${ort}` : ""} Bescheid: ${text(m[1])}`;
    if (nimm(`^teile?\\s+(?:es\\s+)?(?:dem|den|der|meinem|meinen|meiner)\\s+${TEAM}\\s+(?:in\\s+.{3,30}?\\s+)?mit\\s*[,:]?\\s+(?:dass\\s+)?(.{4,})$`)) return `Gib dem Team${ort ? ` in ${ort}` : ""} Bescheid: ${text(m[1])}`;
    if (nimm("^(.{4,}?)[,.]?\\s+(?:setz|nimm|trag)\\p{L}*\\s+(?:das|es)\\s+als\\s+(?:wochen)?ziel(?:\\s+(?:ein|fest))?$")) return `Setz das Wochenziel: ${text(m[1])}`;
    if (nimm("^(.{4,}?)[,.]?\\s+(?:als|zur)\\s+lektion\\s+(?:speichern|festhalten|merken|aufschreiben|notieren)$")) return `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${text(m[1])}`;
    if (wer && nimm(`^(?:${WER}\\s+)+(?:war|hat)\\s+(.{4,60}?)[,.]?\\s+(?:notier|vermerk|schreib|trag)\\p{L}*\\s+(?:das|es)\\s+(?:dazu|auf|ein|nach)$`) && /\b(?:stunden?|minuten)\b.*\b(?:länger|früher|später|mehr|weniger)\b/iu.test(m[1])) return `Notier zur Arbeitszeit von ${wer} am ${D(vorTag)}: ${text(m[1].replace(R(`(?:^|\\s)${TAG}(?=\\s|$)`), " "))}`;
    //  Aufgabe
    if (hat("\\baufgabe\\b")) {
      if (wer && nimm(`^als\\s+aufgabe\\s+(?:an|für)\\s+(?:${WER}\\s*)+\\s*[,:]\\s*(.{4,})$`)) return `Weise ${wer} eine Aufgabe zu: ${text(m[1].replace(R(`\\s+bis\\s+${TAG}$`), ""))}, bis ${D(nach && nach >= heute ? nach : heute)}`;
      if (!wer && hat("(?:\\b|\\B(?=[äöüÄÖÜ]))(?:nehme?|mach\\p{L}*|übernehm\\p{L}*)\\s+ich\\s+nicht(?:\\s+an)?$|^(?:ich\\s+)?nehme?\\b.*\\bnicht\\s+an$")) return "Lehn die Aufgabe ab";
      if (!wer && nach && nach > heute && hat("\\b(?:noch|mehr)\\b.*\\bzeit$|\\bzeit\\s+bis\\b")) return `Verschieb die Aufgabe auf ${D(nach)}`;
      if (wer && nimm(`^(?:mach|leg|erstell|schreib)\\p{L}*\\s+(?:mal\\s+)?(?:für\\s+)?(?:den\\s+|die\\s+)?(?:${WER}\\s+)+(?:mal\\s+)?(?:eine?|ne)\\s+aufgabe(?:\\s+an)?\\s*[,:]\\s*(?:(?:er|sie)\\s+soll\\s+)?(.{4,})$`)) return `Weise ${wer} eine Aufgabe zu: ${text(m[1])}, bis ${D(nach && nach >= heute ? nach : heute)}`;
      if (!wer && !nein && hat("\\b(?:mach\\p{L}*\\s+zu|zumachen|abhaken|durch|erledigt|fertig|geschafft)\\b") && hat("^(?:ich\\s+)?(?:bin|hab\\p{L}*|kannst|die|meine|aufgabe)\\b") && !hat("\\b(?:alle|welche|offen\\p{L}*)\\b")) return "Markier die Aufgabe als erledigt";
      if (!wer && nach && nach > heute && hat("^(?:verleg|gib\\s+mir|gebt\\s+mir|ich\\s+brauch|brauch|die\\s+aufgabe\\s+(?:wird|dauert|kommt))\\p{L}*")) return `Verschieb die Aufgabe auf ${D(nach)}`;
    }
    //  Krank, Urlaub
    if (wer && nach && nach >= heute && hat("\\b(?:noch\\s+(?:länger|immer)|weiter(?:hin)?)\\s+krank\\b") && hat("\\bbis\\b")) return `Verlänger die Krankmeldung von ${wer} bis ${D(nach)}`;
    if (wer && nimm(`\\bwieder\\s+(?:fit|gesund|auf\\s+den\\s+beinen)\\b`) && !nein) { const w = R("\\bab\\s+(heute|morgen|übermorgen|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)\\b").exec(s), n = w ? tagIso(w[1], jetzt, false) : null; return `Beende die Krankmeldung von ${wer}${n && n > heute ? ` am ${D(berlinTagPlus(n, -1))}` : ""}`; }
    if (wer && hat("\\bgelbe\\p{L}*\\s+(?:schein|zettel)\\b") && hat("\\b(?:schick|bring|abgeb|fehlt|erinner|sag)\\p{L}*\\b")) return `Erinnere ${wer} an die Krankmeldung vom Arzt`;
    if (wer && !tag && !nein && hat("\\burlaub\\b") && !hat("\\b(?:rest|konto|wieviel|tage|trag|eintragen|will|möchte|beantragt|wegen|nach)\\b") && hat("\\b(?:kriegt|bekommt|darf|kann|geht\\s+klar|ja|ok|okay|genehmigt|bewilligt)\\b")) return `Bestätige den Urlaub von ${wer}`;
    if (wer && tag && !nein && !gebeten && hat("\\burlaub\\b") && hat("\\b(?:nimmt|hat|macht|bekommt)\\b") && nimm("(?:^|\\s)((?:vom|am|von|ab)\\s+\\d.*?)(?=\\s+urlaub|[\\s,]*$)")) return `Trag ${wer} Urlaub ein ${m[1]}`;
    if (wer && (nimm("^stundenfreigabe\\b") || nimm("^(?:hak|zeichne)\\p{L}*\\s+(?:die\\s+)?(?:stunden|zeiten)\\b.*\\bab$"))) return `Gib die Stunden von ${wer} frei`;
    if (wer && !nein && (!tag || vor <= heute) && (hat("\\bplanmäßig\\s+gearbeitet\\b") || hat("\\bplan\\s+(?:gleich|=)\\s+ist\\b"))) return `Übernimm die Planzeit von ${wer} am ${D(vorTag)} als Ist-Zeit`;
    if (wer && !nein && (!tag || vor === heute) && !hat("\\b(?:noch|wieder|bald|gleich)\\b") && hat("\\bist\\s+(?:heute\\s+)?anwesend$|\\bist\\s+(?:schon\\s+)?(?:da|vor\\s+ort)\\s+seit\\b")) return `${wer} war heute anwesend`;
    if (ort && !wer && !nein && tag && vor <= heute && hat("\\bgearbeitet\\s+(?:wie\\s+(?:vorgesehen|geplant)|planmäßig)$")) return `Die Schicht in ${ort} am ${D(vor)} wurde durchgeführt`;
    if ((ort || wer) && tag && vor <= heute && hat("\\bfiel\\b.*\\bschicht\\b.*\\baus\\b")) { const g = R("\\baus\\s*[,:]?\\s+(?:weil|wegen)\\s+(.{3,})$").exec(s); return `Die Schicht ${wer ? `von ${wer}` : `in ${ort}`} am ${D(vor)} ist ausgefallen${g ? `: ${text(g[1])}` : ""}`; }
    //  Zeiten
    if (hat("\\b(?:zeiten|stunden)\\b") && !nein && !hat("\\b(?:sperrzeit\\p{L}*|abrechn\\p{L}*|urlaub)\\b") && !/\d\s*(?:stunden|std)/iu.test(s)) { if (hat("\\bgeplante\\p{L}*\\s+(?:zeiten|stunden)\\b") && wer && hat("^(?:übernimm|übernehm|nimm)\\p{L}*")) return `Übernimm die Planzeit von ${wer} am ${D(vorTag)} als Ist-Zeit`;
      if (hat(`(?:\\b|\\B(?=[äöü]))${ja}\\b`) && !hat("^(?:zeig|wie|erinner)")) { if (wer) return `Gib die Stunden von ${wer}${tag && vor <= heute ? ` am ${D(vor)}` : ""} frei`; if (tag && vor <= heute) return `Gib die Ist-Zeiten ${/gestern|heute/iu.test(tag) ? tag.toLowerCase() : `am ${D(vor)}`} frei`; } }
    if (wer && !nein && (!tag || vor <= heute) && (nimm(`(?:^|[\\s,])(?:ist|steht)\\s+(?:schon\\s+|jetzt\\s+)?(?:da|hier|vor\\s+ort)$`) && s.split(" ").length < 7)) return `${wer} war heute anwesend`;
    if (ort && !wer && !nein && tag && vor <= heute && hat("\\bwurde\\s+(?:\\p{L}+\\s+)?gearbeitet$|\\bhaben\\s+(?:wir\\s+)?(?:\\p{L}+\\s+)?gearbeitet$")) return `Die Schicht in ${ort} am ${D(vor)} wurde durchgeführt`;
    if (wer && nimm(`^(?:vermerk|notier|schreib\\s+auf)\\p{L}*[\\s,]+(?:mal\\s+)?(?:bei|für|zu)\\s+(?:${WER}\\s+)+(.{4,})$`) && /\b(?:stunden?|minuten|länger|früher|später)\b/iu.test(m[1])) return `Notier zur Arbeitszeit von ${wer} am ${D(vorTag)}: ${text(m[1].replace(R(`(?:^|\\s)${TAG}(?=\\s|$)`), " "))}`;
    //  Qualität
    if (hat("\\babweichung\\b") && hat("\\b(?:meld|schreib|erfass|trag|notier|aufnehm)\\p{L}*\\b") && nach1(s)) return `Erfasse eine Abweichung${ort ? ` in ${ort}` : ""}: ${text(nach1(s))}`;
    if (hat("\\babweichung\\b") && nimm("^es\\s+(?:gab|gibt)\\s+(?:eine\\s+)?abweichung\\b[^,:]*[,:]\\s*(.{4,})$")) return `Erfasse eine Abweichung${ort ? ` in ${ort}` : ""}: ${text(m[1])}`;
    if (nimm("\\bneue\\s+ma(?:ß|ss)nahme\\s*[,:]?\\s+(?!für|in|zu|auf)(.{4,})$")) return `Lege eine Maßnahme${ort ? ` zu ${ort}` : ""} an: ${text(m[1])}`;
    if (!nein && hat("^(?:die\\s+)?ma(?:ß|ss)nahme\\s+(?:.*\\s)?(?:abgeschlossen|erledigt|fertig|umgesetzt)\\b") && !hat("\\b(?:ab|zu|bis)$")) return `Melde die Maßnahme${ort ? ` in ${ort}` : ""} erledigt`;
    if (hat("\\bma(?:ß|ss)nahme\\b")) { if (nimm("^(?:leg\\p{L}*\\s+)?(?:eine?\\s+)?neue\\s+ma(?:ß|ss)nahme\\b.*?[:,]\\s*(.{4,})$")) return `Lege eine Maßnahme${ort ? ` zu ${ort}` : ""} an: ${text(m[1])}`; if (!nein && hat("^(?:wir\\s+|ich\\s+)?hab\\p{L}*\\b.*\\b(?:gemacht|erledigt|fertig|umgesetzt|abgeschlossen)$")) return `Melde die Maßnahme${ort ? ` in ${ort}` : ""} erledigt`; }
    if (nimm("\\blektion\\s*[,:]\\s*(.{4,})$") || nimm("^(?:merk|notier)\\p{L}*\\s+(?:dir\\s+|euch\\s+)?(?:fürs\\s+nächste\\s+mal|für\\s+die\\s+zukunft)\\s*[,:]\\s*(.{4,})$")) return `Schreib eine Lektion für ${ort || "eine Baustelle"}: ${text(m[1])}`;
    //  Fragen an eine Abteilung
    if (nimm(`^(?:erkundige?\\s+dich|frag\\p{L}*(?:\\s+nach)?|klär\\p{L}*|kläre)\\s+(?:mal\\s+|bitte\\s+)*(?:beim?|mit|in|an)?\\s*(?:der|dem|die|den|das)?\\s*(${ABT_ALLE})\\s*(?:nach)?\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`)) return `Frag ${abt(m[1])}: ${gross(m[2].toLowerCase())} ${m[3]}?`;
    if (nimm(`^(?:die|der|das)?\\s*(${ABT_ALLE})\\s+(?:soll|kann|könnte)\\s+mir\\s+(?:mal\\s+|bitte\\s+)*(?:sagen|mitteilen|schreiben)\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`) || nimm(`^kann\\s+(?:mir\\s+)?(?:die|der|das)?\\s*(${ABT_ALLE})\\s+(?:mir\\s+)?(?:mal\\s+|bitte\\s+)*sagen\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`) || nimm(`^frag\\p{L}*\\s+(?:mal\\s+)?(?:die\\s+leute|jemanden?|einen)\\s+(?:vom|von\\s+der|aus\\s+dem|aus\\s+der|im|in\\s+der)\\s+(${ABT_ALLE})\\s*,?\\s+(ob|wer|wann|wie|wo|was|warum|welche\\p{L}*)\\s+(.{3,})$`)) return `Frag ${abt(m[1])}: ${gross(m[2].toLowerCase())} ${m[3]}?`;
    if (ort && nimm(`^(?:die|das|den|der)\\s+${TEAM}\\s+(?:in|auf|bei|von)\\s+${ortRe}\\s+(?:soll|muss)\\s+wissen\\s*,?\\s+(?:dass\\s+)?(.{4,})$`)) return `Gib dem Team in ${ort} Bescheid: ${text(m[1])}`;
    //  Leistungsnachweise, Unterschrift
    if ((hat("\\bkundenunterschrift\\b") && hat("\\b(?:einholen|holen|anfordern|besorgen|fehlt|brauch\\p{L}*)\\b")) || (hat("\\bauftraggeber\\b") && hat("\\b(?:soll|muss)\\b.*\\bunterschreiben$"))) return `Fordere die Unterschrift des Kunden${ort ? ` für ${ort}` : ""} an`;
    if (hat("\\bleistungsnachweise?n?\\b") && !wer && ((hat("\\bfehl(?:t|en)\\b") && hat("\\b(?:druck|erinner|mahn|nachhak)\\p{L}*\\b")) || hat("^erinner\\p{L}*\\s+(?:die|alle|unsere)\\s+(?:\\p{L}+\\s+)?an\\s+(?:die|ihre)\\s+(?:fehlenden\\s+)?leistungsnachweise$"))) return "Mahne die fehlenden Leistungsnachweise an";
    if (hat("\\bleistungsnachweise?n?\\b") && !wer && hat("^stell\\p{L}*\\b.*\\bzusammen$")) { const kw = R("\\bkw\\s*(\\d{1,2})\\b").exec(s); return `Bereite die Leistungsnachweise${ort ? ` für ${ort}` : kw ? ` der KW ${kw[1]}` : " der Woche"} vor`; }
    if (hat("\\bunterschr\\p{L}+") && hat("\\bkunden?\\b") && !nein && !hat("\\bhat\\b")) return `Fordere die Unterschrift des Kunden${ort ? ` für ${ort}` : ""} an`;
    if (hat("\\b(?:leistungsnachweise?n?|ln)\\b") && !wer) { if (hat("\\bfehlend\\p{L}*\\b|\\b(?:endlich|noch)\\b.*\\b(?:schick|abgeb|einreich)\\p{L}*\\b") && hat("\\b(?:mahn|erinner|soll|schick)\\p{L}*\\b")) return "Mahne die fehlenden Leistungsnachweise an"; if (hat("\\b(?:fertig\\s*machen|zusammenstellen|vorbereiten)\\b")) return `Bereite die Leistungsnachweise${ort ? ` für ${ort}` : " der Woche"} vor`; }
    if (ort && hat("\\bscan\\b") && !nein && hat("\\b(?:von|zu|für|gehört)\\b")) return `Ordne den Scan der Baustelle ${ort} zu`;
    //  Bericht, Ziel, Unterweisung, Kunde
    if (nimm("^(?:mein\\s+|unser\\s+)?bericht\\s+(?:für\\s+|über\\s+|zu\\s+)?(?:die|diese|der)\\s+woche\\s*:\\s*(.{3,})$")) return `Schreib den Wochenbericht: ${text(m[1])}`;
    if (nimm("^(?:den\\s+|meinen\\s+)?wochenbericht\\s+(?:jetzt\\s+)?(?:abschicken|losschicken|verschicken|raus|rausschicken)$")) return "Schreib den Wochenbericht";
    if (nimm("^(?:rundruf|durchsage|info|nachricht)\\s+an\\s+(?:alle\\s+|die\\s+)*fahrer\\s*[,:]\\s*(.{4,})$")) return `Schreib allen Fahrern: ${text(m[1])}`;
    if (wer && nimm(`^(?:${WER}\\s+)+hat\\s+(?:jetzt\\s+|nun\\s+|endlich\\s+)?(?:den|einen|seinen|ihren)\\s+(.{2,40}?)[\\s-]*(?:schein|nachweis)[\\s,]+(?:trag|erfass)\\p{L}*\\s+(?:das\\s+|ihn\\s+|es\\s+)?ein$`)) return `Trag bei ${wer} den Nachweis ${/^sipo$/iu.test(m[1]) ? "SIPO" : gross(m[1])} ein`;
    if (wer && hat("\\bpflichtunterweisung(?:en)?\\b") && hat("^(?:schick|meld|gib)\\p{L}*")) return `Weise ${wer} die Pflichtunterweisungen zu`;
    if (nimm("\\bwochenbericht\\b[^:]*:\\s*(.{3,})$")) return `Schreib den Wochenbericht: ${text(m[1])}`;
    if (nimm("^(?:setz|nimm|trag)\\p{L}*\\s+(?:als\\s+)?(?:das\\s+)?(?:wochen)?ziel\\s+(?:für\\s+)?(?:(?:die|diese)\\s+woche\\s+)?[,:]?\\s*(.{3,})$") && hat("\\bwoche\\p{L}*")) return `Setz das Wochenziel: ${text(m[1])}`;
    if (wer && hat("\\bunterw[ie]e?sen\\s+werden\\b|\\bunterweisung\\b") && !hat("\\bhat\\b")) return `Weise ${wer} die Pflichtunterweisungen zu`;
    if ((ort || kunde) && hat("\\bkundentermin\\b|\\bkunde\\b") && hat("\\b(?:vorbereiten|bereite?)\\b")) return `Bereite den Kundentermin für ${kunde || ort} vor`;
    return null;
  }
}
