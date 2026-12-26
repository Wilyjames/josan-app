// S1, 26.12.2026 (Auftrag von COORD) — « ALLE », « ALLE AUSSER HANNO », « MAX UND ERIKA » bei Vorschuss, Überstunden, Lohn, Plan und Nachricht.
// Ein Auftrag über mehrere liest jede Person einzeln, mit demselben Leser und derselben Tür wie einzeln gesagt : dieselben Grenzen, dasselbe Zurück. Die Karte nennt alle, für die es gilt,
// wer nicht dabei sein soll, und bei wem es nicht geht. Nichts wird geschrieben ohne das Ja.
import { txt, klein, maVon, orteImSatz, homonym } from "../handelnBueroHilfe.js"; import { personenImSatz } from "../handelnEmpfaenger.js"; import { VORN, ausserIm } from "./ausser1226.js"; import { euro, monatText } from "./geldHilfe.js";
const L = (x) => (Array.isArray(x) ? x : []), G = "(?:all(?:e[nrms]?)?|olle[nr]?|sämtliche[nrms]?|jede[nrms]?)";
const ALLE = new RegExp(`(?:^|[\\s,])${G}(?=[\\s,.!]|$)`, "iu"), NENNT = new RegExp(`(?:^|[\\s,(])${VORN}\\s+(?!(?:einen?\\s+)?(?:grund|abzug|nachricht|stundens|vorschuss|überst))`, "iu"), VERBUNDEN = /\p{L}\s*(?:,|&|\s(?:und|sowie)\s)\s*(?:(?:von|für|dem|den|der|herrn?|frau|bei)\s+)*\p{Lu}?\p{L}/iu;
/** « alle Helfer », « alle in Hanau », « alle Teamleiter » : ein Teil der Leute, den diese Aufträge nicht kennen. */
const TEIL = new RegExp(`(?:^|\\s)${G}\\s+(?:(?:unsere[nr]?|die|den|der)\\s+)?(?:(?:neuen?|neue[nr]|kranken?|festen)(?!\\p{L})|(?:minijobber|aushilfen?|helfern?|teamleitern?|bauleitern?|fahrern?|sipos?|sicherungsposten|sakras?|sas?|bahnübergangsposten|büros?|büroleute\\p{L}*|azubis?|abteilungen)(?!\\p{L}))`, "iu");
/** « alle in Hanau », und Hanau kennt die App nicht : nie still für alle. */
const DORT = /(?:^|\s)(?:in|auf|bei|aus|von)\s+(?!(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Lohn|Gehalt|Überstunden|Vorschuss|Vorschüsse|Plan|Wochenplan|Konto|Arbeitszeitkonto|Raten|Euro|Allen|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag)(?!\p{L}))(\p{Lu}\p{L}{2,})/u;
/** Der Satz ohne das, was nach einem Doppelpunkt steht : ein Grund oder ein Text nennt keine Leute. */
const kopf = (s) => txt(s).split(/:\s/u)[0];
/** Die aktiven Leute, wie beim Schreiben an alle. */
export const alleLeute = (welt) => maVon(welt).filter((m) => m && m.id && txt(m.name) && m.aktiv !== false && !m.archiviert && !m.ausgetreten && !m.deletedAt).map((m) => ({ name: txt(m.name), maId: txt(m.id) }));
/** Meint der Satz mehrere? { satz (ohne die Ausnahme), raus: [Namen], leute: null (alle) | [Personen], einer? } oder { halt } ; null : eine Person oder keine. */
export function gruppeIm(satz, welt) {
  const s = txt(satz), alleLeuteDa = maVon(welt), a = ausserIm(s, alleLeuteDa), rest = a ? a.rest : s, k = kopf(rest), alle = !!a || ALLE.test(k), p = personenImSatz(k, alleLeuteDa);
  if (a && a.mehrdeutig.length) return { halt: `Mehrere Personen heißen so: ${a.mehrdeutig.join(", ")}. Wen soll ich auslassen? Nenn bitte den ganzen Namen.` };
  if (alle && !a && NENNT.test(k)) return { halt: "Wen soll ich auslassen? Diesen Namen kenne ich nicht." };
  if (!p.personen.length && !p.mehrdeutig.length) return alle ? { satz: rest, raus: a ? a.namen : [], leute: null } : null;
  if (p.personen.length > 1 && VERBUNDEN.test(k)) return p.mehrdeutig.length ? { halt: homonym(p.mehrdeutig) } : { satz: rest, raus: a ? a.namen : [], leute: p.personen };
  return alle && p.personen.length === 1 && !p.mehrdeutig.length ? { satz: rest, raus: [], leute: p.personen, einer: true } : null;
}
/** Nur « alle » (mit oder ohne Ausnahme) oder mehrere Namen : dann liest die Karte den gesagten Satz selbst, nichts schreibt ihn um. */
export const istGruppe = (satz, welt) => { const g = gruppeIm(satz, welt); return !!g && !g.einer; };
const merken = (f) => { const da = new Map(); return (...x) => { const k = JSON.stringify(x); if (!da.has(k)) da.set(k, Promise.resolve(f(...x))); return da.get(k); }; };
const grundKurz = (t, name) => txt(txt(t).split(/\s(?:Zum Beispiel:|Das geht:|Den Antrag stellt)/u)[0].replace(new RegExp(`^(?:Von\\s+|Bei\\s+)?${name.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}\\s+`, "u"), "")).replace(/\.$/u, "");
const namen = (l) => l.join(", "), NICHT_GELESEN = /nicht (?:ganz |vollständig )?gelesen|gehört nicht zu deinem|wer die Beträge je Person|entscheidet die Lohnbuchhaltung|trägt die Lohnbuchhaltung/iu;
/** Neue Vorschüsse für mehrere : ein Schritt, ein Eintrag für alle oder für niemand (geldStundenA5.js) ; jeder andere Schritt bleibt je Person. */
const zusammen = (S) => { const V = S.filter((s) => s.porte === "vorschussEintragen"); if (V.length < 2 || new Set(V.map((s) => s.args.abzugMonat || "")).size > 1) return S; const { ruf, maId, name, betrag, grund, ...rest } = V[0].args, gleich = V.every((s) => s.args.betrag === betrag); void [ruf, maId, name, grund];
  const eins = { porte: "vorschuesseEintragen", args: { ...rest, liste: V.map((s) => ({ ruf: s.args.ruf, maId: s.args.maId, name: s.args.name, betrag: s.args.betrag, grund: s.args.grund })) }, text: `${gleich ? `Einen Vorschuss von ${euro(betrag)}` : "Die Vorschüsse"} für ${V.length} Personen eintragen und genehmigen${rest.abzugMonat ? `, Abzug im Lohn ${monatText(rest.abzugMonat)}` : ""}` };
  return S.flatMap((s) => (s === V[0] ? [eins] : V.includes(s) ? [] : [s])); };
