// WILY HANDELN (A5, 25.12.2026) — vier Aufträge des Lohns, die der Schirm schon kann : eine Ist-Zeit oder Pause korrigieren, die Ist-Zeiten einer Woche freigeben, einen Vorschuss eintragen, einen Vorschuss löschen.
// Jede Tür ist die des Moduls (Zeiterfassung, Anträge) : sie prüft das Recht, den abgeschlossenen Monat und ob inzwischen jemand anderes etwas geändert hat. Nichts geschieht ohne « Ja ».
import { jeder } from "./alleJe1226.js"; import { abzugTeil, monatPasst } from "./abzugMonat1226.js";
import { TAGWORT, tagLesen, txt, klein, nein, stand, kwIm, rufNeu, RUECKNAHME } from "../handelnBueroHilfe.js";
import { eine, euro, betragIm, monatText, kurz, wer, tagWort } from "./geldHilfe.js";
import { berlinTag, berlinTagPlus, isoDay, dayDate } from "../../../lib/dates.js";

export const STUNDEN_TUER = Object.freeze({ IST: "istZeitSetzen", FREI: "istZeitenFreigeben", VOR: "vorschussEintragen", VOR_VIELE: "vorschuesseEintragen", VOR_WEG: "vorschussLoeschen" });
const NICHT = "Die Ist-Zeiten sind nicht gelesen. Es wird nichts geändert.", VOR_NICHT = "Die Vorschüsse sind nicht gelesen. Es wird nichts geändert.";
const WT = ["montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag"], pad = (n) => String(n).padStart(2, "0");
const uhr = (min) => `${pad(Math.floor((((min % 1440) + 1440) % 1440) / 60))}:${pad((((min % 1440) + 1440) % 1440) % 60)}`, minuten = (s) => { const m = /^(\d{1,2})(?::(\d{2}))?/.exec(txt(s)); return m ? +m[1] * 60 + +(m[2] || 0) : null; };
const std = (min) => `${(Math.round((min / 60) * 100) / 100).toLocaleString("de-DE")} Std.`;

/** « Gib Enno 100 Euro Vorschuss am 28.12.2026 » (S1 26.12) : der Tag stand nicht auf der Karte. Nur ein Tag nach heute. */
const tagSpaeter = (satz, jetzt) => { const m = new RegExp(`(?:^|\\s)(${TAGWORT})(?=[\\s,.;!]|$)`, "iu").exec(satz.replace(/,?\s*\babzug\b.*$/iu, "")), iso = m ? tagLesen(m[1], jetzt) : null; return iso && iso > berlinTag(jetzt) ? iso : null; };
/** Der gesagte Tag, und er liegt nie in der Zukunft : « gestern », « am 21. », « 21.12. », « Montag » (der letzte). `null` : keiner gesagt. */
export function tagVorbei(satz, jetzt = new Date()) {
  const s = klein(satz), heute = berlinTag(jetzt); if (/\bvorgestern\b/u.test(s)) return berlinTagPlus(heute, -2); if (/\bgestern\b/u.test(s)) return berlinTagPlus(heute, -1); if (/\bheute\b/u.test(s)) return heute;
  const m = /(?:^|\s)(\d{1,2})\.(?:\s?(\d{1,2})\.)?(\d{4}|\d{2}(?!\d))?(?=[\s,:;!?]|$)/u.exec(s);
  if (m) {
    const [J, M] = heute.split("-").map(Number); let j = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : J, mo = m[2] ? +m[2] : M; const iso = () => `${j}-${pad(mo)}-${pad(+m[1])}`;
    if (iso() > heute && !m[3]) { if (m[2]) j -= 1; else if (mo === 1) { mo = 12; j -= 1; } else mo -= 1; }
    const d = new Date(`${iso()}T12:00:00Z`); return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== iso() ? null : iso();
  }
  const i = WT.findIndex((w) => new RegExp(`\\b${w}\\b`, "u").test(s)); if (i < 0) return null; const h = (new Date(`${heute}T12:00:00Z`).getUTCDay() + 6) % 7; return berlinTagPlus(heute, -(((h - i + 7) % 7) || 7));
}
const ZAHL = { eine: 1, einer: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12 };
/** Was gesagt ist : { von, bis } · { netto } · { pause }, in Minuten seit Mitternacht oder Minuten. */
export function zeitIm(satz) {
  const s = klein(satz).replace(/(\d{1,2})\.(\d{2})\s*uhr/gu, "$1:$2 uhr"), r = {}, pause = /\bpausen?\b/u.test(s);
  const u = /\b(?:von\s+)?(\d{1,2}(?::\d{2})?)\s*(?:uhr\s*)?(?:bis|–|-)\s*(\d{1,2}(?::\d{2})?)(?:\s*uhr)?(?!\s*(?:\.|std|stunden|min|h\b))/u.exec(s); if (u && minuten(u[1]) <= 1440 && minuten(u[2]) <= 1440 && !/^\d{1,2}$/.test(u[1] + u[2])) { r.von = uhr(minuten(u[1])); r.bis = uhr(minuten(u[2])); }
  if (!r.von) { const b = /\bbeginn\s+(?:um\s+|erst\s+um\s+)?(\d{1,2}(?::\d{2})?)\s*uhr\b/u.exec(s); if (b && minuten(b[1]) < 1440) { r.beginn = uhr(minuten(b[1])); if (!pause) return r; } }   // A5 25.12 : « kam erst um 7:30 » : das Ende bleibt
  if (!r.von) { const e = /\bbis\s+(\d{1,2}(?::\d{2})?)\s*uhr\b/u.exec(s); if (e && minuten(e[1]) <= 1440) { r.ende = uhr(minuten(e[1])); if (!pause) return r; } }   // « bis 18 Uhr » : der Beginn bleibt
  if (pause) { const m = /\b(?:nur\s+)?(\d{1,3})\s*(?:min\b|minuten)/u.exec(s); r.pause = /\b(?:keine|ohne)\s+pausen?\b/u.test(s) ? 0 : m ? +m[1] : /\b(?:halbe?n?)\s+stunde/u.test(s) ? 30 : /\bdreiviertel\s*stunde/u.test(s) ? 45 : /\bviertel\s*stunde/u.test(s) ? 15 : /\b(?:eine|1)\s+(?:ganze\s+)?stunde/u.test(s) ? 60 : null; }
  if (r.pause != null) return r;
  const n = new RegExp(`\\b(\\d{1,2}(?:[.,]\\d{1,2})?|${Object.keys(ZAHL).join("|")})\\s*(?:std\\b|stunden?\\b|h\\b)`, "gu"), alle = [...s.matchAll(n)].filter((x) => !/\b(?:nicht|statt|anstatt|keine)\s*$/u.test(s.slice(0, x.index)));
  if (!r.von && alle.length === 1) r.netto = Math.round((ZAHL[alle[0][1]] || Number(alle[0][1].replace(",", "."))) * 60); if (!r.von && alle.length > 1) r.mehrere = true;
  return r;
}

