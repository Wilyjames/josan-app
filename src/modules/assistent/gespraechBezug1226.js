// WILY · DIE FRAGE, DIE AUF DAS DAVOR ZEIGT (S1, 26.12.2026) — aufgerufen von gespraech1226.js. PUR.
// « wie viele Leute brauchen wir da? », « wer kann dafür rein? », « haben die alles bezahlt? », « in welchem Haus? » : allein gelesen haben sie einen anderen Sinn, und Wily antwortete auf den.
// Jede Zeile : wann sie gilt, und der ganze Satz, den die Leser kennen. Ein Auftrag wird eine Karte mit « Ja ».
import { txt, klein } from "./handelnBueroHilfe.js";
const gross = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s), U = "^(?:(?:und|aber|ok|okay|gut|dann|also)\\s+)*", R = (s) => new RegExp(`${U}(?:${s})$`, "iu"), tagIn = (t) => (/(\d{2}\.\d{2}\.\d{4})/u.exec(t) || [])[1] || "";
const plus = (d, n) => { const [t, m, j] = d.split(".").map(Number), x = new Date(Date.UTC(j, m - 1, t + n)); return `${String(x.getUTCDate()).padStart(2, "0")}.${String(x.getUTCMonth() + 1).padStart(2, "0")}.${x.getUTCFullYear()}`; };
const ZAHL = { ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6 }, zahl = (w) => (/^\d/u.test(w) ? Number(w) : ZAHL[klein(w)] || 0);
const kunde = (g) => { const m = /(?:^|\s)[Kk]unde(?:\s+von\s+.+?)?\s*(?:ist|:)\s*([^.,]+)/u.exec([g.kopf, ...g.zeilen].join(". ")); return m ? txt(m[1]) : ""; };
/** Was in einer Aufgabenliste steht : der Titel vor dem Doppelpunkt. */
const titelVon = (t) => txt(t.split(/:\s/u)[0]).replace(/[„“"]/gu, "");
/** Die Zahl im ersten Satz, mit ihrer Einheit. */
const menge = (g) => { const m = /(\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+)\s*(Schichten|Stunden|Std\.|h|€|Personen|Tage|Fahrzeuge|Rechnungen|Aufträge|Betten|Leistungsnachweise)(?![\p{L}])/u.exec(g.kopf.replace(/\d{2}\.\d{2}\.\d{4}|KW \d+/gu, "")); return m ? { n: Number(m[1].replace(/\./gu, "").replace(",", ".")), e: m[2] } : null; };

/** @returns null | { satz } | { f } */
export function bezug(k, l, { wann = "", F, z }) {
  const g = l.at(-1); if (!g || k.split(/\s+/u).length > 9) return null; let m; const mit = (f) => l.slice(-4).reverse().find(f), alle = [g.kopf, ...g.zeilen], P = mit((y) => y.person), v = l.at(-2);
  // eine Woche oder ein Tag, von dem die Rede ist
  if (wann && !/^heute$/iu.test(wann) && (m = R("(wie ?viele (?:leute|personen|mitarbeiter|posten)\\s+(?:brauchen|braucht|fehlen|haben|arbeiten).*?)\\s+(?:da|dort|dafür|dann)").exec(k))) return { satz: `${gross(m[1])} ${wann}?` };
  if (/^plan-/u.test(g.id) && R("(?:haben wir (?:die|so viele|genug)(?: auch| alle)?|reicht das|reichen die|ist das genug|sind das genug)").test(k)) return { satz: `Fehlt uns ${wann || "heute"} jemand?` };
  // nach « … aus dem Plan genommen »
  { const x = mit((y) => y.befehl), b = x && x.x && x.x.befehl, s = x ? `${x.satz} ${txt(b && b.buero && b.buero.satz)}` : "", weg = x && /aus dem Plan|(?:^|\s)raus(?=\s|$)|krank/iu.test(s), d = x && tagIn(`${s} ${JSON.stringify((b && b.entwurf && b.entwurf.zeilen) || "")}`); const wer = x && x.personen.length === 1 ? x.personen[0] : ""; if (weg && wer && l.indexOf(x) >= l.length - 2 && R("wer\\s+(?:(?:kann|könnte|soll|geht|kommt)\\s+)?(?:da(?:für)?|dort|für ihn|für sie|stattdessen|jetzt|ihn|sie)?\\s*(?:rein|hin|einspringen|ersetzt|ersetzen|vertreten|übernehmen|springt ein)?(?:\\s+(?:dafür|ihn|sie))?").test(k) && !/^(?:und\s+)?wer$/iu.test(k)) return { satz: `Wer kann für ${wer}${d ? ` am ${d}` : wann ? ` ${wann}` : ""} einspringen?` }; }
  // der Kunde, der eben genannt wurde
  { const kd = kunde(g); if (kd && R("(?:hat|haben)\\s+(?:der|die|er|sie|das)\\s+(?:schon\\s+)?(?:alles\\s+|schon\\s+|immer\\s+)*bezahlt|(?:was|wie ?viel)\\s+(?:ist|sind|schuldet|schulden)\\s+(?:da|der|die|er|sie|uns)(?:\\s+(?:noch|uns|offen))*|(?:sind|ist)\\s+(?:da|bei (?:dem|denen))\\s+(?:noch\\s+)?(?:was|etwas|rechnungen)\\s+offen").test(k)) return { satz: `Welche Rechnungen von ${kd} sind offen?` }; }
  // « in welchem Haus », « bei welchem Auto », « an welchem Tag » : es steht schon in der Antwort, sonst fragt Wily die Liste
  if ((m = R("(?:in|bei|für|an|auf|mit)?\\s*welche[mnrs]?\\s+(haus|häusern?|unterkunft|auto|autos|wagen|fahrzeuge?n?|baustellen?)(?:\\s+(?:denn|genau|ist das|sind das))?").exec(k))) { const w = klein(m[1]), dinge = /haus|häus|unter/u.test(w) ? g.haeuser : /bau/u.test(w) ? g.orte : g.wagen; if (dinge.length) { const zl = g.zeilen.filter((t) => dinge.some((n) => t.includes(n))); return F(zl.length ? (zl.length === 1 ? zl[0] : `Das sind ${dinge.length}: ${dinge.join(", ")}.`) : `${dinge.join(", ")}.`, zl.length > 1 ? zl : []); } if (/^fz-f7$/u.test(g.id)) return { satz: "Welche Fahrzeuge haben eine offene Panne?" }; }
  // « seit wann ist der abgelaufen » : das Datum steht im Satz davor
  if ((m = R("(?:seit|bis|ab)?\\s*wann\\s+(?:ist|war|wird|wurde|läuft|endet|gilt)\\s+(?:er|sie|es|das|der|die)(?:\\s+denn)?\\s+(\\p{L}{4,})").exec(k)) && !(/^fällig/iu.test(m[1]) && /rechnung/iu.test(`${g.satz} ${g.kopf}`))) { const st = klein(m[1]).slice(0, 7), da = alle.find((t) => tagIn(t) && klein(t).includes(st)); if (da) return F(da); }
  if (P && /vorschuss/iu.test(g.satz) && R("(?:und\\s+)?wann (?:wird|kommt) (?:der|er|das|es) (?:denn\\s+)?(?:abgezogen|abgerechnet|weg|einbehalten)").test(k)) return { satz: `Wann wird der Vorschuss von ${P.person} abgezogen?` };
  // dieselbe Frage mit einem anderen Verb : « Wer darf Löhne sehen? », « und wer darf sie ändern? »
  if ((m = R("wer\\s+darf\\s+(?:sie|die|das|es|ihn|den)\\s+(\\p{L}+)").exec(k))) { const x = [...l].reverse().map((y) => /^wer\s+darf\s+(.+)\s+\p{L}+\??$/iu.exec(txt(y.satz))).find(Boolean); if (x) return { satz: `Wer darf ${x[1]} ${m[1]}?` }; }
  // das Projekt, von dem die Rede ist
  if (g.projekt && (m = R("wie ?viele?\\s+stunden\\s+(?:sind|haben wir|hat das|stehen|laufen)(?:\\s+(?:da|dort|schon|denn|darauf|drauf|dafür|drin|noch|wir))*").exec(k))) return { satz: `Wie viele Stunden hat Projekt ${g.projekt}?` };
  // « was fehlt noch? », wenn eben stand, was fehlt
  if (/^(?:lohn-f2|lohn-f4|pro-f\d+|plan-f45)$/u.test(g.id) && R("was\\s+(?:fehlt|blockiert|hält)(?:\\s+(?:da|denn|noch|genau|auf|jetzt))*").test(k)) return F(g.zeilen.length ? (g.zeilen.length === 1 ? `Noch das: ${g.zeilen[0]}.`.replace(/\.\.$/u, ".") : "Noch das:") : g.kopf, g.zeilen.length > 1 ? g.zeilen : []);
  // zwei Antworten mit derselben Einheit
  if (v && R("(?:(?:ist|sind|war|waren)\\s+(?:das|es)\\s+)?(?:jetzt\\s+)?(?:mehr oder weniger|mehr als (?:davor|vorher|da|letztes mal)|weniger als (?:davor|vorher))").test(k)) { const a = menge(v), b = menge(g); if (a && b && a.e === b.e) return F(a.n === b.n ? `Gleich viel: beide Male ${b.n.toLocaleString("de-DE")} ${b.e}.` : `Zuerst ${a.n.toLocaleString("de-DE")}, dann ${b.n.toLocaleString("de-DE")} ${b.e}: ${b.n > a.n ? "mehr" : "weniger"}, der Unterschied ist ${Math.abs(Math.round((b.n - a.n) * 100) / 100).toLocaleString("de-DE")}.`, [v.kopf, g.kopf]); }
  if (v && R("(?:und\\s+)?(?:welche[rs]?|wer|was)\\s+(?:von (?:beiden|den beiden)\\s+)?ist\\s+(?:denn\\s+)?(?:billiger|teurer|günstiger|besser|höher|niedriger)").test(k) && [v, g].every((y) => /(?:^|\s)keine?\s.*(?:eingetragen|gebucht|erfasst)|(?:^|\s)nichts\s/iu.test(y.kopf))) return F("Das lässt sich nicht vergleichen: Bei beiden ist nichts eingetragen.", [v.kopf, g.kopf]);
  return null;
}

/** Aufträge, die auf das Davor zeigen. */
export function bezugAuftrag(k, l, { wann = "", z }) {
  const g = l.at(-1); if (!g || k.split(/\s+/u).length > 12) return null; let m; const mit = (f) => l.slice(-4).reverse().find(f), P = mit((y) => y.person);
  // « gib die an Enno » nach den Aufgaben : die Aufgabe, nie das Auto von vorher
  if (/aufgabe/iu.test(`${g.satz} ${g.kopf}`) && (m = R("(?:gib|weis|schieb|übertrag|leit)\\p{L}*\\s+(?:die|das|den|sie|es)(?:\\s+(?:erste|oberste|wichtigste|aufgabe))*\\s+(?:an\\s+|auf\\s+)?(\\p{Lu}[\\p{L} -]*?)(?:\\s+(?:zu|weiter|rüber))?").exec(k))) { const wer = z.woerter.personen.find((n) => klein(n).split(" ").some((t) => t === klein(txt(m[1]).split(" ")[0]))), x = mit((y) => /aufgabe/iu.test(`${y.satz} ${y.kopf}`) && y.zeilen.length), t = x && titelVon(x.zeilen.find((y) => /überfällig/iu.test(y)) || x.zeilen[0]); if (wer && t) return { satz: `Weise ${wer} eine Aufgabe zu: ${t}` }; }
  // der Vorschuss in Raten
  if (P && /vorschuss/iu.test(l.map((y) => y.satz).slice(-3).join(" ")) && (m = R("(?:mach|zieh|teil|nimm)\\p{L}*\\s+(?:(?:da|das|den|ihn|es|bitte|lieber)\\s+)*(?:in\\s+|auf\\s+)?(\\d+|\\p{L}+)\\s+raten(?:\\s+(?:draus|daraus|ab|auf))?").exec(k)) && zahl(m[1]) > 1) return { satz: `Zieh den Vorschuss von ${P.person} in ${zahl(m[1])} Raten ab` };
  // « reicht das für zwei Wochen? », « trag ihm die ab dem 11. Januar ein »
  if (P && /urlaub/iu.test(l.map((y) => y.satz).slice(-3).join(" ")) && (m = R("(?:trag|plan|buch|gib|nimm)\\p{L}*\\s+(?:(?:ihm|ihr|ihn|die|den|das|es|sie|bitte|dann)\\s+)+(ab|vom)\\s+(?:dem\\s+)?(.+?)(?:\\s+ein)?").exec(k)) && !/\sbis\s/iu.test(k)) { const dauer = [...l].reverse().map((y) => /(?:^|\s)((?:eine|zwei|drei|vier|\d+)\s+(?:wochen?|tage?))(?![\p{L}])/iu.exec(txt(y.satz))).find(Boolean); if (dauer) return { satz: `Trag Urlaub für ${P.person} ab ${m[2]} für ${dauer[1]} ein` }; }
  // ein Termin vor dem TÜV
  if (g.wagen.length === 1 && /tüv/iu.test(`${g.satz} ${g.kopf}`) && (m = R("(?:mach|leg|buch|trag|setz)\\p{L}*\\s+(?:mir\\s+|da\\s+|bitte\\s+|dafür\\s+)*(?:einen\\s+|den\\s+)?termin\\s+(\\d+|\\p{L}+)\\s+(tage?|wochen?)\\s+(?:vorher|davor|früher)(?:\\s+(?:an|ein))?").exec(k)) && zahl(m[1]) && tagIn(g.kopf)) return { satz: `Leg für ${g.wagen[0]} am ${plus(tagIn(g.kopf), -zahl(m[1]) * (/^w/iu.test(m[2]) ? 7 : 1))} einen TÜV-Termin an` };
  // « schreib das auf », « schreib es mir als Aufgabe auf »
  if (R("(?:schreib|notier|merk)\\p{L}*\\s+(?:(?:mir|es|das|dir|uns|bitte|mal)\\s+)+(?:als aufgabe\\s+)?(?:auf|ein)?|mach\\s+(?:mir\\s+)?(?:da\\s+|daraus\\s+)*(?:eine aufgabe\\s*)(?:daraus|draus)?").test(k)) { const was = txt(g.satz).replace(/[?.!\s]+$/u, ""), frage = /^(?:wer|was|wie|wo|wann|welche|bei|ist|sind|hat|haben|gibt|warum)/iu.test(was), erz = [...l].reverse().find((y) => !/^(?:wer|was|wie|wo|wann|welche|bei|ist|sind|hat|haben|gibt|warum|das war|in)(?=\s)/iu.test(txt(y.satz)) && txt(y.satz).split(" ").length > 3), t = frage ? txt(([...l].reverse().find((y) => txt(y.satz).split(" ").length > 2) || g).satz).replace(/[?.!\s]+$/u, "") : erz ? txt(erz.satz).replace(/[?.!\s]+$/u, "") : ""; const wo = erz && !frage && l.slice(l.indexOf(erz) + 1).map((y) => /^(?:das war|in|bei)\s+(.+)$/iu.exec(txt(y.satz).replace(/[.!\s]+$/u, ""))).find(Boolean); if (t) return { satz: `Leg mir eine Aufgabe an: ${frage ? `Klären: ${t}` : t}${wo ? `, ${wo[1].replace(/^(?:in|bei)\s+/iu, "")}` : ""}` }; }
  if (P && (m = R("(?:(?:der|die|er|sie)\\s+)(?:ist\\s+(?:jetzt\\s+|gerade\\s+)?umgezogen|wohnt\\s+jetzt)[\\s,:]+(?:nach\\s+|in\\s+(?:der|die)\\s+|jetzt\\s+)?(.*\\d.*)").exec(k))) return { satz: `Ändere die Adresse von ${P.person} auf ${txt(m[1])}` };
  if (P && R("meld\\p{L}*\\s+(?:ihn|sie)\\s+(?:zur|zu der|für die|für eine|zu einer)\\s+(?:schulung|unterweisung|kurs)(?:\\s+an)?").test(k)) { const s = /(\p{L}[\p{L}-]*)-?(?:Schein|Nachweis)/iu.exec(`${g.satz} ${g.kopf} ${l.map((y) => y.kopf).join(" ")}`); return { satz: s ? `Leg eine Schulung für ${P.person} an: ${s[1].replace(/-$/u, "")}` : `Meld ${P.person} zur Schulung an` }; }
  return null;
}
