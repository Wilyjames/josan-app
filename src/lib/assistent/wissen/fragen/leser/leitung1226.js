// WILY · WAS DIE LEITUNG NOCH DAZU GEFRAGT HAT (A1, 26.12.2026, nach sechzig neuen Fragen ohne Blick in den Code) — Zusätze zu Lesern, die es schon gibt, wie genauer1225.js.
// Es fehlten : der Gewinn je Kunde (gesagt wurde der Umsatz), das Geld der Nachträge, zwei Projekte nebeneinander, die Schichten eines Projekts, die Leute ohne das Büro, die früheren Vorschüsse, der Grund einer Absage, der Ort beim Einspringen.
// Ohne dieses Wort antwortet der Leser wie bisher. Was die App nicht weiß, sagt sie. PUR.
import { satz, zahlWort, datum, txt, liste, lebt, euro, zahl, aktive, schichtenIn, plusTage, istPerson, tagVon } from "../werkzeug.js";
import { istBuero } from "../../../../einsatzbereich.js"; import { vorschussBetragSichtbar } from "../../../../../modules/antraege/logic.js"; import { gehoertZuProjekt } from "../../../../../modules/projekte/logic.js"; import { NACHTRAG_STATUS_WORT } from "../../../../../modules/projekte/nachtrag.js";
import { karten, verborgen } from "./wirtschaft.js"; import { lebend, projektName, sollIst, sollSatz } from "./projekte.js"; import { projektDer } from "./dinge1224.js"; import { flachWorte } from "../../../themaWahl1224.js"; import { gleicherName } from "../../../../format.js";

const RENTAB = { view: "rentab" }, PRO = { view: "projekte" }, STAMM = { view: "stamm" }, rund = (n) => Math.round(n * 100) / 100, sagt = (x, re) => re.test(`${txt(x.f.roh)} ${txt(x.f.text)}`), mitGrenze = (a, g) => (a ? { ...a, grenze: [txt(a.grenze), g].filter(Boolean).join(" ") } : a);