/** Die Zeilen der Zeiterfassung für eine Woche, gelesen wie der Schirm sie liest ; `null` : eine Lesung fehlt. */
async function zeilenDerWoche(o, week) {
  if (o.lesen && o.lesen.zeitzeilen) return o.lesen.zeitzeilen(week);
  const [ist, anwesen, durchfuehrung, conf, zusatz, antraege, { zeitbefundAus }] = await Promise.all([stand("state:ist", {}), stand("state:anwesen", {}), stand("state:durchfuehrung", {}), stand("state:conf", {}), stand("state:zeitbefunde", {}), stand("state:antraege", []), import("../../zeitbefund/adapter.js")]);
  if (![ist, anwesen, durchfuehrung, conf, zusatz, antraege].every(Boolean)) return null;
  return zeitbefundAus({ ist, anwesen, durchfuehrung, conf, zusatz, antraege: Array.isArray(antraege) ? antraege : [], week }).filter((z) => z.plan && z.ort);
}
const wochenVon = (o) => { const w = (o.welt && o.welt.data && o.welt.data.weeks) || []; return Array.isArray(w) ? w.filter((x) => x && x.monday) : []; };
const wocheMit = (o, tag) => wochenVon(o).find((w) => { const a = isoDay(dayDate(w.monday, 0)); return tag >= a && tag <= berlinTagPlus(a, 6); });
const monatZu = async (o, monat) => { const S = await (o.lesen && o.lesen.abschluss ? o.lesen.abschluss() : stand("state:monatsabschluss", {})); return !S ? null : (S[monat] || {}).status === "geschlossen"; };
const darfFrei = async (drole) => (await import("../../zeitbefund/abrechnung.js")).istFreigabeRolleFehler(drole) === "";
const zelle = (z) => ({ sid: z.sid || null, tag: z.tag, person: z.person, ort: z.ort, planNetto: z.plan ? z.plan.netto : null }), sieht = (z) => ({ von: txt(z.ist && z.ist.von), bis: txt(z.ist && z.ist.bis), pause: (z.ist && z.ist.pause) ?? null, abgleich: txt(z.ist && z.ist.abgleich) || null });