/**
 *  Der Leser einer Person wird zum Leser für mehrere.
 *  @param einer der Leser einer Person ; er fragt `eine()` (geldHilfe.js), und die gibt `o.nur.person`
 *  @param wie.lesen { name: Quelle } : einmal gelesen, von allen Personen geteilt
 *  @param wie.wer async (o, g, leute) → [{ person, antrag?, ort? }] : wen es betreffen kann, sonst alle
 *  @param wie.je Zeilen, die je Person verschieden sind · wie.leer [Muster, Zeile] : wer nichts zu entscheiden hat · wie.keiner Satz, wenn niemand bleibt
 */
export const jeder = (einer, wie = {}) => async (o) => {
  if (o.nur) return einer(o); const g = gruppeIm(o.satz, o.welt); if (!g) return einer(o); if (g.halt) return { halt: g.halt };
  if (!g.leute && (TEIL.test(kopf(g.satz)) || (orteImSatz(kopf(g.satz), o.welt).length ? !wie.mitOrt : DORT.test(kopf(g.satz))))) return { halt: wie.mitOrt ? "Diese Baustelle oder Gruppe kenne ich nicht. Schreib den Namen bitte so wie im Plan, oder nenn die Personen." : "Das geht hier nur für alle oder für Personen mit Namen. Wen meinst du?" };
  const lesen = { ...(o.lesen || {}) }; for (const [n, f] of Object.entries(wie.lesen || {})) lesen[n] = merken(lesen[n] || ((...x) => f(o, ...x)));
  const o2 = { ...o, satz: g.satz, lesen }, da = (g.leute || alleLeute(o.welt)).filter((p) => !g.raus.includes(p.name)); if (!da.length) return { halt: "Dann bleibt niemand übrig.", zeilen: g.raus.length ? [["Nicht dabei", namen(g.raus)]] : [] };
  const ziele = wie.wer ? await wie.wer(o2, g, da) : da.map((person) => ({ person })); if (!Array.isArray(ziele)) return ziele; if (g.einer && ziele.length < 2) return einer(o);
  const raus = g.raus.length ? [["Nicht dabei", namen(g.raus)]] : [];
  if (!ziele.length) return { halt: wie.keiner || "Das betrifft gerade niemanden.", zeilen: raus };
  const geht = [], nicht = []; for (const z of ziele) { const r = await einer({ ...o2, nur: z }); const S = r.schritte || (r.schritt ? [r.schritt] : []); if (S.length && !r.halt) geht.push({ z, r, S }); else { if (NICHT_GELESEN.test(txt(r.halt))) return { halt: r.halt }; nicht.push({ z, t: grundKurz(r.halt, z.person.name), ganz: txt(r.halt) }); } }
  const leer = [], blieb = []; for (const [m, zeile] of wie.leer || []) { const l = nicht.filter((x) => m.test(x.ganz)); if (l.length) leer.push([zeile, namen([...new Set(l.map((x) => x.z.person.name))])]); for (const x of l) nicht.splice(nicht.indexOf(x), 1); } blieb.push(...nicht);
  const gruende = [...new Set(blieb.map((x) => x.t))], wort = blieb.length && gruende.length === 1 ? [["Geht nicht", `${namen(blieb.map((x) => x.z.person.name))}: ${gruende[0]}`]] : blieb.length ? [["Geht nicht", blieb.map((x) => `${x.z.person.name}: ${x.t}`).join("; ")]] : [];
  if (!geht.length) return { halt: gruende.length === 1 && !leer.length ? `${gruende[0].charAt(0).toUpperCase()}${gruende[0].slice(1)}.` : wie.keiner || "Hier ändert sich bei niemandem etwas.", zeilen: [...raus, ...leer, ...wort] };
  const zeilenVon = (x) => L(x.r.zeilen).filter(([k]) => k !== "Person"), gleich = (k, v) => geht.every((x) => zeilenVon(x).some(([a, b]) => a === k && b === v)), JE = wie.je || /^$/u;
  const einzeln = (x) => [...new Set(zeilenVon(x).filter(([k, v]) => JE.test(k) && (geht.length === 1 || !gleich(k, v))).map(([k, v]) => `${/^Bisher/u.test(k) ? "bisher " : /^Neuer/u.test(k) ? "neu " : ""}${txt(v)}`.replace(/^(?:auszahlen|ausgleichen):\s*/u, "")))].join(", "), je = new Map(); for (const x of geht) je.set(x.z.person.name, [...(je.get(x.z.person.name) || []), einzeln(x)].filter(Boolean)); const wen = [...je].map(([p, l]) => (l.length ? `${p}: ${l.join(" und ")}` : p));
  const n = new Set(geht.map((x) => x.z.person.name)).size, summe = geht.flatMap((x) => x.S).reduce((s, y) => s + Math.round((Number(y.args && y.args.betrag) || 0) * 100), 0) / 100;
  const gemein = geht.length > 1 ? zeilenVon(geht[0]).filter(([k, v]) => gleich(k, v)) : zeilenVon(geht[0]).filter(([k]) => !JE.test(k)), offen = []; const sage = (t) => { if (!offen.includes(t)) offen.push(t); };
  for (const x of geht) for (const t0 of L(x.r.offen)) { const p = x.z.person.name, t = n > 1 && t0.startsWith(`${p} bekommt`) ? t0.replace(`${p} bekommt`, "Jede Person bekommt") : t0, alleSo = geht.every((y) => L(y.r.offen).includes(t0)); sage(t !== t0 || alleSo || geht.length === 1 ? t : `${p}: ${t}`); }
  return { zeilen: [[`Für ${n} ${n === 1 ? "Person" : "Personen"}`, wen.join(/: /u.test(wen.join("")) ? "; " : ", ")], ...raus, ...gemein, ...(summe && geht.length > 1 ? [["Zusammen", euro(summe)]] : []), ...leer, ...wort], offen, schritte: zusammen(geht.flatMap((x) => x.S)) };
};
/** Die Leser, die eine Gruppe selbst lesen (unterwegs.js) : die Nummern der Karten. */
export const JE_KARTEN = Object.freeze(new Set(["vorschuss-neu", "vorschuss-ja", "vorschuss-nein", "vorschuss-abzug", "azk-auszahlen", "azk-vortragen", "azk-ausgleichen", "azk-minus-lassen", "lohn-freigeben", "lohnabrechnung-da", "pl_raus"]));
const HOEFLICH = /^(?:bitte\s+)?(?:kannst|könntest|würdest|magst)\s+du\s[\s\S]*\?\s*$/iu, ALLE_KRIEGEN = /^(?:alle|jeder)\s+(?:\p{L}+\s+)?(?:bekommen|bekommt|kriegen|kriegt|sollen)\s.*\d\s*(?:€|euro)\s+vorschuss/iu;
/** « Gib allen 50 Euro Vorschuss außer Hanno » : ein Umschreiber behielt nur « Vorschuss 50 Euro » oder Hanno allein. → der gesagte Satz für die Karte, die er meinte ; sonst null. */
export function gruppeDirekt(roh, satz, { welt = null, karte = null } = {}) {
  const s = txt(roh).replace(HOEFLICH, (t) => t.replace(/\?\s*$/u, "")); if (typeof karte !== "function" || /^⇢/u.test(s) || /\?\s*$/u.test(s) || !(istGruppe(s, welt) || (/(?:^|\s)alle\s(?:\p{L}+\s)?vorschüsse(?!\p{L})/iu.test(s) && (gruppeIm(s, welt) || {}).einer))) return null; let id, selbst; try { selbst = karte(s); id = ALLE_KRIEGEN.test(s) ? "vorschuss-ja" : (satz && karte(satz)) || selbst; } catch { return null; } if (!satz && id === selbst) return null;
  if (id === "stundensatz") { const g = gruppeIm(s, welt); if (!g.leute && !(g.raus || []).length) return null; }
  return JE_KARTEN.has(id) || id === "stundensatz" ? { satz: `⇢g:${id} ${s}`, zeigt: s, klar: true } : null;
}
/** Die Karte wartet, und es kommt « außer Hanno », « Hanno nicht », « Enno auch nicht » : er kommt zu den Ausgenommenen dazu. x : der letzte Eintrag des Gesprächs. */
export function jeFolge(roh, x, { welt = null } = {}) {
  const q = txt(roh).replace(/[.!\s]+$/u, ""), B = x && x.befehl && x.befehl.buero, karte = B && JE_KARTEN.has(B.id) && x.stand !== "lauf" ? txt(B.satz) : ""; if (!karte || !q || /\?$/u.test(q) || !istGruppe(karte, welt)) return null; const leute = maVon(welt);
  const s = q.replace(/^(?:nein|nee|ja|aber|und|doch|bitte|halt)[\s,]+/iu, "").replace(/^(?:lass|nimm)\s+(.+?)\s+(?:raus|weg|aus)$/iu, "außer $1").replace(/^(?:nur\s+|aber\s+)?(?:für\s+)?(?:den\s+|die\s+)?(\S+?(?:\s\S+?)??)\s+(?:aber\s+|bitte\s+|auch\s+)?(?:nicht|nich|net|ned|nit)$/iu, "außer $1");
  const n = new RegExp(`^${VORN}\\s`, "iu").test(s) && ausserIm(`alle ${s}`, leute); if (!n || klein(n.rest) !== "alle") return null; const da = ausserIm(karte, leute), rest = da ? da.rest : karte.replace(/[.!\s]+$/u, ""), wer = [...new Set([...(da ? da.namen : []), ...(n.mehrdeutig.length ? [n.wort] : n.namen)])];
  const i = rest.search(/:\s/u), dazu = `, außer ${wer.join(" und ")}`; return { satz: `⇢g:${B.id} ${i < 0 ? `${rest}${dazu}` : `${rest.slice(0, i)}${dazu}${rest.slice(i)}`}`, statt: x };
}
