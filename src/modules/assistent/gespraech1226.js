// ============================================================
//  WILY IM GESPRÄCH (S1, 26.12.2026, Wort des Chefs : « répondre d'abord », fließend) — der Satz, der nur mit dem Satz davor einen Sinn hat.
//  40 Gespräche von 3 bis 5 Sätzen, in der App gemessen : « gib ihn Silas », « bestell davon 20 », « wer genau? », « und letzten? », « doch wieder rein »
//  wurden wie ein neuer Satz gelesen. Hier wird aus dem kurzen Satz der ganze ; danach geht er denselben Weg wie ein getippter : dieselbe Karte, dasselbe Recht, dasselbe « Ja ».
//
//  gespraech(satz, { faden, welt, kontext, jetzt, woerter }) → null : kein Bezug, der Satz geht seinen Weg
//     { satz } der ganze Satz · { satz, statt } dieselbe Karte, berichtigt · { nein } die Karte ist weg · { f } eine Antwort aus dem, was schon dasteht.
//  PUR. Passen zwei Personen, zwei Autos oder zwei Artikel, fragt Wily « Wen meinst du? » ; geraten wird nie. Der Faden des Schirms ist das einzige Gedächtnis.
// ============================================================
import { cases, eingesetzt, tagDerWoche, zeitText } from "../../lib/assistent/wissen/fragen/faden1224.js"; import { zeitLesen, teile } from "../../lib/assistent/wissen/fragen/erkennen.js";
import { korrigiert } from "./korrektur1224.js"; import { berlinTag } from "../../lib/dates.js"; import { DROLE_LABEL } from "../../lib/roles.js";

const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim(), L = (l) => (Array.isArray(l) ? l : []), klein = (s) => txt(s).toLowerCase();
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), gross = (s) => s.replace(/^\p{L}/u, (c) => c.toUpperCase());
const F = (kopf, mehr = [], chips = []) => ({ f: { sprache: "de", art: chips.length ? "praezisierung" : "antwort", folge: true, saetze: [{ text: kopf, kopf: true }, ...mehr.filter(Boolean).slice(0, 40).map((text) => ({ text }))], gesten: [], ...(chips.length ? { vorschlaege: chips.slice(0, 8) } : {}) } });
const VORN = /^(?:(?:und|aber|ok|okay|ja|gut|also|dann|ach|ach so|bitte|wily|willy)(?=[\s,.!:–-])[\s,.!:–-]*)+/iu, TAGWORT = "heute|morgen|übermorgen|gestern|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|\\d{1,2}\\.\\s?\\d{0,2}\\.?(?:\\d{4})?";
const HAT_TAG = new RegExp(`(?:^|\\s)(?:${TAGWORT}|\\d{1,2}\\.\\s?\\p{L}+|kw\\s*\\d+|januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?=$|[\\s,.!?])`, "iu");
/** Ein Auftrag : er fängt mit dem Tun an. */
const TUN = /^(?:bitte\s+|kannst du\s+(?:bitte\s+)?)?(?:schick|schreib|send|sag|gib|geb|verl[aä]nger|trag|leg|setz|zieh|stornier|buch|nimm|mach|ruf|frag|erinner|informier|genehmig|lehn|beend|bestell|bring|hol|mahn|forder|fordr|plan|teil|verschieb|verleg|tausch|sperr|lösch|streich|weis|melde?|pack|änder|kürz|bestätig|schließ|storn|ordne|reservier|lad|park|stell|wechsel|ersetz|kündig|versetz)\p{L}*(?=\s|$)/iu;
const FAHRZEUG = /(?:kastenwagen|kombi|kleinwagen|bus|sprinter|transporter|lkw|pkw|caddy|crafter)\s+\d{1,3}(?![\d.])/giu, KENNZ = /(?:^|[^\p{L}])(\p{Lu}{1,3}-\p{Lu}{1,2}\s?\d{1,4})(?!\d)/gu;
const UNKLAR = /^(?:das habe ich (?:nicht|als auftrag)|davor hast du|da bin ich nicht sicher|dazu steht etwas in|„.*“ (?:kenne|finde) ich nicht|diese frage kenne ich)/iu;

// ---- was dasteht -----------------------------------------------------------------------------------------
/** Alle Texte einer Antwort, in der Reihenfolge des Schirms. */
function texte(v, tief = 0) {
  if (tief > 6 || v == null) return []; if (typeof v === "string") return txt(v) ? [txt(v)] : []; if (Array.isArray(v)) return v.flatMap((x) => texte(x, tief + 1)); if (typeof v !== "object") return [];
  return ["text", "titel", "name", "zeile", "karte", "saetze", "zeilen", "gruppen", "bloecke", "listen", "liste", "eintraege", "leute", "personen", "wert"].flatMap((k) => (k in v ? texte(v[k], tief + 1) : []));
}
/** Welche dieser Namen stehen da, in der Reihenfolge des Textes. */
function drin(namen, text) {
  const t = ` ${klein(text).replace(/[^\p{L}\p{N}-]+/gu, " ")} `, da = [...new Set(L(namen).map(txt).filter((n) => n.length > 2))].map((n) => [n, t.indexOf(` ${klein(n).replace(/[^\p{L}\p{N}-]+/gu, " ").trim()} `)]).filter(([, i]) => i >= 0);
  return da.filter(([n]) => !da.some(([m]) => m !== n && klein(m).includes(klein(n)))).sort((a, b) => a[1] - b[1]).map(([n]) => n);
}
const wagenIn = (t) => { const l = [...txt(t).matchAll(FAHRZEUG)].map((m) => gross(txt(m[0]))); return [...new Set(l.length ? l : [...txt(t).matchAll(KENNZ)].map((m) => m[1]))]; };
/** Der Satz, den Wily wirklich gelesen hat, und die Karte dazu. */
const satzVon = (x) => txt((x.kiSatz && x.kiSatz.satz) || x.satz || x.text).replace(/^⇢\S+\s+/u, ""), karteVon = (x) => txt((x.befehl && x.befehl.buero && x.befehl.buero.satz) || satzVon(x)).replace(/^⇢\S+\s+/u, "");
/** Ein Eintrag des Fadens als das, worüber man weiterredet. `leer` : nicht verstanden, zählt nicht. */
function lesen(x, w) {
  const S = L(x.f && x.f.saetze), kopfS = S.find((s) => s && s.kopf) || S[0] || null, kopf = txt(kopfS && kopfS.text), zeilen = S.filter((s) => s && s !== kopfS && !s.grenze).flatMap((s) => texte(s)).filter((t) => !/\?$/u.test(t));
  const stand = (x.e && x.e.frageStand) || {}, befehl = x.befehl || null, ganz = befehl ? [karteVon(x)] : [kopf, ...zeilen, ...texte(x.f ? { ...x.f, saetze: [] } : null)], roh = ganz.join(" \u0001 ");
  const leer = !befehl && (!x.f || x.f.art === "refus" || UNKLAR.test(kopf) || !!x.briefing);
  const personen = drin(w.personen, roh), wagenKopf = wagenIn(kopf), orte = drin(w.baustellen, roh);
  return { x, stand, befehl, kopf, zeilen, leer, satz: satzVon(x), id: txt(stand.id), personen, personKopf: drin(w.personen, kopf), person: stand.person || (personen.length === 1 ? personen[0] : null), wagen: wagenKopf.length === 1 ? wagenKopf : [...new Set([...wagenKopf, ...wagenIn((befehl ? ganz : ganz.slice(1)).join(" "))])], ort: stand.baustelle || (orte.length === 1 ? orte[0] : null), orte, haeuser: stand.haus ? [stand.haus] : drin(w.haeuser, roh), artikel: artikelIn(stand, kopf, zeilen, w.baustellen), projekt: projektIn(w.projekte, `${satzVon(x)} ${kopf}`) };
}
const ohneKlammer = (t) => txt(t.replace(/\s*\([^)]*\)/gu, ""));
function artikelIn(stand, kopf, zeilen, orte) {
  if (!/^mat-/u.test(txt(stand.id)) && !stand.artikel) return []; const vorn = (t) => { const m = /^(\p{Lu}[\p{L}\p{N}-]*(?:\s\p{Lu}[\p{L}\p{N}-]*)?)\s*(?:\([^)]*\)|(?=,|:))/u.exec(t); return m && !/^(?:Ausgegeben|Mindestbestand|Bestand|Lager|Davon|Ab|Zusammen)$/u.test(m[1]) ? m[1] : null; };
  if (vorn(kopf)) return [vorn(kopf)]; const l = [...new Set(zeilen.filter((t) => /\([^)]*\)|:\s.*Stück/u.test(t)).map(vorn).filter((n) => n && !/^(?:Im|Nächster|Wenn|Du|Zu)(?:\s|$)/u.test(n) && !L(orte).includes(n)))]; return l.length ? l : stand.artikel ? [gross(txt(stand.artikel))] : [];
}
const projektIn = (l, t) => { const da = drin(l, t); if (da.length === 1) return da[0]; const m = /Projekt\s+(\p{Lu}[\p{L}\p{N}-]*(?:\s\p{Lu}[\p{L}\p{N}-]*)?)/u.exec(t); return m ? m[1] : null; };
/** Der Tag, von dem gerade die Rede ist : aus der Frage, sonst das Datum der Antwort. */
function wannVon(g, heute, jetzt) {
  const vorn = /(?:Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag), (\d{2}\.\d{2}\.\d{4})/u.exec(g.kopfVon || g.kopf); if (!(g.stand && g.stand.zeit && g.stand.zeit.genannt) && vorn) return `am ${vorn[1]}`;
  const z = g.stand && g.stand.zeit && g.stand.zeit.genannt ? g.stand.zeit : zeitLesen(g.satzVon || g.satz, jetzt), t = z && z.genannt ? zeitText(z, heute, "") : ""; if (t) return t; const d = /(\d{2}\.\d{2}\.\d{4})/u.exec(g.kopf); return d ? `am ${d[1]}` : "";
}
const welche = (frage, l, satz) => F(frage, [], l.slice(0, 8).map((n) => ({ text: n, frage: satz(n) })));