const BSP = "Zum Beispiel: Korrigiere die Arbeitszeit von Max Muster gestern: 10 Stunden. Oder: Ändere die Pause von Max Muster am 21.12.: 30 Minuten";
async function istLesen(o) {
  const p = eine(o.satz, o, { muss: `Für wen? ${BSP}` }); if (p.halt) return p; const heute = berlinTag(o.jetzt), tag = tagVorbei(o.satz.replace(/\bab\s+/giu, ""), o.jetzt), Z = zeitIm(o.satz), zeilen = [["Person", p.person.name]];
  if (!tag) return { zeilen, halt: `An welchem Tag? ${BSP.replace(/Max Muster/gu, p.person.name)}` }; zeilen.push(["Tag", tagWort(tag)]); if (tag > heute) return { zeilen, halt: "Dieser Tag kommt erst noch. Eine Arbeitszeit gibt es erst danach." };
  if (Z.mehrere) return { zeilen, halt: "Bitte nur eine Stundenzahl nennen." }; if (Z.von == null && Z.beginn == null && Z.ende == null && Z.netto == null && Z.pause == null) return { zeilen, halt: `Welche Zeit? ${BSP.replace(/Max Muster/gu, p.person.name)}` };
  const w = wocheMit(o, tag); if (!w) return { zeilen, halt: "Für diesen Tag ist kein Wochenplan geladen. Öffne die Woche im Wochenplan und sag es dann noch einmal." };
  const alle = await zeilenDerWoche(o, w); if (!alle) return { zeilen, halt: NICHT }; const l = alle.filter((z) => z.tag === tag && z.person && (z.person.maId ? txt(z.person.maId) === p.person.maId : klein(z.person.name) === klein(p.person.name)));
  if (!l.length) return { zeilen, halt: `${p.person.name} hat an diesem Tag keine Schicht im Plan. Ohne Schicht gibt es keine Ist-Zeit.` };
  const s = klein(o.satz), mitOrt = l.length > 1 ? l.filter((z) => txt(z.plan.baustelle) && s.includes(klein(z.plan.baustelle))) : l; if (mitOrt.length !== 1) return { zeilen: [...zeilen, ["Schichten", l.map((z) => `${z.plan.baustelle} ${z.plan.von}–${z.plan.bis}`).join(", ")]], halt: "An diesem Tag sind es mehrere Schichten. Nenn bitte die Baustelle dazu." };
  const z = mitOrt[0], alt = sieht(z), planPause = z.plan.von && z.plan.bis && z.plan.netto ? (((minuten(z.plan.bis) - minuten(z.plan.von)) % 1440) + 1440) % 1440 - z.plan.netto : 0, vonAlt = alt.von || txt(z.plan.von), bisAlt = alt.bis || txt(z.plan.bis); if (!vonAlt || (Z.pause != null && !bisAlt)) return { zeilen, halt: "Für diese Schicht steht keine Uhrzeit im Plan. Nenn bitte Beginn und Ende, zum Beispiel: von 7:00 bis 17:30 Uhr" };
  let von = vonAlt, bis = bisAlt, pause = alt.pause; const pauseSonst = alt.pause ?? Math.max(0, planPause);
  if (Z.pause != null) pause = Z.pause; if (Z.von != null) { von = Z.von; bis = Z.bis; } else if (Z.beginn != null) von = Z.beginn; else if (Z.ende != null) bis = Z.ende; else if (Z.pause == null) { pause = Math.max(pauseSonst, Z.netto > 540 ? 45 : Z.netto > 360 ? 30 : 0); if (Z.netto <= 0 || Z.netto + pause >= 1440) return { zeilen, halt: "Diese Stundenzahl kann nicht stimmen." }; bis = uhr(minuten(von) + Z.netto + pause); }
  zeilen.push(["Baustelle", txt(z.plan.baustelle) || "ohne Namen"], ["Bisher", alt.von ? `${alt.von}–${alt.bis || "offen"}${alt.pause != null ? `, Pause ${alt.pause} Minuten` : ""}` : `nach Plan ${z.plan.von}–${z.plan.bis}`], ["Neu", `${von}–${bis}${pause != null ? `, Pause ${pause} Minuten` : ""}`]);
  const brutto = (((minuten(bis) - minuten(von)) % 1440) + 1440) % 1440, rechne = pause ?? pauseSonst; if (rechne >= brutto) return { zeilen, halt: "Die Pause ist länger als die Schicht." }; zeilen.push(["Arbeitszeit", std(brutto - rechne)]);
  if (alt.von === von && alt.bis === bis && alt.pause === pause) return { zeilen, halt: "Genau so ist es schon eingetragen." };
  const zu = await monatZu(o, tag.slice(0, 7)); if (zu == null) return { zeilen, halt: NICHT }; if (zu) return { zeilen, halt: `${monatText(tag.slice(0, 7))} ist abgeschlossen. Das geht: zuerst den Monat wieder öffnen, sag: Öffne den Monat ${monatText(tag.slice(0, 7))} wieder: Arbeitszeit falsch` };
  const [{ istRueckfrage }, frei] = await Promise.all([import("../../zeitbefund/zeiterfassung.js"), darfFrei(o.kontext.drole)]), frage = istRueckfrage(z.plan, von, bis);
  return { zeilen, offen: [...(frage ? [`Bitte genau hinsehen: ${frage.replace(/\s*So speichern\?\s*$/u, "")}`] : []), ...(Z.netto != null ? [`Der Beginn bleibt ${von} Uhr, das Ende ist daraus gerechnet.`] : []), frei ? "Diese Zeit gilt danach für den Lohn." : "Freigeben muss sie danach die Einsatzleitung."],
    schritt: { porte: STUNDEN_TUER.IST, args: { ...zelle(z), ab: von, bis, pause, plan: { von: z.plan.von, bis: z.plan.bis }, vorher: alt, lang: !!frage, ...wer(o) }, text: `Die Arbeitszeit von ${p.person.name} am ${tagWort(tag)} auf ${von}–${bis}${pause != null ? ` mit ${pause} Minuten Pause` : ""} setzen` } };
}

