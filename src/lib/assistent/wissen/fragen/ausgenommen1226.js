// ============================================================
//  Z0 · 26.12.2026 — « WER ARBEITET MORGEN AUSSER ENNO » FRAGT NICHT NACH ENNO. PUR.
//  Der genannte Name war das Einzige, was ein Leser fand, und er antwortete genau über den Ausgenommenen. Hier wird die Ausnahme aus dem Satz genommen,
//  und die Person, die Baustelle, das Fahrzeug oder der Kunde fehlt in allem, woraus die Antwort gerechnet wird. Was sich nicht herausrechnen lässt, sagt die Antwort.
//  Für Aufträge (« alle außer … ») wacht modules/assistent/voll1224/ausser1226.js.
// ============================================================
const txt = (x) => String(x == null ? "" : x).trim(), klein = (x) => txt(x).toLowerCase(), L = (x) => (Array.isArray(x) ? x : []);
const VORN = /(^|[\s,(])(?:au(?:ß|ss)(?:er|a|r)|b[ie]s\s+(?:auf|uff?)|mit\s+ausnahme\s+(?:von|vom)|abgesehen\s+(?:von|vom)|ohne)(?=\s)/giu;
const ARTIKEL = "de[rmns]|die|das|herrn?|frau|baustelle|kunden?|auto|wagen", FUELL = new RegExp(`^(?:[\\s,&]+|(?:${ARTIKEL}|von|vom|für|bei|in|auf)(?=[\\s,&]))`, "iu"), WEITER = new RegExp(`^(?:\\s*(?:,|&|(?:und|oder|sowie)(?=\\s)|\\s(?:und|oder|sowie)(?=\\s))\\s*(?:(?:${ARTIKEL})\\s+)*)`, "iu");   // nach dem ersten Namen zählt nur eine Aufzählung : « außer Enno in Musterstadt » nimmt Musterstadt nicht aus
const worte = (n) => klein(n).split(/[^\p{L}\d]+/u).filter(Boolean);
/** Der Name am Anfang von `s` : ganz, oder ein erstes Wort, das nur einer trägt. → { name, laenge } oder null */
function nameVorn(s, namen) {
  const t = String(s).toLowerCase(), ende = (n) => !/^[\p{L}\d]/u.test(t.slice(n)); const ganz = namen.filter((n) => t.startsWith(klein(n)) && ende(n.length)).sort((a, b) => b.length - a.length)[0]; if (ganz) return { name: ganz, laenge: ganz.length };
  const w = (/^[\p{L}\d]+/u.exec(t) || [])[0]; if (!w || w.length < 3) return null; const l = [...new Set(namen.filter((n) => worte(n)[0] === w || `${worte(n)[0]}s` === w))]; return l.length === 1 && /^\p{L}+$/u.test(w) && !/\d$/u.test(l[0]) ? { name: l[0], laenge: w.length } : null;
}
/** Die Ausnahme eines Satzes : { rest, namen } ; null : keine, oder kein bekannter Name darin. `namen` : alle Namen, die die App kennt. */
export function ausgenommen(satz, namen, personen = []) {
  const s = txt(satz), N = [...new Set(L(namen).map(txt).filter((n) => n.length > 2))]; if (!s || !N.length || /["„“»«]|:\s/u.test(s)) return null;
  for (const m of s.matchAll(VORN)) {
    let i = m.index + m[0].length, ende = i, f; const wer = []; while (!nameVorn(s.slice(i), N) && (f = FUELL.exec(s.slice(i)))) i += f[0].length; for (;;) { const n = nameVorn(s.slice(i), N); if (!n) break; wer.push(n.name); i += n.laenge; ende = i; const w = WEITER.exec(s.slice(i)); if (!w) break; i += w[0].length; if (/kunden?\s+$/iu.test(w[0]) && !nameVorn(s.slice(i), N)) i -= (/kunden?\s+$/iu.exec(w[0]))[0].length; }
    if (!wer.length) continue; const vor = s.slice(0, m.index).replace(/[\s,]+$/u, ""), nach = s.slice(ende).replace(/^[\s,)]+/u, ""), mit = /ohne$/iu.test(m[0]) && N.some((n) => !wer.includes(n) && personen.includes(n) && new RegExp(`(?:^|\\s)${worte(n)[0]}s?(?=[\\s,?.!]|$)`, "iu").test(vor)); if (mit) return null; const rest = `${vor} ${nach}`.replace(/\s+([,.!?])/gu, "$1").trim(); if (rest.replace(/^⇢\S+\s*/u, "").split(/\s+/u).length < 2) return null;
    return { rest, namen: [...new Set(wer)] };
  }
  return null;
}
const NAMEN = ["name", "mitarbeiter", "mitarbeiterName", "person", "fahrer", "fahrzeug", "kunde", "kundeName", "baustelle", "titel", "kennzeichen"], NUMMERN = ["maId", "mitarbeiterId", "fahrzeugId"];
/** Die Welt ohne sie. Nichts wird geändert, alles kopiert. */
export function ohneSie(x, namen) {
  const N = new Set(namen.map(klein)), I = new Set(), hat = (v) => typeof v === "string" && N.has(klein(v)), nr = (v) => !!txt(v) && I.has(txt(v)); for (const m of L(x.leute)) if (m && hat(m.name) && txt(m.id)) I.add(txt(m.id));
  for (const v of Object.values(x.q || {})) for (const f of L(v && v.fahrzeuge)) if (f && (hat(f.name) || hat(f.kennzeichen))) { if (txt(f.id)) I.add(txt(f.id)); for (const k of ["name", "kennzeichen"]) if (txt(f[k])) N.add(klein(f[k])); }
  const raus = (e) => e && typeof e === "object" && !Array.isArray(e) && (NAMEN.some((k) => hat(e[k])) || NUMMERN.some((k) => nr(e[k])) || !!(e.ziel && hat(e.ziel.bezeichnung))), glatt = (o) => o && typeof o === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(o));
  const filter = (v, t) => { if (Array.isArray(v)) { const l = v.filter((e) => !raus(e)); return l.length === v.length ? v : l; } if (!t || !glatt(v)) return v; let neu = v; for (const [k, w] of Object.entries(v)) { const f = filter(w, t - 1); if (f !== w) { if (neu === v) neu = { ...v }; neu[k] = f; } } return neu; };
  const block = (b) => { if (!b) return [b]; const T = L(b.titles), da = T.filter(Boolean); if (da.length && da.every(hat)) return []; return [{ ...b, ...(T.length ? { titles: T.map((t) => (hat(t) ? "" : t)) } : {}), ...(Array.isArray(b.pers) ? { pers: b.pers.map((p) => (p && Array.isArray(p.perDay) ? { ...p, perDay: p.perDay.map((c, i) => (hat(T[i]) || (c && (hat(c.gemeldet) || hat(c.name) || nr(c.maId))) ? {} : c)) } : p)) } : {}) }]; };
  const welt = x.welt && Array.isArray(x.welt.abweichungen) ? { ...x.welt, abweichungen: filter(x.welt.abweichungen, 0) } : x.welt;
  return { ...x, welt, weeks: L(x.weeks).map((w) => (w ? { ...w, blocks: L(w.blocks).flatMap(block) } : w)), leute: L(x.leute).filter((m) => !(m && hat(m.name))), sd: { ...x.sd, mitarbeiter: L(x.sd && x.sd.mitarbeiter).filter((m) => !(m && hat(m.name))) }, q: Object.fromEntries(Object.entries(x.q || {}).map(([k, v]) => [k, filter(v, 2)])) };
}
const und = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);
const gesagt = (a) => [a && a.kopf, ...L(a && a.zeilen).map((z) => (z && typeof z === "object" ? txt(z.text) : txt(z)))].map(txt).join("\n");
/** Die Antwort ohne sie, und was das geändert hat ; `alle` : dieselbe Rechnung mit allen. Bleibt sie gleich, behauptet niemand, sie sei bereinigt ; im Plan (`sicher`) heißt gleich nur : er war nicht dabei. */
export function mitAusnahme(a, namen, alle, sicher = false) {
  if (!a || !a.kopf || a.gemessen === false || a.rueckfrage || a.recht) return a; const neu = gesagt(a), nennt = namen.some((n) => klein(neu).includes(klein(n))), W = und(namen);
  if (!nennt && neu !== gesagt(alle)) return { ...a, kopf: `${a.kopf.replace(/^Es ist noch keine /u, "Es ist sonst keine ")} ${W} ${namen.length > 1 ? "sind" : "ist"} nicht mitgezählt.` };
  return !nennt && sicher ? a : { ...a, kopf: `${a.kopf} ${nennt ? `${W} kann ich hier nicht herausrechnen.` : `Für ${W} habe ich hier nichts gefunden, was abzuziehen wäre.`}` };
}