// ---- die Frage davor, ganz -------------------------------------------------------------------------------
const KURZ = /^(?:und|aber|nur|auch)\s/iu;
/** « Wo ist Alba am Montag? », « und Cleo? », « und am Dienstag? » : die Frage davor mit allem, was seitdem gesagt wurde. */
function ganzeFrage(l, i, z) {
  const g = l[i]; if (!g) return null; if (!KURZ.test(g.satz) && g.satz.split(" ").length > 2) return g.satz; const vor = ganzeFrage(l, i - 1, z); if (!vor) return null;
  const c = cases(g.satz.replace(VORN, "").replace(/[?.!\s]+$/u, ""), z); return c.etwas && !c.rest.length ? eingesetzt(vor, c, z) : null;
}

// ---- die Zahlen der Antwort ------------------------------------------------------------------------------
const ZAHL = /(-?\d{1,3}(?:\.\d{3})*(?:,\d+)?|-?\d+(?:,\d+)?)\s*(€|Std\.?|Stunden|h(?![\p{L}])|Stück|Liter|km|Tage?n?|Nachtschichten|Schichten|Personen|Betten|Anfragen)/u, wert = (t) => { const m = ZAHL.exec(txt(t)); return m ? { n: Number(m[1].replace(/\./g, "").replace(",", ".")), einheit: m[2].replace(/^(?:Std\.?|h)$/u, "Stunden"), roh: m[0] } : null; };
const alsZahl = (n, e) => `${n.toLocaleString("de-DE", { minimumFractionDigits: e === "€" ? 2 : 0, maximumFractionDigits: 2 })} ${e}`;
const datumIn = (t) => { const m = /(\d{2})\.(\d{2})\.(\d{4})/u.exec(t); return m ? `${m[3]}-${m[2]}-${m[1]}` : ""; };
/** Die Zeilen, die eine Sache nennen (« Name: … », « Rechnung UE-1 …, 1,00 € ») ; Knöpfe und Hinweise nicht. */
const sachen = (g) => g.zeilen.filter((t) => t.length > 6 && (/:\s|\d{2}\.\d{2}\.\d{4}|€/u.test(t) || g.personen.some((p) => t.includes(p))) && !/^(?:Wenn niemand|Nächster Schritt|Zusammen|Davon)/iu.test(t));