async function freiLesen(o) {
  const p = eine(o.satz, o); if (p.halt) return p; const heute = berlinTag(o.jetzt); if (!(await darfFrei(o.kontext.drole))) return { halt: "Ist-Zeiten gibt frei, wer dieses Recht hat, zum Beispiel die Einsatzleitung. Dein Profil darf das nicht." };
  const kw = kwIm(o.satz), tag = tagVorbei(o.satz, o.jetzt), s = klein(o.satz), wochen = wochenVon(o), montag = (iso) => berlinTagPlus(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));
  const start = kw ? null : tag ? montag(tag) : /\b(?:letzte|vergangene|vorige)\w*\s+woche\b/u.test(s) ? berlinTagPlus(montag(heute), -7) : /\bdiese\w*\s+woche\b/u.test(s) ? montag(heute) : null;
  const w = kw ? wochen.filter((x) => +x.kw === kw || new RegExp(`\\b0?${kw}\\b`).test(txt(x.tag))).sort((a, b) => (isoDay(dayDate(b.monday, 0)) <= heute) - (isoDay(dayDate(a.monday, 0)) <= heute) || isoDay(dayDate(b.monday, 0)).localeCompare(isoDay(dayDate(a.monday, 0))))[0] : start ? wochen.find((x) => isoDay(dayDate(x.monday, 0)) === start) : null;
  if (!kw && !start) return { halt: "Für welche Woche? Zum Beispiel: Gib die Stunden der KW 51 frei" }; if (!w) return { halt: "Diese Woche ist nicht geladen. Öffne sie im Wochenplan und sag es dann noch einmal." };
  const Z = await zeilenDerWoche(o, w); if (!Z) return { halt: NICHT }; const da = Z.filter((z) => z.tag < heute && (!tag || z.tag === tag) && (!p.person || (z.person.maId ? txt(z.person.maId) === p.person.maId : klein(z.person.name) === klein(p.person.name))) && !(z.praesenz && z.praesenz.status === "abwesend"));
  const a = isoDay(dayDate(w.monday, 0)), kopf = [["Zeitraum", tag ? tagWort(tag) : `${tagWort(a)} bis ${tagWort(berlinTagPlus(a, 6))}`], ...(p.person ? [["Person", p.person.name]] : [])], voll = da.filter((z) => z.ist && z.ist.von && z.ist.bis), offen = voll.filter((z) => txt(z.ist.abgleich) !== "ok"), ohne = da.length - voll.length;
  if (!offen.length) return { zeilen: kopf, halt: voll.length ? `Alle ${voll.length} eingetragenen Ist-Zeiten sind schon freigegeben.${ohne ? ` Bei ${ohne} Schichten fehlt die Ist-Zeit noch.` : ""}` : `In dieser Zeit ist keine vollständige Ist-Zeit eingetragen.${ohne ? ` Es fehlen ${ohne}. Sag: Fordere die fehlenden Ist-Zeiten an` : ""}` };
  const zuM = []; for (const m of [...new Set(offen.map((z) => z.tag.slice(0, 7)))]) { const zu = await monatZu(o, m); if (zu == null) return { zeilen: kopf, halt: NICHT }; if (zu) zuM.push(m); } const l = offen.filter((z) => !zuM.includes(z.tag.slice(0, 7))); if (!l.length) return { zeilen: kopf, halt: `${zuM.map(monatText).join(" und ")} ist abgeschlossen. Es wird nichts geändert.` };
  const anders = l.filter((z) => z.ist.von !== z.plan.von || z.ist.bis !== z.plan.bis), namen = [...new Set(l.map((z) => txt(z.person.name)))];
  return { zeilen: [...kopf, ["Ist-Zeiten", String(l.length)], [`Personen (${namen.length})`, kurz(namen, 12)], ...(anders.length ? [["Anders als geplant", kurz(anders.map((z) => `${z.person.name} ${tagWort(z.tag)} ${z.ist.von}–${z.ist.bis}`), 8)]] : [])],
    offen: [...(ohne ? [`Bei ${ohne} ${ohne === 1 ? "Schicht" : "Schichten"} fehlt die Ist-Zeit, sie ${ohne === 1 ? "bleibt" : "bleiben"} offen.`] : []), ...(zuM.length ? [`${zuM.map(monatText).join(" und ")} ist abgeschlossen, diese Tage bleiben, wie sie sind.`] : []), "Danach zählen für den Lohn und den Leistungsnachweis die Ist-Zeiten."],
    schritt: { porte: STUNDEN_TUER.FREI, args: { liste: l.map((z) => ({ ...zelle(z), ...sieht(z) })), ...wer(o) }, text: `${l.length} ${l.length === 1 ? "Ist-Zeit" : "Ist-Zeiten"} freigeben` } };
}