/** « Welcher Kunde bringt am meisten Gewinn » : je Kunde nur die Baustellen, deren Ergebnis die Statistik kennt. Fehlt eine, steht es dabei ; ein halber Gewinn wird nie als ganzer gezeigt. */
function gewinnJeKunde(x) {
  if (!sagt(x, /gewinn|marge|deckungsbeitrag/iu) || sagt(x, /(?:meisten|wenigsten)\s+umsatz/iu)) return null; const zu = verborgen(x, "Gewinn je Kunde"); if (zu) return zu;
  const je = new Map(); for (const k of karten(x).alle) { const n = txt(k.kunde) || "Ohne Kunde", e = je.get(n) || { da: 0, fehlt: [], umsatz: 0 }; if (k.ergebnis == null || k.erloesFehlt) e.fehlt.push(txt(k.titel)); else e.da += k.ergebnis; e.umsatz += (k.erloes && +k.erloes.betrag) || 0; je.set(n, e); }
  const alle = [...je].filter(([n]) => n !== "Ohne Kunde"), wenig = x.f.wenig || sagt(x, /wenigsten/iu), klar = alle.filter(([, e]) => !e.fehlt.length).sort((a, b) => (wenig ? a[1].da - b[1].da : b[1].da - a[1].da)), offen = alle.filter(([, e]) => e.fehlt.length), geld = (n) => (n < 0 ? `${euro(rund(-n))} Minus` : `${euro(rund(n))} Gewinn`), jahre = liste(x.q.wirtschaftBild.jahre).join(", ");
  if (!alle.length) return satz("Noch kein Kunde hat Umsatz oder Kosten.", [], { ziel: RENTAB });
  const zeilen = [...klar.map(([n, e]) => ({ text: `${n}: ${geld(e.da)}`, ziel: RENTAB })), ...offen.map(([n, e]) => ({ text: `${n}: noch nicht sicher, es fehlen Angaben zu ${e.fehlt.slice(0, 3).join(", ")}${e.fehlt.length > 3 ? ` und ${e.fehlt.length - 3} weiteren` : ""}. Umsatz bisher: ${euro(rund(e.umsatz))}`, ziel: RENTAB }))];
  return satz(klar.length ? `${wenig ? "Am wenigsten" : "Am meisten"} bleibt bei ${klar[0][0]}: ${geld(klar[0][1].da)}${offen.length ? `. Bei ${zahlWort(offen.length, "Kunden", "Kunden")} fehlen Angaben` : ""}.` : "Was je Kunde übrig bleibt, lässt sich noch nicht sagen. Es fehlen Kosten oder Rechnungen.", zeilen, { ziel: RENTAB, max: 20, grenze: `Gewinn heißt: Erlös ohne die bekannten Kosten.${jahre ? ` Gerechnet über ${jahre}.` : ""}${klar.length ? "" : " Oft fehlt die Summe der Arbeitskosten."}` });
}
/** Zwei Projekte nebeneinander, oder eines mit seinen Schichten. */
function projekteDazu(x, lies) {
  const alle = lebend((x.q.projekteListe || {}).projekte), t = ` ${flachWorte(x.f.text)} `, schichten = (p) => { const E = schichtenIn(x, { von: "2000-01-01", bis: "2999-12-31" }).filter((e) => (!e.wirk || e.wirk.zaehlt) && gehoertZuProjekt(p, e)); return { war: E.filter((e) => e.iso <= x.heute).length, dann: E.filter((e) => e.iso > x.heute).length }; };
  if (/ vergleich /.test(t)) {
    const P = alle.filter((p) => { const n = flachWorte(projektName(p)); return n.length > 3 && t.includes(` ${n} `); }); if (P.length !== 2) return lies(x);
    const B = x.q.wirtschaftBild, zu = !B || B.verborgen, geld = (p) => { if (zu) return null; const l = karten(x).alle.filter((k) => liste(p.baustellen).some((b) => txt(b).toLowerCase() === txt(k.titel).toLowerCase())); if (!l.length) return "Kosten und Erlös: noch nichts eingetragen"; const erl = rund(l.reduce((s, k) => s + ((k.erloes && +k.erloes.betrag) || 0), 0)), ohne = l.some((k) => k.kosten && k.kosten.betrag == null), kost = rund(l.reduce((s, k) => s + (k.kosten ? +(k.kosten.betrag == null ? k.kosten.bekannt : k.kosten.betrag) || 0 : 0), 0)), klar = l.every((k) => k.ergebnis != null && !k.erloesFehlt), erg = rund(l.reduce((s, k) => s + (+k.ergebnis || 0), 0)); return `Erlös ${euro(erl)}, Kosten ${euro(kost)}${ohne ? " ohne die Arbeitskosten" : ""}, ${klar ? (erg < 0 ? `${euro(-erg)} Minus` : `${euro(erg)} Gewinn`) : "das Ergebnis ist noch nicht sicher"}`; };
    const D = P.map((p) => ({ p, h: sollIst(x, p), s: schichten(p), g: geld(p) })), h1 = (n) => zahl(n, Number.isInteger(n) ? 0 : 1);
    return satz(`${D.map((d) => `${projektName(d.p)}: ${h1(d.h.ist || 0)} Stunden`).join(", ")}.`, D.flatMap((d) => [{ text: `${projektName(d.p)}: ${zahlWort(d.s.war, "Schicht", "Schichten")} geleistet, ${d.s.dann} noch geplant`, ziel: PRO }, { text: sollSatz(d.p, d.h), ziel: PRO }, ...(d.g ? [{ text: `${projektName(d.p)}: ${d.g}`, ziel: RENTAB }] : [])]), { ziel: PRO, max: 12, grenze: `Die Stunden sind die im Wochenplan bis heute.${zu ? " Kosten und Ergebnis siehst du in diesem Profil nicht." : ""}` });
  }
  const a = lies(x); if (!/ schichten /.test(t) || !a || a.gemessen === false || !x.q.projekteListe || x.f.zeit.genannt) return a; const p = projektDer(x); if (!p) return a; const s = schichten(p);
  return { ...a, kopf: `${projektName(p)}: ${zahlWort(s.war, "Schicht ist", "Schichten sind")} geleistet, ${s.dann} noch geplant.`, kern: undefined, zeilen: [{ text: txt(a.kopf), ziel: PRO }, ...liste(a.zeilen)], grenze: "Aus dem Wochenplan, so weit er hier geladen ist. Der Auftrag nennt Stunden, keine Zahl der Schichten." };
}
/** « … und um wie viel Geld geht es da » : die Beträge der offenen Nachträge, und wie viele keinen haben. */
function nachtragGeld(x, a) {
  if (!sagt(x, /betrag|geld|summe|euro|€|wert|höhe/iu) || !a || a.gemessen === false) return a; const je = new Map(liste(x.q.projekteListe.projekte).map((p) => [p.id, p])), p = projektDer(x), N = liste(x.q.projekteListe.nachtraege).filter((n) => ["erfasst", "pruefung", "eingereicht"].includes(n.status) && (!p || n.projektId === p.id)); if (!N.length) return { ...a, kopf: "Kein Nachtrag wartet auf ein Ja.", kern: undefined };
  const mit = N.filter((n) => +n.betrag > 0), summe = rund(mit.reduce((s, n) => s + +n.betrag, 0)), ohne = N.length - mit.length;
  return { ...a, kopf: `${zahlWort(N.length, "Nachtrag ist", "Nachträge sind")} noch nicht vom Kunden genehmigt${mit.length ? `, zusammen ${euro(summe)}` : ""}${ohne ? `. ${mit.length ? `Bei ${ohne} steht` : N.length > 1 ? "Bei keinem steht" : "Es steht"} ${mit.length || N.length > 1 ? "" : "noch "}${mit.length ? "kein Betrag" : N.length > 1 ? "ein Betrag" : "kein Betrag dabei"}` : ""}.`, kern: undefined, zeilen: N.map((n) => ({ text: `${txt(n.betreff) || txt(n.nr) || "Nachtrag"}${je.get(n.projektId) ? ` (${projektName(je.get(n.projektId))})` : ""}: ${NACHTRAG_STATUS_WORT[n.status] || n.status}, ${+n.betrag > 0 ? euro(+n.betrag) : "ohne Betrag"}`, ziel: PRO })) };
}
/** « … gewerblich, ohne Büro » : die Zahl, die gefragt ist, steht vorn. */
function ohneBuero(x) { if (!sagt(x, /für\s+baustellen|gewerblich|ohne\s+(?:das\s+)?büro/iu)) return null; const l = aktive(x); if (!l.length) return null; const b = l.filter((m) => istBuero(m)).length; return satz(`${zahlWort(l.length - b, "Mitarbeiter ist", "Mitarbeiter sind")} für Baustellen aktiv.`, [{ text: b ? `Im Büro: ${b}, nicht mitgezählt` : "Im Büro: niemand eingetragen", ziel: STAMM }], { ziel: STAMM, grenze: "Aus den Stammdaten, nur aktive Mitarbeiter." }); }
const VSTAND = { beantragt: "wartet auf Entscheidung", kollege: "wartet auf Entscheidung", pruefung: "wartet auf Entscheidung", rueckfrage: "Rückfrage offen", genehmigt: "genehmigt", abgelehnt: "abgelehnt", storniert: "zurückgezogen", zurueckgezogen: "zurückgezogen" };
/** « Hat er schon wieder einen Vorschuss beantragt » : auch die früheren, mit Tag und Stand. */
function vorschussVerlauf(x, a) {
  if (!x.f.person || !sagt(x, /auch\s+frühere/iu) || !a || a.gemessen === false) return a; const darf = vorschussBetragSichtbar(x.drole), tag = (v) => txt(tagVon(v.createdAt || v.erstellt)), V = liste(x.q.sonstige).filter((v) => v && v.typ === "vorschuss" && lebt(v) && istPerson(x, v.name, v.mitarbeiterId)).sort((p, r) => tag(r).localeCompare(tag(p)));
  if (!V.length) return { ...a, kopf: `${x.f.person}: In der App steht kein Antrag auf Vorschuss.`, kern: undefined, zeilen: [] };
  return { ...a, kopf: `${x.f.person}: ${zahlWort(V.length, "Antrag", "Anträge")} auf Vorschuss. Der letzte ist vom ${datum(tag(V[0])) || "unbekannten Tag"}, ${VSTAND[V[0].status] || txt(V[0].status)}.`, kern: undefined, zeilen: V.slice(0, 8).map((v) => ({ text: `${datum(tag(v)) || "ohne Tag"}${darf && +v.betrag ? `, ${euro(+v.betrag)}` : ""}: ${VSTAND[v.status] || txt(v.status)}`, ziel: { view: "lohn" } })) };
}
/** Der Ort beim Einspringen, und nachts auch der Tag danach. */
function springtDort(x, a) {
  if (!a || a.gemessen === false || !x.f.baustelle && !sagt(x, /nacht/iu)) return a; let b = a; const ort = x.f.baustelle, d = x.f.zeit.tag || x.heute;
  if (sagt(x, /nacht/iu) && /frei\.\s*$/u.test(txt(a.kopf))) { const morgen = new Set(schichtenIn(x, { von: plusTage(d, 1), bis: plusTage(d, 1) }).map((e) => txt(e.name))), weg = aktive(x).filter((m) => [...morgen].some((n) => gleicherName(n, m.name))).map((m) => txt(m.name)); if (weg.length) b = mitGrenze(b, `Wer am Tag danach Schicht hat, kann nachts nicht einspringen: ${weg.slice(0, 6).join(", ")}${weg.length > 6 ? ` und ${weg.length - 6} weitere` : ""}.`); }
  return ort && !txt(b.kopf).includes(ort) && !liste(b.zeilen).some((z) => txt(z.text).includes(ort)) ? { ...b, kopf: txt(b.kopf).replace(/Kein Posten ist ohne Person\./u, `In ${ort} ist im Plan kein Posten ohne Person.`), kern: undefined } : b;
}
/** « … und seit wann jeweils » : je Baustelle der erste Tag, der im Plan steht. */
function seitWannJe(x, a) {
  if (!a || a.gemessen === false) return a; const heute = schichtenIn(x, { von: x.heute, bis: x.heute }), je = new Map(); for (const e of schichtenIn(x, { von: "2000-01-01", bis: x.heute })) { const o = txt(e.baustelle); if (o && (!je.has(o) || e.iso < je.get(o))) je.set(o, e.iso); }
  const O = [...new Set(heute.map((e) => txt(e.baustelle)).filter(Boolean))]; return O.length ? { ...a, zeilen: [...O.map((o) => ({ text: `${o}: im Plan seit ${datum(je.get(o))}`, ziel: { view: "plan" } })), ...liste(a.zeilen)], grenze: [txt(a.grenze), "Der Beginn ist der erste Tag im geladenen Plan."].filter(Boolean).join(" ") } : a;
}
/** « Wer wohnt in der Wohnung Modell, und bis wann » : zu jedem Namen das Ende der Belegung. */
function wohntBis(x, a) {
  const U = x.q.unterkunft; if (!a || a.gemessen === false || !U || !Array.isArray(U.zuordnungen) || !x.f.haus) return a; const h = liste(U.liste).find((u) => gleicherName(u.name, x.f.haus)); if (!h) return a;
  const l = U.zuordnungen.filter((z) => z && !z.deletedAt && z.unterkunftId === h.id && txt(z.von).slice(0, 10) <= x.heute && (!txt(z.bis) || txt(z.bis).slice(0, 10) >= x.heute)), name = (z) => txt((aktive(x).find((m) => m.id === (z.mitarbeiterId || z.maId)) || {}).name) || txt(z.name || z.mitarbeiterName); if (!l.length || l.some((z) => !name(z))) return a;
  return { ...a, zeilen: l.map((z) => ({ text: `${name(z)}: ${txt(z.bis) ? `bis ${datum(txt(z.bis).slice(0, 10))}` : "ohne Enddatum"}`, ziel: { view: "unterkunft" } })) };
}
const ZUSATZ = {
  "wi-f13": (x, lies) => gewinnJeKunde(x) || lies(x),
  "pro-f3": projekteDazu,
  "pro-f4": (x, lies) => nachtragGeld(x, lies(x)),
  "pers-f9": (x, lies) => ohneBuero(x) || lies(x),
  "lohn-f15": (x, lies) => vorschussVerlauf(x, lies(x)),
  "plan-f32": (x, lies) => springtDort(x, lies(x)),
  "pers-f15": (x, lies) => (sagt(x, /mit\s+probezeit/iu) ? mitGrenze(lies(x), "Die Probezeit führt die App nicht.") : lies(x)),
  "plan-f27": (x, lies) => (sagt(x, /bezahlt/iu) ? mitGrenze(lies(x), "Ob der Kunde einen Ausfall trotzdem bezahlt, steht nicht in der App.") : lies(x)),
  "plan-f44": (x, lies) => (sagt(x, /seit\s+wann/iu) ? seitWannJe(x, lies(x)) : lies(x)),
  "unt-f3": (x, lies) => (sagt(x, /bis\s+wann/iu) ? wohntBis(x, lies(x)) : lies(x)),
  "plan-f4": (x, lies) => (sagt(x, /wie\s+oft/iu) ? mitGrenze(lies(x), "Gezählt sind Absagen in der App. Wie kurzfristig sie kamen, misst die App nicht.") : sagt(x, /mit\s+grund/iu) ? mitGrenze(lies(x), "Einen Grund für die Absage speichert die App nicht. Frag die Person.") : lies(x)),
  "kom-f1": (x, lies) => (sagt(x, /neuen\s+nachrichten\s+gibt\s+es\s+seit/iu) ? mitGrenze(lies(x), "Ob eine davon die Antwort auf deine Nachricht ist, siehst du im Chat.") : lies(x)),
};
const GERN = { "pro-f3": ["wirtschaftBild"] };
export const mitLeitung = (alle) => Object.fromEntries(Object.entries(ZUSATZ).filter(([id]) => alle[id]).map(([id, z]) => { const L = alle[id]; return [id, { ...L, ...(GERN[id] ? { gern: [...new Set([...(L.gern || []), ...GERN[id].filter((n) => !(L.braucht || []).includes(n))])] } : {}), leser(x) { return z(x, (y) => L.leser.call(L, y)); } }]; }));