/** Die Antwort steht schon da : wer genau, die älteste, wie viel zusammen, wer von beiden. */
function ausDerAntwort(k, l, z) {
  const g = l.at(-1), s = sachen(g);
  if (/^(?:wer|welche|wen)(?:\s+(?:denn|genau|ist das|sind das|sind die|alles|alle|im einzelnen|konkret))+$/iu.test(k) || /^(?:mit namen|namen|die namen|nenn (?:mir )?(?:die )?namen|wie heißen (?:die|sie))$/iu.test(k)) { if (!g.personen.length) return null; const zl = g.zeilen.filter((t) => g.personen.some((p) => t.includes(p))); return F(`${aufzaehlen(g.personen)}.`, zl); }
  const zuerst = /^(?:(?:bei )?wem|wer|was|welche[rs]?|welchen?)(?:\s+(?:denn|ist|kommt|muss|soll))*\s+(?:zuerst|als erste[rs]?|am dringendsten|am eiligsten)$/iu.test(k), alt = /^(?:und\s+)?(?:was ist |welche[rs]? ist )?(?:die|der|das) (?:älteste|erste|früheste|längste)$/iu.test(k), neu = /^(?:was ist |welche[rs]? ist )?(?:die|der|das) (?:neueste|jüngste|letzte|späteste)$/iu.test(k), teuer = /^(?:was ist |welche[rs]? ist )?(?:die|der|das) (?:teuerste|höchste|größte|billigste|günstigste|kleinste|niedrigste)$/iu.test(k);
  if ((zuerst || alt || neu || teuer) && s.length) {
    if (s.length === 1) return F("Es gibt nur eine:", s); const nach = (f, um) => [...s].map((t) => [t, f(t)]).filter(([, v]) => v !== "" && v != null).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) * (um ? -1 : 1));
    if (teuer) { const o = nach((t) => { const w = wert(t); return w && w.einheit === "€" ? w.n : null; }, !/billig|günstig|klein|niedrig/iu.test(k)); if (!o.length) return null; const gleich = o.filter(([, v]) => v === o[0][1]); return gleich.length > 1 ? F(`${gleich.length} liegen gleichauf.`, gleich.map(([t]) => t)) : F(o[0][0], [o[1] && o[1][0]]); }
    const spaet = !neu && s.find((t) => /überfällig|abgelaufen/iu.test(t)), o = nach(datumIn, neu); if (!o.length && !spaet) return zuerst ? F(s[0], [s[1]]) : null; const erste = o.length ? o[0][0] : s[0], kopf = spaet && !datumIn(spaet) ? spaet : erste; return F(kopf, [s.find((t) => t !== kopf)]);
  }
  if (/^(?:und\s+)?(?:(?:wie ?viel|was)(?:\s+(?:ist|sind|macht|war|waren))?(?:\s+(?:das|es|die))?\s+)?(?:zusammen|insgesamt|in summe|gesamt|alles zusammen)$/iu.test(k)) {
    const da = [g.kopf, ...g.zeilen].find((t) => /^(?:zusammen|insgesamt|gesamt|offen sind)/iu.test(t) && wert(t)); const w = s.map(wert).filter(Boolean); if (da) return F(da, s); if (w.length > 1 && w.every((x) => x.einheit === w[0].einheit)) return F(`Zusammen sind es ${alsZahl(w.reduce((a, x) => a + x.n, 0), w[0].einheit)}.`, s); return wert(g.kopf) ? F(g.kopf, s) : null;
  }
  const v = l.length > 1 ? l.at(-2) : null, beide = /^(?:wer|welche[rs]?|was)(?:\s+(?:von (?:beiden|den beiden)|davon))?\s+(?:hat|hatte|ist|war|kostet|macht|sind|waren)(?:\s+(?:denn|die|am))*\s+(mehr|weniger|höher|niedriger|teurer|billiger|meisten|wenigsten)(?:\s+(?:stunden|von beiden))?$/iu.exec(k);
  if (beide && v && /beiden/iu.test(k)) { const mon = (y) => (/^\S+ \d{4}/u.exec(y.kopf) || [y.kopf.slice(0, 12)])[0], paar = g.person && v.person === g.person ? (() => { for (let i = l.length - 1; i > 0; i--) for (let j = i - 1; j >= 0; j--) if (l[i].person && l[j].person && l[i].person !== l[j].person && wert(l[i].kopf) && wert(l[j].kopf) && (mon(l[i]) === mon(l[j]))) return [l[j], l[i]]; return [v, g]; })() : [v, g]; const w = paar.map((y) => ({ y, w: wert(y.kopf) })); if (!w[0].w || !w[1].w || w[0].w.einheit !== w[1].w.einheit) return null; if (w[0].w.n === w[1].w.n) return F("Beide sind gleich.", [v.kopf, g.kopf]); const weniger = /weniger|niedrig|billig|wenigsten/iu.test(beide[1]), o = w[0].w.n > w[1].w.n === !weniger ? w : [w[1], w[0]], wer = (y) => (paar[0].person !== paar[1].person && y.person) || (paar[0].ort !== paar[1].ort && y.ort) || y.kopf.slice(0, y.kopf.indexOf(wert(y.kopf).roh)).replace(/[\s:,]+$/u, "") || y.kopf, d = Math.abs(w[0].w.n - w[1].w.n); return F(`${wer(o[0].y)}: ${o[0].w.roh}.`, [`${wer(o[1].y)}: ${o[1].w.roh}. Der Unterschied ist ${alsZahl(d, o[0].w.einheit)}.`]); }
  if (v && /^(?:warum|wieso|weshalb|woran liegt(?: das)?|wie kommt das)(?:\s+(?:so|ist|sind|war|das|es|viel|denn|dass?))*(?:\s+(?:weniger|mehr|höher|niedriger|teurer|billiger|gestiegen|gesunken|anders))$/iu.test(k)) {
    const a0 = wert(v.kopf), b0 = wert(g.kopf), null0 = (y, w) => (w && /(?:^|\s)(?:kein|keine|keinen|nichts)(?=\s|$)/iu.test(y.kopf) ? { n: 0, einheit: w.einheit, roh: "nichts eingetragen" } : null), a = a0 || null0(v, b0), b = b0 || null0(g, a0); if (!a || !b || a.einheit !== b.einheit) return null; if (a.n === b.n) return F("Beide sind gleich.", [v.kopf, g.kopf]);
    const je = (y) => new Map(y.zeilen.map((t) => [/^([^:]{3,60}): /u.exec(t), wert(t)]).filter(([m, w]) => m && w).map(([m, w]) => [m[1], w])), A = je(v), B = je(g), u = [...new Set([...A.keys(), ...B.keys()])].filter((n) => A.has(n) && B.has(n) && A.get(n).einheit === B.get(n).einheit).map((n) => [n, B.get(n).n - A.get(n).n, A.get(n), B.get(n)]).filter((x) => Math.abs(x[1]) > 0.004).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 5);
    return F(`Der Unterschied ist ${alsZahl(Math.abs(b.n - a.n), a.einheit)}: ${a.roh} und ${b.roh}.`, [...u.map(([n, , x, y]) => `${n}: ${x.roh} und ${y.roh}`), "Einen Grund hat niemand eingetragen."]);
  }
  const wo = /^(?:auf|in|bei|an) welcher (?:baustelle|strecke)(?:\s+(?:denn|war|waren|gab es))*\s+(?:am|die) (meisten|wenigsten)$/iu.exec(k); if (wo) { const n = new Map(); for (const t of g.zeilen) for (const o of L(z.woerter.baustellen)) if (t.includes(o)) n.set(o, (n.get(o) || 0) + 1); const all = wert(g.kopf), summe = [...n.values()].reduce((a, b) => a + b, 0); if (!n.size || !all || summe !== all.n) { const wann = wannVon(g, z.heute, z.jetzt); return /nachtschicht/iu.test(`${g.kopf} ${g.satz}`) ? { satz: `Auf welcher Baustelle gab es${wann ? ` ${wann}` : ""} die ${wo[1]} Nachtschichten?` } : null; } const o = [...n].sort((a, b) => (wo[1] === "wenigsten" ? a[1] - b[1] : b[1] - a[1])); return F(`${o[0][0]}: ${o[0][1]} von ${summe}.`, o.slice(1).map(([a, b]) => `${a}: ${b}`)); }
  return null;
}
const aufzaehlen = (l) => (l.length < 2 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l.at(-1)}`);

// ---- die kurze Frage -------------------------------------------------------------------------------------
function kurzeFrage(k, l, z) {
  const g = l.at(-1), mit = (f) => [...l].reverse().find(f) || null, P = mit((y) => y.personen.length || y.person), V = mit((y) => y.wagen.length), wann = wannVon(g, z.heute, z.jetzt), voll = ganzeFrage(l, l.length - 1, z) || g.satz; let m;
  // « und Bus 5? », « und die Verwaltung? », « und letzten? », « und wer die wenigsten? » : dieselbe Frage, ein Wort anders
  if (new RegExp(`^(?:und\\s+)?(?:(?:der|die|das|den|beim|bei|mit)\\s+)*(${FAHRZEUG.source})$`, "iu").test(k)) { const neu = gross(txt((k.match(FAHRZEUG) || [])[0])), alt = voll.match(FAHRZEUG) || []; if (alt.length === 1 && klein(alt[0]) !== klein(neu)) return { satz: voll.replace(alt[0], () => neu) }; }
  { const r = /^(?:(?:und|bei|der|die|das|den|dem|im)\s+)*(\p{L}+)$/iu.exec(k), l2 = Object.values(DROLE_LABEL), neu = r && l2.find((x) => klein(x) === klein(r[1])), alt = neu && l2.find((x) => new RegExp(`(^|\\s)${esc(x)}(?=$|[\\s?,.])`, "iu").test(voll)); if (alt && alt !== neu) return { satz: voll.replace(new RegExp(`(?:(der|die|das|den|dem)\\s+)?${esc(alt)}`, "iu"), (_, a) => (a ? `${/e?ung$|e?ion$|schaft$|leitung$|haltung$|führung$/iu.test(neu) ? (/^de/u.test(klein(a)) && klein(a) !== "der" ? "der" : "die") : /master|admin|fuhrpark|kraftstoff/iu.test(neu) ? "der" : "das"} ${neu}` : neu)) }; }
  if ((m = /^(?:(?:im|in|der|die|den|vom|am|für)\s+)*(letzte|vorige|nächste|diese|kommende)[nrsm]?(?:\s+(monat|woche|jahr|quartal))?$/iu.exec(k))) { const zt = (g.stand && g.stand.zeit) || zeitLesen(voll, z.jetzt), was = m[2] ? klein(m[2]) : zt && zt.genannt === "monat" ? "monat" : zt && (zt.genannt === "woche") ? "woche" : null; if (was) { const w = klein(m[1]), neu = was === "monat" ? `${w}n Monat` : was === "woche" ? `${w} Woche` : was === "jahr" ? `${w}s Jahr` : `${w}s Quartal`, re = /(?:(?:im|in\s+(?:der|dem)|in|der|den)\s+)?(?:(?:diese|letzte|vorige|nächste|laufende)[nrsm]?\s+(?:monat|woche|jahr|quartal)|kw\s*\d{1,2}|(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)(?:\s+\d{4})?)/iu, s0 = voll.replace(/[?.!\s]+$/u, ""); return { satz: `${re.test(s0) ? s0.replace(re, () => neu) : `${s0} ${neu}`}?` }; } }
  if ((m = /^(?:wer|welche[rs]?|wo|was)?\s*(?:hat\s+|ist\s+|sind\s+)?(?:am|die|der|das|den)\s+(wenigsten?|meisten?|kleinsten?|größten?|niedrigsten?|höchsten?|billigsten?|teuersten?)$/iu.exec(k)) && /(?:^|\s)(?:am\s+)?(?:meisten?|wenigsten?|höchsten?|niedrigsten?|größten?|kleinsten?|teuersten?|billigsten?)(?=\s|[?]|$)/iu.test(voll)) return { satz: voll.replace(/(^|\s)(?:meisten?|wenigsten?|höchsten?|niedrigsten?|größten?|kleinsten?|teuersten?|billigsten?)(?=\s|[?]|$)/iu, (_, v) => `${v}${m[1]}`) };
  // « und am Dienstag? » nach « und Cleo? » : die ganze Frage, nicht nur ihr letztes Stück
  if (l.length > 1 && KURZ.test(g.satz)) { const c = cases(k, z), vor = ganzeFrage(l, l.length - 1, z); if (vor && c.etwas && !c.rest.length && !c.offen) { const tag = c.zeit ? tagDerWoche(c.zeit, zeitLesen(vor, z.jetzt), vor, z.heute, z.jetzt) : null, satz = eingesetzt(vor, tag ? { ...c, zeit: tag } : c, z); if (klein(satz) !== klein(vor)) return { satz: /\?$/u.test(satz) ? satz : `${satz}?` }; } }
  // eine neue Frage über dasselbe
  const eine = (frage, satz) => { const lP = P ? (P.stand.person ? [P.stand.person] : P.personen) : []; return !lP.length ? null : lP.length === 1 ? { satz: satz(lP[0]) } : welche(frage, lP, satz); };
  if (/^(?:und\s+)?wer\s+(?:springt|kann|könnte|soll)\s+(?:denn\s+)?(?:(?:für|statt)\s+(?:ihn|sie|ihm|ihr|den|die)\s+)?(?:ein|einspringen)$|^(?:gibt es (?:einen )?|wer ist (?:der )?)ersatz$|^wer (?:kann|könnte|macht) (?:ihn|sie|das) (?:ersetzen|vertreten)$|^wer (?:vertritt|ersetzt) (?:ihn|sie)$/iu.test(k) && P && !(z.drole === "teamleiter")) { const t = HAT_TAG.test(g.satz) || /^am /u.test(wann) ? wann : "heute"; return eine("Für wen suche ich Ersatz?", (n) => `Wer kann für ${n} ${t || "heute"} einspringen?`); }
  if (/^(?:wer|bis wann|wie lange|wann|was|wo|seit wann|wie weit)/iu.test(k) && g.projekt && /projekt/iu.test(`${g.satz} ${g.kopf}`)) { const n = g.projekt; if (/^wer (?:leitet|macht|führt|verantwortet|betreut) (?:das|es)$|^wer ist (?:der |die )?(?:projekt)?(?:leiter|leiterin|leitung|verantwortliche)$/iu.test(k)) return { satz: `Wer leitet Projekt ${n}?` }; if (/^(?:wie lange|bis wann) (?:läuft|geht|dauert) (?:das|es)(?: noch)*$|^wann (?:ist|endet|hört) (?:das|es|ende|schluss)(?: (?:fertig|auf|vorbei|zu ende))?$/iu.test(k)) return { satz: `Wie lange läuft Projekt ${n} noch?` }; if (/^wer ist (?:der |dort )?(?:kunde|auftraggeber)$|^für wen(?: ist das)?$/iu.test(k)) return { satz: `Wer ist der Kunde von Projekt ${n}?` }; }
  if ((m = /^(?:und\s+)?(?:wann|um wie ?viel uhr|ab wann)\s+(?:(?:fangen|fängt|beginnt|beginnen|starten|startet|müssen|muss|geht|gehts)\s*(?:die|sie|der|er|es|das|wir)?)(?:\s+(?:da|dort|denn|an|los|anfangen|beginnen|die schicht|die arbeit|morgens|früh))*$/iu.exec(k)) && (g.ort || wann)) return { satz: `Wann beginnt die Arbeit${g.ort ? ` auf ${g.ort}` : ""}${wann ? ` ${wann}` : ""}?`, ort: g.ort, wann };
  if (V && V === g && /^(?:und\s+)?seit wann(?:\s+(?:schon|denn|hat er (?:ihn|den|das)|fährt er (?:den|ihn)))*$/iu.test(k) && g.wagen.length === 1) { const n = g.personen[0]; if (n) return { satz: `Seit wann fährt ${n} den ${g.wagen[0]}?` }; const d = g.zeilen.find((t) => /^\d{2}\.\d{2}\.\d{4}|(?:^|\s)seit\s/u.test(t)); if (d) return F(d); }
  if (V && (m = /^(?:und\s+)?(?:welche[rs]?|was)(?:\s+davon|\s+von denen)\s+(.+)$/iu.exec(k))) { const v = V.wagen; if (/tüv/iu.test(m[1])) return v.length === 1 ? { satz: `Bis wann hat ${v[0]} TÜV?` } : null; if (v.length === 1) return { satz: `Ist ${v[0]} ${m[1].replace(/^(?:ist|sind|hat|haben)\s+/iu, "")}?` }; }
  if (/^wie alt (?:wird|ist) (?:er|sie)(?: denn| dann| jetzt)?$/iu.test(k) && P) return /kein Geburtstag/iu.test(P.kopf) ? F(P.kopf) : eine("Wen meinst du?", (n) => `Wann hat ${n} Geburtstag?`);
  const A = mit((y) => y.artikel.length); if (A && A === g && /^wo (?:sind|ist|liegen|liegt|stecken|steckt) (?:die|der|das|sie|es|er)(?:\s+(?:alle|denn|jetzt|gerade|genau))*$/iu.test(k)) return g.artikel.length === 1 ? { satz: `Wo sind die Artikel ${g.artikel[0]}?`, artikel: g.artikel[0] } : welche("Welchen Artikel meinst du?", g.artikel, (n) => `Wo ist ${n}?`);
  if (/^(?:und\s+)?(?:wo (?:ist|liegt) (?:das|die|es)(?:\s+(?:genau|denn|überhaupt|eigentlich))*|wie komme? (?:ich|wir) (?:da|dort)\s?hin|(?:was ist |wie ist )?(?:die|deren) (?:genaue )?adresse|adresse)$/iu.test(k)) { if (g.haeuser.length === 1) return { satz: `Wie ist die Adresse von ${g.haeuser[0]}?` }; if (g.ort) return { satz: `Wie ist die Adresse der Baustelle ${g.ort}?` }; const o = g.orte; return o.length > 1 ? welche("Welche Baustelle meinst du?", o, (n) => `Wie ist die Adresse der Baustelle ${n}?`) : null; }
  if (g.haeuser.length === 1 && /^(?:und\s+)?bis wann(?:\s+(?:denn|noch|geht das|haben wir (?:das|die|es)|läuft (?:das|die|es)|sind die da|bleiben (?:die|sie)))*$/iu.test(k)) return g.person ? { satz: `Wann zieht ${g.person} aus?` } : { satz: `Bis wann läuft der Vertrag von ${g.haeuser[0]}?` };
  return null;
}

// ---- der Auftrag mit « ihn », « das », « davon », « dort », « die erste » ----------------------------------
const ORDNUNG = /(^|\s)(?:den|die|das|der|dem)\s+(erste|zweite|dritte|vierte|letzte|obere|oberste|andere)[nrsm]?(?=$|\s+(?!\p{Lu})|[,.!])/u, PLATZ = { erste: 0, obere: 0, oberste: 0, zweite: 1, dritte: 2, vierte: 3 };
const FW = /(^|\s)(?:ihn|sie|es|das|den|die|dies|diese[nrs]?)(?=$|\s+(?!\p{Lu})|[,.!])/u, FW_AUCH = /(^|\s)(?:ihn|sie|es|das|den|die)(?=$|\s)/u;
function auftrag(k, l, z) {
  if (!TUN.test(k) || /:\s/u.test(k) || k.split(/\s+/u).length > 14) return null; const mit = (f) => [...l].reverse().find(f) || null, g = l.at(-1), eigen = drin(z.woerter.personen, k), vornamen = L(z.woerter.personen).filter((p) => teile(k).includes(teile(p)[0])), nennt = eigen.length || vornamen.length;
  let s = k, m; const V = mit((y) => y.wagen.length), A = mit((y) => y.artikel.length), H = mit((y) => y.haeuser.length), P = mit((y) => y.personen.length), wann = wannVon(g, z.heute, z.jetzt), tag = /^(?:heute|am )/u.test(wann) && wann !== "heute" ? wann : "";
  // « Setz die erste in Testdorf ein », « setz den ersten bei Enno rein »
  if ((m = ORDNUNG.exec(k)) && klein(m[2]) !== "andere") { const zeile = P === g ? g.personen : [], wl = !zeile.length && V === g ? g.wagen : zeile, n = klein(m[2]) === "letzte" ? wl.at(-1) : wl[PLATZ[klein(m[2])]]; if (n) return { satz: k.replace(ORDNUNG, (_, v) => `${v}${n}${tag && !HAT_TAG.test(k) ? ` ${tag}` : ""}`) }; }
  // « bestell davon 20 », « gib 5 davon nach Testdorf »
  if (/(^|\s)davon(?=\s|$)/iu.test(k) && A) { const setz = (n) => txt(k.replace(/(\d+|\p{L}+)\s+davon(?=\s|$)/iu, (x, a) => (/^(?:\d+|ein\p{L}*|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|zwanzig)$/iu.test(a) ? `${a} ${n}` : `${a} davon`)).replace(/davon\s+(?:noch\s+)?(\S+)/iu, (_, a) => `${a} ${n}`)); return A.artikel.length === 1 ? { satz: setz(A.artikel[0]) } : welche("Welchen Artikel meinst du?", A.artikel, setz); }
  if (A === g && g.artikel.length && /^(?:bitte\s+)?(?:bestell|hol|kauf)\p{L}*\s+(?:noch\s+|mal\s+)*(\d+)(?:\s+(?:nach|stück|neue))?$/iu.test(k)) { const n = /(\d+)/u.exec(k)[1]; return g.artikel.length === 1 ? { satz: `Bestell ${n} ${g.artikel[0]} nach` } : welche("Welchen Artikel meinst du?", g.artikel, (a) => `Bestell ${n} ${a} nach`); }
  // « gib ihn Silas », « gib das Ida ab Montag », « gib Silas den »
  if (V && !(s.match(FAHRZEUG) || []).length && (m = /^((?:bitte\s+)?gib\p{L}*|geb\p{L}*|nimm)\s+(?:(?:ihn|es|das|den|sie|die)\s+(.+)|(.+?)\s+(?:ihn|den|das|es))$/iu.exec(k)) && nennt && (V === g || !P || l.indexOf(V) >= l.indexOf(P) - 1)) { const rest = txt(m[2] || m[3]).replace(/^(?:dem|der|an)\s+(?=\p{Lu})/u, ""), wer = [...eigen, ...vornamen].find((n) => klein(rest).startsWith(klein(n)) || klein(rest).startsWith(teile(n)[0])); if (wer) { const nach = txt(rest.slice(klein(rest).startsWith(klein(wer)) ? wer.length : rest.split(/\s+/u)[0].length)), satz = (w) => txt(`Gib ${wer} den ${w} ${nach}`); return V.wagen.length === 1 ? { satz: satz(V.wagen[0]) } : welche("Welches Fahrzeug meinst du?", V.wagen, satz); } }
  if (V === g && g.wagen.length === 1 && !(s.match(FAHRZEUG) || []).length && FW.test(k) && /^(?:bitte\s+)?(?:bring|stell|sperr|gib|buch|melde?|setz|trag|hol|mach|plan)/iu.test(k) && /werkstatt|sperr|frei|tüv|reifen|wartung|inspektion/iu.test(k)) return { satz: k.replace(FW, (_, v) => `${v}${g.wagen[0]}`) };
  // Leistungsnachweise und Rechnungen : « nimm ihn an », « mahn die an »
  const ln = /leistungsnachweis|^ln-/iu.test(`${g.id} ${g.kopf} ${g.satz}`) || /nachweis/iu.test(g.satz) && z.drole === "lnb";
  if (ln && /^(?:bitte\s+)?(?:nimm|lehn|gib|bestätig|genehmig|prüf)\p{L}*\s+(?:ihn|den|das|es|sie|die)(?:\s+bitte)?\s*(an|ab|frei|zurück)?(?:\s*[,:]?\s*(.+))?$/iu.test(k) && g.ort) { m = /^(?:bitte\s+)?(\p{L}+)\s+\S+(?:\s+bitte)?\s*(an|ab|frei|zurück)?(.*)$/iu.exec(k); const ab = /^lehn/iu.test(m[1]) || klein(m[2] || "") === "ab"; return { satz: `${ab ? "Lehn" : "Nimm"} den Leistungsnachweis von ${g.ort}${wann ? ` ${wann.replace(/^am /u, "vom ")}` : ""} ${ab ? "ab" : "an"}${txt(m[3]) ? `, ${txt(m[3]).replace(/^[,\s]+/u, "")}` : ""}` }; }
  if (ln && /^(?:bitte\s+)?(?:mahn|forder|fordr|erinner)\p{L}*\s+(?:die|sie|das|den|es|ihn|alle)(?:\s+(?:alle|bitte|mal|fehlenden))*\s*(?:an|ein|nach)?$/iu.test(k)) return { satz: `Mahn die fehlenden Leistungsnachweise${g.ort ? ` von ${g.ort}` : ""}${wann ? ` ${wann}` : ""} an` };
  if ((m = /Rechnung\s+([\p{L}\d][\p{L}\d/-]*\d)/u.exec(`${g.kopf} ${g.zeilen.length === 1 || (g.x.f && g.x.f.folge) ? g.zeilen[0] || "" : ""}`)) && FW_AUCH.test(k) && /^(?:bitte\s+)?(?:mahn|storn|schick|erinner|markier|buch)/iu.test(k) && !nennt) return { satz: k.replace(FW_AUCH, (_, v) => `${v}die Rechnung ${m[1]}`) };
  // « bring Oda dort unter », « verlänger das um eine Woche »
  if (H && /(^|\s)(?:dort|da|dorthin|dahin|darin)(?=\s|$)/iu.test(k) && /unter|zimmer|bett|schlaf|wohn|buch|ein(?:quartier|zieh)/iu.test(k)) { const setz = (n) => { const b = /^(?:bitte\s+)?(?:bring|pack|steck|quartier|setz|leg)\p{L}*\s+(.+?)\s+(?:dorthin|dahin|dort|da|darin)(?:\s+(.*?))?\s*(?:unter|ein|rein|hin)(?:\s+(.*))?$/iu.exec(k); return b ? txt(`Buche ${b[1]} in ${n} ${b[2] || ""} ${b[3] || ""}`) : k.replace(/(^|\s)(?:dorthin|dahin|dort|da|darin)(?=\s|$)/iu, (_, v) => `${v}in ${n}`); }; return H.haeuser.length === 1 ? { satz: setz(H.haeuser[0]) } : welche("In welchem Haus?", H.haeuser, setz); }
  if (H === g && /^(?:bitte\s+)?(?:verl[aä]nger|kündig)\p{L}*\s+(?:das|es|die|sie|den|ihn)(?=\s|$)/iu.test(k)) { const setz = (n) => k.replace(/(\s)(?:das|es|die|sie|den|ihn)(?=\s|$)/iu, (_, v) => `${v}den Vertrag von ${n}`); if (g.person) return { satz: k.replace(/(\s)(?:das|es|die|sie|den|ihn)(?=\s|$)/iu, (_, v) => `${v}die Unterkunft von ${g.person}`) }; return g.haeuser.length === 1 ? { satz: setz(g.haeuser[0]) } : welche("Welches Haus meinst du?", g.haeuser, setz); }
  if (g.ort && /(^|\s)(?:dort|da|dorthin|dahin)(?=\s|$)/iu.test(k) && /^(?:bitte\s+)?(?:setz|plan|schick|trag|teil|bring|gib)/iu.test(k) && /(?:ein|hin|dazu|rein|dorthin|dahin)$/iu.test(k)) return { satz: `${k.replace(/(^|\s)(?:dorthin|dahin|dort|da)(?=\s|$)/iu, (_, v) => `${v}in ${g.ort}`)}${tag && !HAT_TAG.test(k) ? "" : ""}` };
  if (/^(?:bitte\s+)?(?:erinner|schreib|mahn|sag)\p{L}*\s+(?:alle|allen|die|denen)\s*,?\s*(?:die|bei denen|wo)?(?:\s+(?:das|es|was|noch))*\s+(?:fehlen|fehlt|offen sind|nicht (?:fertig|bestätigt haben))(?:\s+an)?$/iu.test(k)) { if (/nicht bestätigt/iu.test(`${g.kopf} ${g.zeilen.join(" ")}`)) return { satz: "Erinnere alle, die noch nicht bestätigt haben, an die Bestätigung" }; if (!g.personen.length) return F("In der Antwort davor fehlt keine Person, nur das:", [g.kopf, ...g.zeilen]); return { satz: `Erinnere ${aufzaehlen(g.personen)} daran` }; }
  if (!nennt && (m = /^Darum kümmert sich: (.+?)\.?$/u.exec(g.kopf)) && /(?:^|\s)(?:ihm|ihr|ihn|denen|ihnen)(?=\s|$)/iu.test(k) && /^(?:bitte\s+)?(?:schreib|sag|erinner|schick|frag)/iu.test(k)) { const rest = txt(k.replace(/^(?:bitte\s+)?\p{L}+\s+\S+/iu, "")); return m[1] === DROLE_LABEL[z.drole] ? welche(`Das bist du selbst: ${m[1]}. Soll ich es dir als Aufgabe aufschreiben?`, ["Ja, als Aufgabe aufschreiben"], () => `Leg eine Aufgabe für mich an: ${g.zeilen[0] || g.satz}${rest ? `, ${rest}` : ""}`) : { satz: `Schreib an die Abteilung ${m[1]}${rest ? ` ${rest}` : ""}` }; }
  // Personen : « ihm », « ihr », « ihn »
  if (!nennt && P && (m = /(^|\s)(ihm|ihr|ihn|sie|ihnen|denen)(?=$|\s|[,.!])/u.exec(k))) {
    const viele = /^(?:ihnen|denen)$/u.test(m[2]), kopf1 = P.x.f && P.x.f.folge && P.personKopf.length === 1 ? P.personKopf : null, wer = P.stand.person ? [P.stand.person] : kopf1 || P.personen, urlaub = /urlaub/iu.test(`${P.satz} ${P.kopf}`), sache = ohneKlammer((P.x.f && P.x.f.folge ? [P.kopf, ...P.zeilen] : P.zeilen).find((t) => t.startsWith(wer[0]) && /:\s/u.test(t)) || "").replace(/^[^:]+:\s*/u, "").split(/,\s+bis\s|,\s+(?:seit|fehlt)/u)[0];
    const satz = (n) => { let t = k.replace(m[0], `${m[1]}${n}`); if (urlaub && /^(?:bitte\s+)?(?:genehmig|gib|trag|lehn)/iu.test(k) && !/urlaub|frei/iu.test(k)) t = t.replace(n, `${n} Urlaub`).replace(/Urlaub den /u, "Urlaub am "); if (/(^|\s)daran(?=\s|$)/iu.test(t)) t = txt(t.replace(/(^|\s)daran(?=\s|$)/iu, sache ? ` an ${sache}` : " ")); return t; };
    if (viele) return { satz: satz(aufzaehlen(wer)) }; if (wer.length === 1) return { satz: satz(wer[0]) }; return m[2] === "sie" && wer.length > 1 ? null : welche("Wen meinst du?", wer, satz);
  }
  if (nennt && (eigen[0] || vornamen[0]) && /urlaub/iu.test(g.satz) && /^(?:bitte\s+)?genehmig/iu.test(k) && !/urlaub/iu.test(k)) return null;
  return null;
}

/** Eine Antwort aus der Antwort (« wer genau? ») redet noch vom selben Tag, derselben Baustelle, demselben Auto. */
const erbt = (l) => { l.forEach((y, i) => { const v = l[i - 1]; if (!v || y.befehl || !(y.x.f && y.x.f.folge) || y.id) return; y.stand = v.stand; y.kopfVon = v.kopfVon || v.kopf; y.satzVon = v.satzVon || v.satz; for (const k of ["ort", "projekt"]) y[k] = y[k] || v[k]; for (const k of ["wagen", "haeuser", "artikel"]) if (!y[k].length) y[k] = v[k]; }); return l; };

// ---- der Eingang -----------------------------------------------------------------------------------------
const ZURUECK = /^(?:(?:nein|ach|oh|ups|halt|stopp|quatsch)[\s,.!]+)*(?:(?:doch\s+)?(?:wieder\s+)?(?:zurück(?:\s+damit)?|rückgängig|raus damit|weg damit)|doch\s+(?:wieder\s+)?(?:rein|raus|zurück|nicht|lieber nicht)(?:\s+(?:damit|bitte))?|(?:mach|nimm|hol|setz)\p{L}*\s+(?:das|es|ihn|sie|den|die)\s+(?:doch\s+|bitte\s+)*(?:wieder\s+)(?:rein|raus|zurück|weg|rückgängig)|(?:das\s+)?war\s+(?:falsch|ein\s+fehler|ein\s+versehen)|wie\s+vorher(?:\s+bitte)?|alles\s+zurück|lieber\s+(?:doch\s+)?nicht)$/iu;
const AUCH_TAG = new RegExp(`^(?:und\\s+|dann\\s+)*(?:auch\\s+|noch\\s+|das\\s+gleiche\\s+|dasselbe\\s+|genauso\\s+)*(?:auch\\s+)?(?:am\\s+|für\\s+(?:den\\s+)?)?(${TAGWORT})(?:\\s+(?:auch|genauso|ebenso|noch|bitte))*$`, "iu"), AUCH_WORT = /(?:^|\s)(?:auch|noch|gleiche|dasselbe|genauso|ebenso)(?=\s|$)/iu;
const NEIN_VORN = /^(?:nein|nee|ne|nö|quatsch|falsch|halt|stopp|moment)(?=[\s,.!])/iu;

const NUR_ZEIT = new RegExp(`^(?:(?:ab|von|vom|bis|zum|am|für|und|dem|den|einschließlich)\\s+|(?:${TAGWORT}|\\d{1,2}\\.\\s?(?:januar|februar|märz|april|mai|juni|juli|august|september|oktober|november|dezember)|(?:eine|zwei|drei|vier|\\d+)\\s+(?:nacht|nächte|tage?|wochen?|monate?))(?:\\s+|$))+$`, "iu");
/** « nein, den anderen » : dieselbe Bitte, die nächste Person der Liste, aus der sie kam. */
function anderer(q, x, alle, z) {
  if (!/^(?:(?:nein|nee|ne)[\s,.!]+)?(?:lieber\s+)?(?:den|die|der)\s+(?:andere|zweite|dritte|nächste)[nr]?$/iu.test(q)) return null; const satz = karteVon(x), wer = drin(z.woerter.personen, satz)[0], liste = wer && [...alle.slice(0, -1)].reverse().find((y) => !y.befehl && y.personen.includes(wer) && y.personen.length > 1); if (!liste) return null;
  const and = liste.personen.filter((p) => p !== wer), setz = (n) => satz.replace(new RegExp(esc(wer), "iu"), () => n), st = x.befehl ? { statt: x } : {}, i = /zweite/iu.test(q) ? 1 : /dritte/iu.test(q) ? 2 : -1; if (i > 0 && liste.personen[i] && liste.personen[i] !== wer) return { satz: setz(liste.personen[i]), ...st }; return and.length === 1 ? { satz: setz(and[0]), ...st } : welche("Wen meinst du?", and, setz);
}
export function gespraech(roh, { faden = [], welt = null, kontext = null, jetzt = new Date(), woerter = {}, ordre = null } = {}) {
  const q = txt(roh).replace(/[?.!\s]+$/u, ""), fragt = /\?\s*$/u.test(txt(roh)); if (!q || q.length > 140 || q.split(/\s+/u).length > 16) return null; const f = L(faden).filter((x) => x && !x.briefing && !x.denkt), x = f.at(-1); if (!x || (x.f && x.f.weiter)) return null;
  const drole = (kontext && kontext.drole) || null, z = { woerter: { personen: [], baustellen: [], haeuser: [], projekte: [], ...woerter }, jetzt, heute: berlinTag(jetzt), drole }, k = q.replace(VORN, "").trim() || q;
  const alle = erbt(f.slice(-8).map((y) => lesen(y, z.woerter))), offen = x.befehl && x.stand === "offen" ? x : null, kart = f.map((y) => !!y.befehl).lastIndexOf(true), getan = !offen && kart >= f.length - 3 && kart >= 0 && f[kart].stand === "lauf" && f[kart].lauf && f[kart].lauf.ok && !f.slice(kart + 1).some((y) => TUN.test(satzVon(y))) ? f[kart] : null;
  // ① die Karte, die noch auf ihr « Ja » wartet
  if (offen) {
    const kr = korrigiert(txt(roh), offen, { welt }); if (kr && kr.nein) return { nein: offen }; if (kr && kr.satz && NEIN_VORN.test(q)) return { satz: kr.satz, statt: offen };
    const dz = anderer(q, offen, alle, z); if (dz) return dz;
    if (offen.befehl.blockiert && !fragt && NUR_ZEIT.test(q) && !HAT_TAG.test(karteVon(offen))) return { satz: `${karteVon(offen).replace(/[.!\s]+$/u, "")} ${txt(roh)}`, statt: offen };
    if (V1(k, alle)) return { satz: `Bring ${V1(k, alle)} ${k}` };
    if (kr && kr.satz && !fragt && /^(?:um|bis|ab)\s/iu.test(q) && q.split(/\s+/u).length < 6) return { satz: kr.satz, statt: offen };
  }
  // ② schon getan : zurück, oder noch einmal für einen anderen Tag, an jemand anderen
  if (getan && !fragt && ZURUECK.test(q)) return { satz: "Mach das rückgängig" };
  const letzte = [...f].reverse().find((y) => y.befehl) || null;
  if ((offen || getan) && !fragt) {
    const satz = karteVon(offen || getan), m = AUCH_TAG.exec(q); if (m && AUCH_WORT.test(q) && HAT_TAG.test(satz)) { const neu = /^(?:heute|morgen|übermorgen|gestern)$/iu.test(m[1]) ? m[1] : `am ${m[1]}`, s2 = satz.replace(new RegExp(`(^|\\s)(?:am\\s+|vom\\s+|für\\s+)?(?:${TAGWORT})(?=$|[\\s,.!?:])`, "iu"), (_, v) => `${v}${neu}`); if (s2 !== satz) return { satz: s2 }; }
  }
  if (letzte && !fragt) { const satz = karteVon(letzte), b = /^Schick\p{L}*\s.+?\seine Nachricht:\s*(.+)$/iu.exec(satz), m = /^(?:schick|schreib|sag|send|gib)\p{L}*\s+(?:(?:das|es|dasselbe|das gleiche|die nachricht)\s+)?(?:bitte\s+|auch\s+|noch\s+)*(?:an\s+)?(.+?)(?:\s+(?:auch|genauso|dasselbe|das gleiche|das auch))*$/iu.exec(k); if (b && m && (/(?:^|\s)(?:auch|dasselbe|gleiche|genauso)(?=\s|$)/iu.test(k)) && (letzte === x || f.indexOf(letzte) >= f.length - 2)) { const c = cases(m[1].replace(/(?:^|\s)(?:auch|das|es|an|noch|bitte)(?=\s|$)/giu, " "), z); if (c.person && !c.rest.length) return { satz: `Schick ${c.person} eine Nachricht: ${b[1]}` }; } }
  if (offen && /(?:^|\s)\d{1,2}\.\s*$/u.test(txt(roh))) return null;   // « nein, bis zum 14. » : den Monat ergänzt der Leser der Tage
  if (offen) { if (NEIN_VORN.test(q) && q.split(/\s+/u).length < 7 && q.split(/\s+/u).length > 1 && !(ordre && ordre(k.replace(NEIN_VORN, "").replace(/^[\s,.!]+/u, "")))) return F("Das habe ich nicht verstanden. Die Karte ist noch unverändert.", ["Was soll anders sein? Zum Beispiel: „nein, am Freitag“, „nein, 150 Euro“, oder „doch nicht“."]); }
  // Wily hat gerade etwas gefragt (« Welchen Artikel meinst du? ») : « doch nicht », « nein, 30 », oder die Antwort steckt im Satz
  const wahl = !x.befehl && x.f && L(x.f.vorschlaege).length ? x.f.vorschlaege : null;
  if (wahl && !fragt) {
    if (/^(?:nein[\s,.!]+)?(?:doch\s+(?:lieber\s+)?nicht|lieber\s+(?:doch\s+)?nicht|lass(?:\s+(?:es|das|mal|gut sein))*|vergiss\s+(?:es|das))$/iu.test(q)) return F("Gut, ich mache nichts.");
    const dz = TUN.test(satzVon(x)) ? anderer(q, x, alle, z) : null; if (dz) return dz;
    if (x.f.folge && NEIN_VORN.test(q)) { const neu = wahl.map((v) => { const kr = korrigiert(q, { stand: "offen", text: v.frage, befehl: { auftrag: { id: "x" } } }, { welt }); return kr && kr.satz ? { ...v, frage: kr.satz } : null; }); if (neu.every(Boolean)) return { f: { ...x.f, vorschlaege: neu } }; }
    if (/^(?:er|sie)\s+(?:ist|hat)\s.*(?:krank|urlaub|fieber|grippe|verletzt)/iu.test(q) && /^Ja(?![\p{L}])/u.test(txt(wahl[0].text)) && wahl[0].frage && /abwesen/iu.test(`${L(x.f.saetze).map((y) => y.text).join(" ")}`)) return { satz: wahl[0].frage };
  }
  // ③ ein Auftrag ohne Karte, dem noch ein Tag folgt : « Leg eine Aufgabe an für Ida: … », « bis Freitag », « nein, bis Montag »
  if (!x.befehl && !fragt && TUN.test(satzVon(x)) && /^(?:(?:nein|nee|ne)[\s,.!]+)?(?:bis|ab|am|um)\s+\S+(?:\s+\S+)?$/iu.test(q)) { const s0 = satzVon(x).replace(/[.!?\s]+$/u, ""), kr = korrigiert(q, { stand: "offen", text: s0, befehl: { auftrag: { id: "x" } } }, { welt }), BIS = new RegExp(`,?\\s*(?:bis|ab|am|um)\\s+(?:zum\\s+)?(?:${TAGWORT})$`, "iu"), neu = k.replace(NEIN_VORN, "").replace(/^[\s,.!]+/u, ""); return { satz: BIS.test(s0) ? s0.replace(BIS, `, ${neu}`) : /:\s/u.test(s0) ? `${s0}, ${neu}` : (kr && kr.satz) || `${s0} ${neu}` }; }
  if (!drole) return null;
  const l = alle.filter((y) => !y.leer); if (!l.length) return null; const fragen = l.filter((y) => !y.befehl);
  // ④ der Auftrag über das, was dasteht
  const a = fragt ? null : auftrag(k, l, z); if (a) return a.satz && klein(a.satz) === klein(q) ? null : a; if (TUN.test(k) && !fragt) return null;
  if (!fragt && getan === null && V1(k, l)) return { satz: `Bring ${V1(k, l)} ${k}` };
  { const m = /^(er|sie)\s+((?:ist|hat|kommt|fehlt|war|bleibt|kann|will)\s.+)$/iu.exec(k), P = [...l].reverse().find((y) => y.personen.length); if (m && !fragt && P && P === l.at(-1) && P.personen.length === 1) return { satz: `${P.personen[0]} ${m[2]}` }; }
  // ⑤ die kurze Frage
  if (!fragen.length || l.at(-1).befehl) return null; return ausDerAntwort(k, fragen, z) || kurzeFrage(k, fragen, z);
}
/** « bis Mittwoch in die Werkstatt » nach einem Satz über ein Auto. */
const V1 = (k, l) => (/^(?:(?:ab|bis|am|für)\s+.+\s+)?(?:in|zur|zum)\s+(?:die\s+)?(?:werkstatt|tüv)(?:\s+(?:ab|bis|am|für)\s+.+)?(?:\s+damit)?$/iu.test(k) && l.at(-1).wagen.length === 1 ? l.at(-1).wagen[0] : null);