// ---- Vorschuss eintragen, Vorschuss löschen
const antragRepo = async () => (await import("../../antraege/repository.js")).sonstigeAntraegeRepository, cent = (v) => Math.round((Number(v) || 0) * 100);
async function vorschuesse(o) { if (o && o.lesen && o.lesen.vorschuesse) return o.lesen.vorschuesse(); const [u, { leseFehlerFuer }] = await Promise.all([(await antragRepo()).uebersicht(), import("../../../lib/leseFehler.js")]); return u && Array.isArray(u.antraege) && !leseFehlerFuer("state:sonstige_antraege") ? u.antraege : null; }
const seine = (l, p) => l.filter((a) => a && a.typ === "vorschuss" && !a.geloescht && !a.deletedAt && (a.mitarbeiterId ? txt(a.mitarbeiterId) === p.maId : klein(a.name) === klein(p.name))), lebend = (a) => !["abgelehnt", "entfallen"].includes(a.status);
const darfVor = async (drole) => (await import("../../antraege/logic.js")).kannBearbeiten(drole, "vorschuss"), wannText = (a) => tagWort(berlinTag(new Date(a.createdAt || a.erstellt || 0)));
/** « 300 Vorschuss », « Vorschuss 300 » : hier ist die nackte Zahl der Betrag. */
const betragVor = (s) => { const b = betragIm(s); if (b != null) return b; const m = /\b(\d{2,5}(?:,\d{1,2})?)\s+(?:vorschuss|bar)\b|\bvorschuss\s+(?:von\s+|über\s+)?(\d{2,5}(?:,\d{1,2})?)(?![\d.])/iu.exec(s); return m ? Number((m[1] || m[2]).replace(",", ".")) : null; };
export async function vorNeuLesen(o) {
  if (!(await darfVor(o.kontext.drole))) return { halt: "Einen Vorschuss trägt die Lohnbuchhaltung oder die Geschäftsführung ein." }; const BV = "Zum Beispiel: Trag für Max Muster 300 € Vorschuss ein";
  const p = eine(o.satz, o, { muss: `Für wen? ${BV}` }); if (p.halt) return p; const b = betragVor(o.satz), zeilen = [["Person", p.person.name]]; if (Number.isNaN(b)) return { zeilen, halt: "Bitte nur einen Betrag nennen." }; if (!b) return { zeilen, halt: `Welcher Betrag? ${BV.replace("Max Muster", p.person.name)}` };
  if (b > 5000) return { zeilen, halt: "Das ist ein ungewöhnlich hoher Vorschuss. Bitte prüf den Betrag." }; const alle = await vorschuesse(o); if (!alle) return { zeilen, halt: VOR_NICHT };
  const l = seine(alle, p.person).filter(lebend), warten = l.filter((a) => ["beantragt", "kollege", "pruefung", "rueckfrage"].includes(a.status)); if (warten.length) return { zeilen: [...zeilen, ["Wartet auf Antwort", warten.map((a) => euro(a.betrag)).join(", ")]], halt: `Von ${p.person.name} wartet schon ein Antrag. Das geht: Genehmige den Vorschuss von ${p.person.name}` };
  const bar = /\bbar\b/iu.test(o.satz), tag = tagVorbei(o.satz, o.jetzt) || berlinTag(o.jetzt), spaeter = bar ? null : tagSpaeter(o.satz, o.jetzt), grund = `Vom Büro eingetragen${bar ? `, bar ausgezahlt am ${tagWort(tag)}` : spaeter ? `, auszahlen am ${tagWort(spaeter)}` : ""}`, gleich = l.find((a) => cent(a.betrag) === cent(b) && a.status === "genehmigt");
  const ab = abzugTeil(o.satz, o.jetzt), mp = ab && monatPasst(ab, (await import("../../antraege/logic.js")).abzugFaelligkeit(o.jetzt.toISOString()).slice(0, 7), "Abzug im"); if (mp && mp.halt) return { zeilen: [...zeilen, ["Betrag", euro(b)]], halt: mp.halt };   // S1 26.12 : « Abzug im Februar » (abzugMonat1226.js)
  return { zeilen: [...zeilen, ["Betrag", euro(b)], ...(mp ? [["Abzug vom Lohn", monatText(mp.monat)]] : []), ["Notiz", grund]], offen: [...(gleich ? [`Achtung: Ein Vorschuss über ${euro(b)} vom ${wannText(gleich)} steht schon drin.`] : []), "Wily überweist kein Geld. Der Betrag wird später vom Lohn abgezogen.", `${p.person.name} bekommt eine Nachricht.`],
    schritt: { porte: STUNDEN_TUER.VOR, args: { ruf: `wily-${rufNeu()}`, maId: p.person.maId, name: p.person.name, betrag: b, grund, ...(mp ? { abzugMonat: mp.monat } : {}), ...wer(o) }, text: `Einen Vorschuss von ${euro(b)} für ${p.person.name} eintragen und genehmigen${mp ? `, Abzug im Lohn ${monatText(mp.monat)}` : ""}` } };
}
async function vorWegLesen(o) {
  if (!(await darfVor(o.kontext.drole))) return { halt: "Einen Vorschuss löscht die Lohnbuchhaltung oder die Geschäftsführung." }; const p = eine(o.satz, o, { muss: "Von wem? Zum Beispiel: Lösch den Vorschuss von Max Muster: doppelt eingetragen" }); if (p.halt) return p;
  const alle = await vorschuesse(o), zeilen = [["Person", p.person.name]]; if (!alle) return { zeilen, halt: VOR_NICHT }; const l = seine(alle, p.person).filter(lebend).sort((a, b) => txt(b.createdAt).localeCompare(txt(a.createdAt))); if (!l.length) return { zeilen, halt: `Bei ${p.person.name} ist kein Vorschuss eingetragen.` };
  const b = betragVor(o.satz), frei = l.filter((a) => !(Array.isArray(a.abzuege) && a.abzuege.length) && !a.abzugMonat && a.status !== "abgezogen"), t = b == null || Number.isNaN(b) ? frei : frei.filter((a) => cent(a.betrag) === cent(b)), wort = (a) => `${euro(a.betrag)} vom ${wannText(a)}`;
  if (!frei.length) return { zeilen: [...zeilen, ["Vorschuss", l.map(wort).join(", ")]], halt: `Dieser Vorschuss ist schon vom Lohn abgezogen. Das geht: zuerst den Abzug zurücknehmen, sag: Storniere den Abzug von ${p.person.name}: doppelt eingetragen` }; if (!t.length) return { zeilen: [...zeilen, ["Eingetragen", frei.map(wort).join(", ")]], halt: "Diesen Betrag finde ich nicht." };
  if (new Set(t.map((a) => cent(a.betrag))).size > 1) return { zeilen: [...zeilen, ["Eingetragen", t.map(wort).join(", ")]], halt: "Es sind mehrere. Nenn bitte den Betrag dazu." };
  const doppelt = /\b(?:doppelt|zweimal)\b/iu.test(o.satz), grund = doppelt ? "doppelt eingetragen" : txt((/(?::\s+|\bwegen\s+|\bweil\s+|\bgrund:?\s+)(.+?)[.!]*$/iu.exec(o.satz) || [])[1]); if (!grund) return { zeilen: [...zeilen, ["Vorschuss", wort(t[0])]], halt: `Dafür braucht es einen Grund. Zum Beispiel: Lösch den Vorschuss von ${p.person.name}: doppelt eingetragen` };
  return { zeilen: [...zeilen, ["Vorschuss", wort(t[0])], ["Grund", grund], ...(t.length > 1 ? [["Bleibt stehen", t.slice(1).map(wort).join(", ")]] : [])], offen: [...(doppelt && t.length === 1 ? [`Es ist nur ein Vorschuss über ${euro(t[0].betrag)} eingetragen. Danach steht keiner mehr da.`] : []), "Der Eintrag liegt danach im Papierkorb."],
    schritt: { porte: STUNDEN_TUER.VOR_WEG, args: { id: t[0].id, status: t[0].status, betrag: t[0].betrag, grund, ...wer(o) }, text: `Den Vorschuss von ${euro(t[0].betrag)} bei ${p.person.name} löschen` } };
}

