// PREISE JE KUNDE UND FUNKTION (A1, 26.12.2026, COORD : Wily sagt, was der Schirm dieses Profils zeigt) — Projekte › « Preiskatalog je Kunde » und die eigenen Preise eines Projekts. PUR.
// Dasselbe Recht wie der Schirm : wer « Projekte » öffnen darf. Wer ihn nicht sieht, bekommt wie bisher die Absage (koo-f7 kundenpreis).
import { satz as antwortSatz, txt, liste, euro } from "../werkzeug.js"; import { FUNKTIONS_KATALOG } from "../../../../funktionen.js"; import { alsFunktion } from "../../../../../modules/assistent/voll1224/funktionsWorte.js"; import { projektName } from "./projekte.js";

const satz = (kopf, l) => antwortSatz(kopf, l.map((t) => ({ text: t })));
const platt = (s) => ` ${txt(s).toLowerCase().replace(/kunden(?=\s)/gu, "kunde").replace(/[^\p{L}\d]+/gu, " ").trim()} `, da = (t, n) => { const k = platt(n); return k.trim().length > 1 && t.includes(k); };
/** « Sipo », « Posten », « 100 », « Sicherungsaufsicht » → die Funktion, sonst null. */
export function funktionGefragt(s) {
  const z = FUNKTIONS_KATALOG.find((f) => new RegExp(`(?:^|[^\\d,.])${f.code}(?![\\d,.]|\\s*(?:€|euro))`, "iu").test(s)); if (z) return z; const t = platt(s), n = FUNKTIONS_KATALOG.find((f) => da(t, f.name)); if (n) return n;
  const k = (alsFunktion(`als ${txt(s).replace(/(?:^|\s)als(?=\s)/giu, " ")}`) || {}).funktion; return k ? FUNKTIONS_KATALOG.find((f) => f.kuerzel === k) || null : null;
}
const wort = (f) => `${f.code} ${f.kuerzel}`, zahlen = (o) => FUNKTIONS_KATALOG.filter((f) => o && o[f.code] !== "" && o[f.code] != null && Number(o[f.code]) > 0).map((f) => ({ f, p: Number(o[f.code]) }));
const SEIT = /(?:seit|ab)\s+wann|wann\s.*geändert/iu;
export function preisAntwort(x) {
  const s = txt(x.f.roh || x.f.text).replace(/^⇢\S+\s*/u, ""), t = platt(s), kat = x.q.projekteLv.kataloge || {}, P = liste(x.q.projekteListe.projekte), sd = x.q.stammdaten || {};
  const kunden = [...new Map([...Object.keys(kat), ...P.map((p) => p && p.kunde), ...liste(sd.kunden), ...liste(sd.kundenStammdaten).map((k) => k && k.name)].map(txt).filter(Boolean).map((n) => [n.toLowerCase(), n])).values()].sort((a, b) => b.length - a.length);
  const projekt = P.filter((p) => p && da(t, projektName(p))).sort((a, b) => projektName(b).length - projektName(a).length)[0] || null, kunde = kunden.find((n) => da(t, n)) || (projekt ? txt(projekt.kunde) : ""), ohne = [kunde, projekt ? projektName(projekt) : ""].filter(Boolean).reduce((a, n) => a.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&"), "iu"), " "), s), f = funktionGefragt(ohne);
  const seit = SEIT.test(s) ? ["Seit wann ein Preis gilt, steht im Preiskatalog nicht."] : [], K = zahlen(kat[kunde]);
  if (projekt) {
    const eigen = zahlen(projekt.preise), alle = FUNKTIONS_KATALOG.filter((y) => !f || y.code === f.code).map((y) => { const e = eigen.find((z) => z.f.code === y.code), k = K.find((z) => z.f.code === y.code); return e || k ? { f: y, p: (e || k).p, e: !!e } : null; }).filter(Boolean), n = projektName(projekt);
    if (!alle.length) return satz(`${n}: ${f ? `Für ${wort(f)} ist` : "Es ist"} kein Preis eingetragen.`, seit); if (f) return satz(`${n}: ${wort(f)} kostet ${euro(alle[0].p)} je Stunde.`, [alle[0].e ? "Der Preis steht im Projekt." : `Er kommt aus dem Preiskatalog von ${kunde}.`, ...seit]);
    return satz(`${n}: ${alle.length} ${alle.length === 1 ? "Preis" : "Preise"} je Stunde.`, [...alle.map((z) => `${wort(z.f)}: ${euro(z.p)}${z.e ? "" : ", aus dem Preiskatalog"}`), ...seit]);
  }
  if (kunde) {
    const N = P.filter((p) => p && !p.archiviert && txt(p.kunde).toLowerCase() === kunde.toLowerCase()), anders = N.flatMap((p) => zahlen(p.preise).filter((z) => (!f || z.f.code === f.code) && z.p !== (K.find((k) => k.f.code === z.f.code) || {}).p).map((z) => `${projektName(p)}: ${wort(z.f)} ${euro(z.p)}, eigener Preis im Projekt`)).slice(0, 6);
    if (f) { const k = K.find((z) => z.f.code === f.code); return satz(k ? `${kunde}: ${wort(f)} kostet ${euro(k.p)} je Stunde.` : `${kunde}: Für ${wort(f)} ist im Preiskatalog kein Preis eingetragen.`, [...anders, ...seit]); }
    return satz(K.length ? `${kunde}: ${K.length} ${K.length === 1 ? "Preis" : "Preise"} je Stunde.` : `${kunde}: Im Preiskatalog ist kein Preis eingetragen.`, [...K.map((z) => `${wort(z.f)}: ${euro(z.p)}`), ...anders, ...seit]);
  }
  if (/(?:^|\s)(?:bei|für|von|dem|der|unser\p{L}*)?\s*kunden?\s+\p{Lu}/u.test(s)) return { gemessen: true, kopf: "Diesen Kunden finde ich nicht im Preiskatalog.", zeilen: kunden.slice(0, 8).map((n) => ({ text: n })) };
  const je = kunden.map((n) => ({ n, l: zahlen(kat[n]) })).filter((z) => z.l.length); if (!je.length) return satz("Im Preiskatalog ist noch kein Preis eingetragen.", []);
  if (f) { const l = je.map((z) => ({ n: z.n, k: z.l.find((y) => y.f.code === f.code) })).filter((z) => z.k).sort((a, b) => b.k.p - a.k.p); return l.length ? satz(`${wort(f)}: ${l.length === 1 ? "ein Kunde hat" : `${l.length} Kunden haben`} einen Preis je Stunde.`, [...l.slice(0, 12).map((z) => `${z.n}: ${euro(z.k.p)}`), ...seit]) : satz(`Für ${wort(f)} ist bei keinem Kunden ein Preis eingetragen.`, []); }
  return je.length === 1 ? satz(`${je[0].n}: ${je[0].l.length} ${je[0].l.length === 1 ? "Preis" : "Preise"} je Stunde.`, je[0].l.map((z) => `${wort(z.f)}: ${euro(z.p)}`)) : { gemessen: true, rueckfrage: true, kopf: "Für welchen Kunden?", zeilen: je.slice(0, 8).map((z) => ({ text: z.n, ersetzen: `Welche Preise hat ${/^kunde\s/iu.test(z.n) ? z.n : `Kunde ${z.n}`}?` })) };
}
export const KUNDENPREIS_FRAGE = { "pro-f23": { titel: "Preise je Kunde und Funktion", quelle: "Projekte (Preiskatalog je Kunde)", ansicht: "projekte", ohnePerson: true, nenntSelbst: true, braucht: ["projekteListe", "projekteLv"], gern: ["stammdaten"], leser: preisAntwort } };
