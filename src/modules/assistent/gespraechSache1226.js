// WILY · DIE SACHE, VON DER GERADE DIE REDE IST (S1, 26.12.2026) — aufgerufen von gespraech1226.js. PUR.
// Eine Antwort zählt Dinge auf : Tankanfragen, Leistungsnachweise, Rechnungen, Vorschüsse, Anträge, Aufgaben, Pannen, Abweichungen. Wily merkt sich jede Zeile als Sache, mit Person, Ort, Tag und Nummer.
// « gib sie frei », « der ist gut », « zeig mir den ältesten », « von wem ist die? », « gib ihm die Hälfte » meinen dann genau sie. Stehen mehrere da, fragt Wily welche. Jeder Auftrag wird eine Karte mit « Ja ».
import { euroGesagt } from "../../lib/format.js"; import { txt, klein } from "./handelnBueroHilfe.js"; import { nenntTeil } from "./gespraechWort1226.js";
const TAG = /(\d{2}\.\d{2}\.\d{4})/u, tagIn = (t) => (TAG.exec(t) || [])[1] || "", iso = (d) => (d ? d.split(".").reverse().join("-") : "9999"), einer = (l, t) => { const da = (l || []).filter((n) => t.includes(n)); return da.length === 1 ? da[0] : ""; };
const ART = [
  ["tank", (g, t) => /^fuel-f1$/u.test(g.id) || (/tankanfrage/iu.test(g.kopfVon || g.kopf) && !!t.wer), (t) => t.wer && `die Tankanfrage von ${t.wer}`], ["rechnung", (g, t) => !!t.nr, (t) => `die Rechnung ${t.nr}`],
  ["ln", (g, t) => (/^ln-f(?:7|1|9)$/u.test(g.id) || /leistungsnachweise? (?:wartet|warten)/iu.test(g.kopfVon || g.kopf)) && !!t.ort && !!t.tag, (t) => `den Leistungsnachweis von ${t.ort} vom ${t.tag}`], ["vorschuss", (g, t) => /^lohn-f15$/u.test(g.id) && !!t.wer, (t) => `den Vorschuss von ${t.wer}`],
  ["antrag", (g, t) => /^pers-f6$/u.test(g.id) && !!t.wer, (t) => `${/urlaub/iu.test(t.text) ? "den Urlaub" : /abwesen/iu.test(t.text) ? "die Abwesenheit" : /tausch/iu.test(t.text) ? "den Tausch" : "den Antrag"} von ${t.wer}`], ["aufgabe", (g) => /^koo-f(?:3|20|1)$/u.test(g.id) && /aufgabe/iu.test(g.kopfVon || g.kopf), (t) => `die Aufgabe „${t.titel}“`],
  ["abweichung", (g) => /^qm-f1$/u.test(g.id), (t) => `die Abweichung „${t.titel}“`], ["panne", (g, t) => /^fz-f7$/u.test(g.id) && /^panne/iu.test(t.text), (t) => `die Panne von ${t.wagen}`],
];
/** Die Zeilen einer Antwort als Sachen. */
export function sachenVon(g, w) {
  if (!g || g.befehl) return []; const Z = g.x && g.x.f && g.x.f.folge && tagIn(g.kopf) ? [g.kopf, ...g.zeilen] : g.zeilen; const L = [...new Set(Z)].map((text) => { const t = { text, wer: einer(w.personen, text), ort: einer(w.baustellen, text), tag: tagIn(text), nr: (/Rechnung\s+([\p{L}\d][\p{L}\d/-]*\d)/u.exec(text) || [])[1] || "", betrag: (/(\d{1,3}(?:\.\d{3})*,\d{2}) €/u.exec(text) || [])[1] || "", titel: txt(text.split(/:\s/u)[0]).replace(/[„“"]/gu, ""), wagen: (/((?:\p{Lu}{1,3}-\p{Lu}{1,2}\s?\d{1,4}))/u.exec(text) || [])[1] || "" }, a = ART.find(([, passt]) => passt(g, t)); return a ? { ...t, art: a[0], name: a[2](t) } : null; }).filter((t) => t && t.name); return L;
}
const U = "^(?:(?:und|aber|ok|okay|gut|dann|also|ja|so)[\\s,]+)*", R = (s) => new RegExp(`${U}(?:${s})$`, "iu"), gross = (s) => s[0].toUpperCase() + s.slice(1);
const JA = { tank: (n) => `Gib ${n} frei`, ln: (n) => `Nimm ${n} an`, vorschuss: (n) => `Genehmige ${n}`, antrag: (n) => `Genehmige ${n}` }, NEIN = { tank: (n) => `Lehn ${n} ab`, ln: (n) => `Lehn ${n} ab`, vorschuss: (n) => `Lehn ${n} ab`, antrag: (n) => `Lehn ${n} ab` };
const FW = "(?:die|den|das|der|sie|ihn|es|diese[nrs]?|alle(?:\\s+beide)?)", ORD = { erste: 0, zweite: 1, dritte: 2, vierte: 3, letzte: -1 };

/** @returns null | { satz } | { f } */
export function sache(k, l, { F, welche, z }) {
  const g = [...l].reverse().slice(0, 3).find((y) => !y.befehl && sachenVon(y, z.woerter).length), S = g ? sachenVon(g, z.woerter) : []; if (!S.length || k.split(/\s+/u).length > 9) return null; let m; const eins = (bau) => (S.length === 1 ? { satz: bau(S[0]) } : null), wahl = (bau) => eins(bau) || welche("Was davon meinst du?", S.map((t) => gross(t.name.replace(/^(?:die|den|das)\s+/u, ""))), (n) => bau(S.find((t) => gross(t.name.replace(/^(?:die|den|das)\s+/u, "")) === n)));
  // Fragen nach der Liste
  if (R(`(?:zeig|gib|nenn|öffne)\\p{L}*\\s+(?:mir\\s+|uns\\s+|mal\\s+)*(?:die|den|das)\\s+(?:älteste[nrs]?|frühesten?|neueste[nrs]?|jüngste[nrs]?)|(?:was|welche[rs]?|wer)\\s+(?:davon\\s+|von\\s+denen\\s+)?(?:ist\\s+)?(?:davon\\s+)?(?:am\\s+(?:ältesten|längsten|neuesten)|(?:die|der|das)\\s+(?:älteste|neueste))(?:\\s+(?:davon|offen))?`).test(k)) { const neu = /neuest|jüngst/iu.test(k), da = S.filter((t) => t.tag).sort((a, b) => (iso(a.tag) < iso(b.tag) ? -1 : 1) * (neu ? -1 : 1)); return da.length ? F(da[0].text) : S.length === 1 ? F(S[0].text) : null; }
  if (R("(?:von|bei|für)\\s+wem(?:\\s+(?:ist|sind|kommt|kommen|war|waren)(?:\\s+(?:die|der|das|sie|er|es|denn|alle))*)?|wer\\s+(?:war|ist)\\s+(?:das|es)").test(k)) { const P = [...new Set(S.map((t) => t.wer).filter(Boolean))]; return P.length ? F(P.length === 1 ? `${P[0]}.` : `${P.slice(0, -1).join(", ")} und ${P.at(-1)}.`, S.filter((t) => t.wer).map((t) => t.text)) : null; }
  if ((m = R(`(?:zeig|nenn)\\p{L}*\\s+(?:mir\\s+|uns\\s+|mal\\s+)*(?:die|den|das)\\s+(erste|zweite|dritte|vierte|letzte)[nrs]?`).exec(k))) { const t = S.at(ORD[klein(m[1])]); return t ? F(t.text) : null; }
  // ja oder nein dazu
  const ja = R(`(?:(?:der|die|das|sie|er|es|den|ihn)\\s+)?(?:ist|sind|passt|passen|geht|gehen)?\\s*(?:so\\s+)?(?:gut|okay|ok|in ordnung|klar|richtig|genehmigt|frei|passt|angenommen)|(?:gib|geb)\\p{L}*\\s+${FW}(?:\\s+(?:bitte|mal|beide))*\\s+frei|(?:genehmig|akzeptier|bestätig|erlaub)\\p{L}*\\s+${FW}(?:\\s+(?:bitte|mal|beide))*|nimm\\s+${FW}(?:\\s+(?:bitte|mal))*\\s+an`).test(k), nein = R(`(?:(?:der|die|das|sie|er|es)\\s+)(?:ist|sind|geht|passt|stimmt)\\s+(?:so\\s+)?(?:nicht(?:\\s+(?:gut|okay|ok|in ordnung|richtig))?|falsch|schlecht)|(?:lehn|weis)\\p{L}*\\s+${FW}(?:\\s+(?:bitte|mal))*\\s+(?:ab|zurück)`).test(k), art = S[0].art;
  if ((ja || nein) && S.every((t) => t.art === art) && (ja ? JA : NEIN)[art]) return wahl((t) => (ja ? JA : NEIN)[art](t.name));
  if ((m = R("(?:gib|zahl|genehmig)\\p{L}*\\s+(?:ihm|ihr|dem|der)\\s+(?:nur\\s+|aber nur\\s+)?(?:die\\s+hälfte|halb so viel|(\\d{1,4})(?:\\s*(?:euro|€))?)").exec(k)) && S.length === 1 && S[0].wer && S[0].betrag && art === "vorschuss") { const b = m[1] ? Number(m[1]) : Number(S[0].betrag.replace(/\./gu, "").replace(",", ".")) / 2; const eur = `${b.toLocaleString("de-DE", { minimumFractionDigits: b % 1 ? 2 : 0 })} Euro`, gib = `Gib ${S[0].wer} ${eur} Vorschuss`, W = [`Antrag ablehnen und ${eur} geben`, `${eur} zusätzlich, der Antrag bleibt offen`]; return welche(`Beantragt sind ${euroGesagt(S[0].betrag, true)}. Wie soll ich ${eur} eintragen?`, W, (n) => (n === W[0] ? `Lehn den Vorschuss von ${S[0].wer} ab. Dann ${gib[0].toLowerCase()}${gib.slice(1)}` : gib)); }
  return null;
}

/** Fragen und Bitten, denen nur der Ort oder der Tag von eben fehlt. */
export function ortUndTag(k, l, { wann = "", F, welche, z, fragt = false }) {
  const g = l.at(-1); if (!g || k.split(/\s+/u).length > 9) return null; let m; const tag = wann && !/^heute$/iu.test(wann) ? wann : "", FRAGE = /^(?:wer|wen|was|wie|wo|wann|welche[rsnm]?|ist|sind|hat|haben|gibt|kann|fehlt|braucht|gehen?)(?=\s|$)/iu.test(k), kennt = (s) => z.kennt && z.kennt(s);
  if (tag && R("(?:haben|sind)\\s+(?:denn\\s+|da\\s+)?(?:alle|die|sie)\\s+(?:schon\\s+|da\\s+)*(?:zugesagt|bestätigt|dabei)").test(k)) return { satz: `Wer hat ${tag} noch nicht zugesagt?` };
  // « nimm Gesa » nach dem Ersatz
  if (!fragt && (m = R("(?:nimm|setz|plan|hol|dann)\\p{L}*\\s+(?:da\\s+|bitte\\s+|mal\\s+)*(?:den\\s+|die\\s+)?(\\p{Lu}\\p{L}+(?:\\s\\p{Lu}[\\p{L}-]+)?)(?:\\s+(?:dafür|da|ein|rein|dazu))*").exec(k))) { const wer = z.woerter.personen.filter((n) => klein(n).split(/\s/u)[0] === klein(m[1].split(" ")[0])), e = [...l].reverse().slice(0, 2).find((y) => /einspringen|ersatz|passt .+ am besten/iu.test(`${y.satz} ${y.kopf}`) && y.orte.length === 1 && tagIn(y.kopf)); if (wer.length === 1 && e) return { satz: `Plane ${wer[0]} am ${tagIn(e.kopf)} in ${e.orte[0]} ein` }; }
  if (!fragt && R("(?:such|find|hol|besorg)\\p{L}*\\s+(?:mir\\s+|uns\\s+)?(?:da\\s+|dort\\s+|dafür\\s+|bitte\\s+)*(?:jemanden|einen|wen|leute|ersatz)").test(k) && /^plan-/u.test(g.id)) return { satz: `⇢plan-f50 Wer hat ${tag || "heute"} Zeit?` };
  // « und der zweitgrößte? »
  if ((m = R("(?:der|die|das)\\s+(zweit|dritt)\\p{L}+").exec(k))) { const t = g.zeilen[klein(m[1]) === "zweit" ? 1 : 2]; if (t) return F(t); }
  if (!FRAGE) return null;
  // « da », « dort » : der Ort, sonst der Tag
  if (!nenntTeil(z.woerter.baustellen, k) && (m = /(^|\s)(?:da|dort)(?=\s|$)/iu.exec(k)) && !/^(?:ist|sind|war|waren|kam|kamen)\s+(?:der|die|das)\s+\p{L}+\s+da$|(?:^|\s)da\s+(?:ist|sind|bin|war|sein)\s*$|\s(?:ist|sind|wieder|noch|schon|nicht|überhaupt|heute|gestern|alle[sr]?)\s+da$/iu.test(k)) { const setz = (o) => txt(`${k.slice(0, m.index)}${m[1]}${o}${k.slice(m.index + m[0].length)}`); if (g.orte.length > 1 && g.orte.length < 7 && !tag) { const n0 = g.orte.find((n) => kennt(`${setz(`in ${n}`)}?`)); return n0 ? welche("Welche Baustelle meinst du?", g.orte, (n) => `${gross(setz(`in ${n}`))}?`) : null; } for (const o of [g.ort && `in ${g.ort}${tag ? ` ${tag}` : ""}`, g.ort && `in ${g.ort}`, tag].filter(Boolean)) if (kennt(`${setz(o)}?`)) return { satz: `${gross(setz(o))}?` }; }
  // zwei, drei Wörter ohne Tag nach einer Frage mit Tag : « wer fährt? »
  if (tag && k.split(/\s+/u).length < 4 && /^(?:wer|was|wie viele?)\s+(?!genau|denn|noch|ist|sind|davon)/iu.test(k) && !/(?:^|\s)(?:noch|den|die|das|der|dem|ihn|ihm|er|sie|es)(?=\s|$)/iu.test(k) && !/(?:^|\s)(?:heute|morgen|gestern|woche|monat|\p{L}+tag|\d)(?=\s|$)/iu.test(k) && kennt(`${k} ${tag}?`)) return { satz: `${gross(k)} ${tag}?` };
  if (/(^|\s)davon(?=\s)/iu.test(k) && !g.personen.length && g.zeilen.length === 0) { const s = txt(k.replace(/(^|\s)davon(?=\s)/iu, " ")), mitTag = `${s.replace(/\s(?=(?:krank|frei|da|weg|abwesend)$)/iu, " heute ")}?`; if (kennt(mitTag)) return { satz: gross(mitTag) }; }
  return null;
}