const KEINE_FRAGE = (s) => !/\?\s*$/u.test(s), ZEITWORT = /\b(?:arbeitszeit(?:en)?|ist-?\s?zeit(?:en)?|stunden|std|pausen?)\b/iu, GELDWORT = /(?:^|[^\p{L}])(?:stundens[aä]tz\w*|stundenl[oö]hn\w*|überstunden|plusstunden|minusstunden|nachtrag\w*|soll-?stunden|euro|€)/iu;
export const STUNDEN_GESTEN = Object.freeze([
  { id: "ist-aendern", titel: "Arbeitszeit korrigieren", auftrag: "aufgabe-zuweisen", ansichten: ["lohnauto", "lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:korrigier\S*|änder\S*|berichtig\S*|setz\S*|trag\S*)\s+(?:bitte\s+)?(?:die\s+|den\s+)?(?:geleisteten?\s+)?(?:arbeitszeit(?:en)?|ist-?\s?zeit(?:en)?|stunden|pausen?)\b/iu, passt: (s) => KEINE_FRAGE(s) && !GELDWORT.test(s) && !/\b(?:abfahrt|treffpunkt|schicht\s+auf|baustelle\s+auf)\b/iu.test(s), lesen: istLesen },
  { id: "ist-frei", titel: "Arbeitszeiten freigeben", auftrag: "aufgabe-zuweisen", ansichten: ["lohnauto", "lohnmonat"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:gib|gebe?)\b.*\bfrei\b|^(?:die\s+|alle\s+)*(?:ist-?\s?zeiten|stunden|arbeitszeiten)\b.*\bfreigeben\b/iu, passt: (s) => KEINE_FRAGE(s) && ZEITWORT.test(s) && !GELDWORT.test(s) && !/\b(?:lohn|löhne|abrechnung\w*|urlaub\w*)\b/iu.test(s), lesen: freiLesen },
  { id: "vorschuss-neu", titel: "Vorschuss eintragen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn", "antr"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:trag|erfass|buch|vermerk|notier)\S*\b.*\bvorschuss\b/iu, passt: KEINE_FRAGE, lesen: jeder(vorNeuLesen, { lesen: { vorschuesse: (o) => vorschuesse(o) }, je: /^Betrag$/u }) },
  { id: "vorschuss-weg", titel: "Vorschuss löschen", auftrag: "aufgabe-zuweisen", ansichten: ["lohn", "antr"], recht: ["lohn"], re: /^(?:bitte\s+)?(?:lösch|streich|entfern|stornier|nimm)\S*\s+(?:den|einen|der|diesen)?\s*(?:doppelten\s+)?vorschuss\b/iu, passt: (s) => KEINE_FRAGE(s) && !/\b(?:abzug|vom\s+lohn)\b/iu.test(s), lesen: vorWegLesen },
]);
export const istStundenOrdre = (s) => STUNDEN_GESTEN.some((g) => g.re.test(s) && (!g.passt || g.passt(s)));

const zbRepo = async () => (await import("../../zeitbefund/repository.js")).zeitbefundRepository, fehler = (e) => txt(e && e.message) || "Das hat nicht geklappt.";
export const stundenTueren = () => ({
  [STUNDEN_TUER.IST]: async ({ sid, tag, person, ort, planNetto, ab, bis, pause, plan, vorher, lang, profil, von } = {}) => {   // `von` : wer es tut (auftragLauf.js) ; der Beginn heißt `ab`
    const { istMarkeNachKorrektur } = await import("../../zeitbefund/abrechnung.js"), R = await zbRepo(); let r;
    try { r = await R.istSetzen({ sid, tag, person, ort, von: ab, bis, pause, abgleich: istMarkeNachKorrektur({ rolle: profil, vorher: { ...vorher, st: vorher.abgleich }, von: ab, bis, plan }), planNetto, akteur: von || profil, rolle: profil, kanal: "lohn", langBestaetigt: lang === true, erwartet: { von: vorher.von, bis: vorher.bis, pause: vorher.pause } }); } catch (e) { return nein("abgelehnt", fehler(e)); }
    return { ok: true, neu: !r.schon };
  },
  istZeitSetzenZurueck: async ({ sid, tag, person, ort, planNetto, ab, bis, pause, vorher, profil, ergebnis, von } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen."); const R = await zbRepo();
    try { await R.istSetzen({ sid, tag, person, ort, von: vorher.von, bis: vorher.bis, pause: vorher.pause, abgleich: vorher.abgleich, planNetto, akteur: von || profil, rolle: profil, kanal: "lohn", grund: RUECKNAHME, langBestaetigt: true, erwartet: { von: ab, bis, pause } }); } catch (e) { return nein("abgelehnt", fehler(e)); } return { ok: true };
  },
  [STUNDEN_TUER.FREI]: async ({ liste = [], profil, von } = {}) => {
    const R = await zbRepo(), fertig = [], rest = []; for (const [i, z] of liste.entries()) { try { await R.istSetzen({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, von: z.von, bis: z.bis, pause: z.pause, abgleich: "ok", planNetto: z.planNetto, akteur: von || profil, rolle: profil, kanal: "lohn", langBestaetigt: true, erwartet: { von: z.von, bis: z.bis, pause: z.pause } }); fertig.push(i); } catch (e) { rest.push(`${txt(z.person && z.person.name)}, ${tagWort(z.tag)}: ${fehler(e)}`); } }
    return fertig.length ? { ok: true, neu: fertig, hinweis: `${fertig.length} von ${liste.length} freigegeben.${rest.length ? ` Nicht freigegeben: ${kurz(rest, 3)}` : ""}` } : nein("nicht_frei", rest.length ? kurz(rest, 3) : "Es wurde nichts freigegeben.");
  },
  istZeitenFreigebenZurueck: async ({ liste = [], profil, ergebnis, von } = {}) => {
    const l = ((ergebnis && ergebnis.neu) || []).map((i) => liste[i]).filter(Boolean); if (!l.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const R = await zbRepo(); let n = 0, letzter = "";
    for (const z of l) { try { await R.istSetzen({ sid: z.sid, tag: z.tag, person: z.person, ort: z.ort, von: z.von, bis: z.bis, pause: z.pause, abgleich: z.abgleich || "offen", planNetto: z.planNetto, akteur: von || profil, rolle: profil, kanal: "lohn", grund: RUECKNAHME, langBestaetigt: true, erwartet: { von: z.von, bis: z.bis, pause: z.pause } }); n += 1; } catch (e) { letzter = fehler(e); } } return n === l.length ? { ok: true } : nein("teilweise", `${n} von ${l.length} sind wieder offen. ${letzter}`);
  },
  [STUNDEN_TUER.VOR]: async ({ ruf, maId, name, betrag, grund, abzugMonat = null, profil } = {}) => {
    if (!(await darfVor(profil))) return nein("recht", "Einen Vorschuss trägt die Lohnbuchhaltung oder die Geschäftsführung ein."); const R = await antragRepo(); let a;
    try { a = await R.antragStellen({ typ: "vorschuss", id: ruf, mitarbeiterId: maId, name, betrag, grund, schichtRef: null, zielMitarbeiterId: null, dateiId: null, fname: null }); } catch (e) { return nein("abgelehnt", fehler(e)); }
    if (a.id !== ruf) return nein("schon_da", "Ein gleicher Antrag ist gerade eben schon eingegangen. Es wurde kein zweiter eingetragen."); if (a.status === "genehmigt") return { ok: true, neu: false, id: a.id };
    try { const r = await R.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "", bearbeitetVon: profil, ...(abzugMonat ? { abzugMonat } : {}) }); return { ok: true, neu: true, id: a.id, am: (r && r.updatedAt) || null }; } catch (e) { return { ok: true, neu: true, id: a.id, hinweis: `Eingetragen, aber noch nicht genehmigt: ${fehler(e)}` }; }
  },
  // S1 26.12 : der Vorschuss für viele. Geprüft wird jede Person wie allein ; eingetragen wird einmal, für alle oder für niemand.
  [STUNDEN_TUER.VOR_VIELE]: async ({ liste = [], abzugMonat = null, profil } = {}) => {
    if (!(await darfVor(profil))) return nein("recht", "Einen Vorschuss trägt die Lohnbuchhaltung oder die Geschäftsführung ein."); let r;
    try { r = await (await antragRepo()).antragStellen({ viele: liste.map((e) => ({ id: e.ruf, mitarbeiterId: e.maId, name: e.name, betrag: e.betrag, grund: e.grund })), bearbeitetVon: profil, abzugMonat }); } catch (e) { return nein("abgelehnt", `${fehler(e)} Es ist für niemanden etwas eingetragen.`); }
    return { ok: true, neu: r.neu.length > 0, ids: r.neu, ...(r.offen.length ? { hinweis: `Eingetragen, aber noch nicht genehmigt: ${r.offen.join(", ")}${r.fehler ? `. ${fehler(r.fehler)}` : ""}` } : {}) };
  },
  vorschuesseEintragenZurueck: async ({ profil, ergebnis } = {}) => {
    const ids = (ergebnis && ergebnis.ids) || []; if (!ids.length) return nein("nichts", "Hier ist nichts zurückzunehmen."); const l = await vorschuesse(null); if (!l) return nein("nicht_gelesen", VOR_NICHT); const da = l.filter((x) => x && ids.includes(x.id) && !x.geloescht); if (!da.length) return { ok: true, hinweis: "Die Einträge sind schon weg." };
    const ab = da.filter((a) => (a.abzuege || []).length || a.abzugMonat); if (ab.length) return nein("abgezogen", `Schon vom Lohn abgezogen: ${ab.map((a) => a.name).join(", ")}. Nimm zuerst den Abzug zurück.`); if (!(await darfVor(profil))) return nein("recht", "Das darf dein Profil nicht.");
    try { await (await antragRepo()).antragLoeschen(da.map((a) => a.id), RUECKNAHME); } catch (e) { return nein("abgelehnt", fehler(e)); } return { ok: true };
  },
  vorschussEintragenZurueck: async ({ profil, ergebnis } = {}) => {
    if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen."); const l = await vorschuesse(null), a = l && l.find((x) => x && x.id === ergebnis.id); if (!l) return nein("nicht_gelesen", VOR_NICHT); if (!a || a.geloescht) return { ok: true, hinweis: "Der Eintrag ist schon weg." };
    if ((a.abzuege || []).length || a.abzugMonat) return nein("abgezogen", "Dieser Vorschuss ist schon vom Lohn abgezogen. Nimm zuerst den Abzug zurück."); if (!(await darfVor(profil))) return nein("recht", "Das darf dein Profil nicht."); try { await (await antragRepo()).antragLoeschen(a.id, RUECKNAHME); } catch (e) { return nein("abgelehnt", fehler(e)); } return { ok: true };
  },
  [STUNDEN_TUER.VOR_WEG]: async ({ id, status, betrag, grund, profil } = {}) => {
    if (!(await darfVor(profil))) return nein("recht", "Einen Vorschuss löscht die Lohnbuchhaltung oder die Geschäftsführung."); const l = await vorschuesse(null); if (!l) return nein("nicht_gelesen", VOR_NICHT); const a = l.find((x) => x && x.id === id); if (!a || a.geloescht) return { ok: true, neu: false, hinweis: "Der Vorschuss ist schon gelöscht." };
    if (a.status !== status || cent(a.betrag) !== cent(betrag)) return nein("geaendert", "Der Vorschuss wurde inzwischen geändert. Es wurde nichts gelöscht."); try { await (await antragRepo()).antragLoeschen(id, grund); } catch (e) { return nein("abgelehnt", fehler(e)); } return { ok: true, neu: true };
  },
  vorschussLoeschenZurueck: async ({ id, profil, ergebnis, von } = {}) => { if (!ergebnis || !ergebnis.neu) return nein("nichts", "Hier ist nichts zurückzunehmen."); try { await (await antragRepo()).antragWiederherstellen({ id, grund: RUECKNAHME, akteur: von || profil, rolle: profil }); } catch (e) { return nein("abgelehnt", fehler(e)); } return { ok: true }; },
});
