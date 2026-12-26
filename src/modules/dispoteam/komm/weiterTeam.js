// ============================================================
//  VIER APPS · DIE SEITE VON TEAM (MA-1, 26.12.2026 ; clé zwilling:vier_apps_1226). PUR.
//    sachenVon(m, { data })     → [SACHE]     wovon eine Nachricht spricht : ihr Verweis, sonst eine Baustelle und eine Person, die sie mit vollem Namen nennt, am genannten Tag
//    entwurfFuer(sache, faden)  → "Zu Musterstadt Gbf, 21.12.2026: "    der Anfang einer Nachricht ; die Person schreibt weiter und sendet selbst
//    stelleZeile / stelleLesen  → der Chat und die Nachricht, von denen man wegging
//  Nichts wird geraten : trägt ein Name zwei Akten, fehlt die Person.
// ============================================================
import { anzeigeTag, berlinTag, dayDate } from "../../../lib/dates.js";
import { sacheRein, sacheWort } from "../../../lib/vierApps/sache.js";

const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? "").replace(/\s+/gu, " ").trim(), klein = (x) => txt(x).toLowerCase();
const plus = (tag, n) => new Date(Date.parse(`${tag}T12:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
const montag = (w) => { const d = dayDate(w && w.monday, 0); return d ? berlinTag(d) : ""; };
const WOCHE = ["sonntag", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag"], NAH = { gestern: -1, heute: 0, morgen: 1, übermorgen: 2 };

/** Der Tag, den ein Satz nennt, von dem Tag aus, an dem er geschrieben wurde ; "" : keiner. */
export function tagImText(text, am) {
  const s = txt(text), von = /^\d{4}-\d\d-\d\d$/u.test(am || "") ? am : "", d = /(?:^|\D)(\d{1,2})\.\s?(\d{1,2})\.(?:\s?(\d{4}|\d\d)(?!\d))?/u.exec(s);
  if (d) {
    const jahr = d[3] ? +(d[3].length === 2 ? `20${d[3]}` : d[3]) : von ? +von.slice(0, 4) : 0, baue = (j) => { const t = `${j}-${d[2].padStart(2, "0")}-${d[1].padStart(2, "0")}`, x = new Date(`${t}T12:00:00Z`); return Number.isNaN(+x) || x.toISOString().slice(0, 10) !== t ? "" : t; };
    if (!jahr) return ""; if (d[3]) return baue(jahr); return [jahr - 1, jahr, jahr + 1].map(baue).filter(Boolean).sort((a, b) => Math.abs(Date.parse(a) - Date.parse(von)) - Math.abs(Date.parse(b) - Date.parse(von)))[0] || "";   // ohne Jahr : das nächstliegende (« 02.01. » im Dezember)
  }
  if (!von) return ""; const n = /(?:^|[^\p{L}])(guten\s+|am\s+|jeden\s+|heute\s+)?(gestern|heute|morgen|übermorgen)(?!\p{L})/iu.exec(s);
  if (n) { if (klein(n[1]) === "heute" || klein(n[2]) === "heute") return von; if (!n[1]) return plus(von, NAH[klein(n[2])]); }   // « Guten Morgen », « am Morgen » : eine Tageszeit
  const w = /(?:^|[^\p{L}])(?:am\s+|nächsten\s+|kommenden\s+|diesen\s+)?(montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag)(?!\p{L})/iu.exec(s); if (!w || /(?:letzten|vorigen|jeden)\s+\p{L}+tag/iu.test(s)) return "";
  const heute = new Date(`${von}T12:00:00Z`).getUTCDay(); return plus(von, (WOCHE.indexOf(klein(w[1])) - heute + 7) % 7);
}

const nennt = (satz, name) => { let i = satz.indexOf(name); while (i >= 0) { const v = satz[i - 1] || " ", n = satz[i + name.length] || " "; if (!/[\p{L}\d]/u.test(v) && !/[\p{L}\d]/u.test(n)) return i; i = satz.indexOf(name, i + 1); } return -1; };
const orte = new WeakMap(), leute = new WeakMap(), je = (karte, liste, tun) => { if (!karte.has(liste)) karte.set(liste, tun(liste)); return karte.get(liste); };
const ortNamen = (weeks) => je(orte, weeks, (l) => { const m = new Map(); for (const w of l) for (const b of L(w && w.blocks)) for (const t of L(b && b.titles)) { const n = txt(t); if (n.length >= 5 && /\p{L}/u.test(n)) m.set(klein(n), n); } return [...m].sort((a, b) => b[0].length - a[0].length); });
const personNamen = (ma) => je(leute, ma, (l) => { const m = new Map(); for (const x of l) { const n = txt(x && x.name), t = n.replace(",", "").split(" "); if (x && x.id != null && t.length >= 2) for (const k of new Set([klein(n), klein(t.join(" ")), klein([...t.slice(1), t[0]].join(" "))])) m.set(k, m.has(k) && m.get(k)?.id !== x.id ? null : { id: x.id, name: n }); } return [...m].sort((a, b) => b[0].length - a[0].length); });

function vomVerweis(v, weeks) {
  if (v.typ === "mitarbeiter") return sacheRein({ art: "person", id: `mitarbeiter:${v.id}`, name: v.label }); if (v.typ === "fahrzeug") return sacheRein({ art: "fahrzeug", id: `fahrzeug:${v.id}`, name: v.label });
  if (v.typ !== "baustelle" && v.typ !== "schicht") return null;
  const [t, k, g] = String(v.id).split("|"), w = weeks.find((x) => x && x.tag === (v.tag || t)), kasten = Number.isInteger(v.bi) ? v.bi : +k, tag = Number.isInteger(v.tagIdx) ? v.tagIdx : +g, b = w && L(w.blocks)[kasten], mo = w && montag(w); if (!b || !mo) return null;
  return v.typ === "schicht" ? sacheRein({ art: "schicht", id: `schicht:${mo}:${kasten}-${tag}`, name: txt(L(b.titles)[tag]), tag: plus(mo, tag) }) : sacheRein({ art: "baustelle", id: "", name: txt(L(b.titles).find(Boolean)), tag: mo });
}

export function sachenVon(m, { data = null } = {}) {
  if (!m || m.zurueckgezogen) return []; const weeks = L(data && data.weeks), ma = L(data && data.stammdaten && data.stammdaten.mitarbeiter), v = m.verweis && vomVerweis(m.verweis, weeks); if (v) return [v];
  const satz = klein(m.text).slice(0, 4000); if (satz.length < 5) return []; const zeit = m.ts ? new Date(m.ts) : null, tag = tagImText(m.text, zeit && !Number.isNaN(+zeit) ? berlinTag(zeit) : "");
  const finde = (l) => { for (const [k, x] of l) { const i = nennt(satz, k); if (i >= 0) return x && [i, x]; } return null; };
  const o = weeks.length ? finde(ortNamen(weeks)) : null, p = ma.length ? finde(personNamen(ma)) : null;
  return [o && [o[0], { art: "baustelle", id: "", name: o[1], tag }], p && [p[0], { art: "person", id: `mitarbeiter:${p[1].id}`, name: p[1].name, tag }]].filter(Boolean).sort((a, b) => a[0] - b[0]).map((x) => sacheRein(x[1])).filter(Boolean);
}

/** Der Anfang der Nachricht. Was der Chat selbst schon ist (die Person, ihre Baustelle), steht nicht noch einmal da. */
export function entwurfFuer(s, faden = "") {
  if (!s) return ""; const eigen = (/^ma:/u.test(faden) && s.art === "person") || (/^bs:/u.test(faden) && (s.art === "baustelle" || s.art === "schicht"));
  return eigen ? (s.tag ? `Zum ${anzeigeTag(s.tag)}: ` : "") : `Zu ${sacheWort(s)}: `;
}

export const stelleZeile = (faden, nachricht = "") => `team|${faden}|${nachricht}`;
export function stelleLesen(z) { const t = String(z || "").split("|"); return t[0] === "team" && t[1] ? { faden: t[1], nachricht: t.slice(2).join("|") } : null; }
