// ============================================================
//  WILY VERSTEHT DIE ANTWORT IN DER SPRACHE DER PERSON (S2, 24.12.2026) — « oui », « no, on Friday », « hayır, cuma günü », « nie, w piątek »,
//  « nu, vineri » : quand un ordre attend, seule la réponse allemande était lue. Ici la réponse devient la phrase allemande que Wily sait lire.
//  PUR, rien n'est écrit. Les noms, les Baustellen et les textes restent mot pour mot ; ce qui n'est pas connu reste tel quel, et la correction
//  (korrektur1224.js) refuse alors elle-même. Mots écrits pliés (sans accent).
// ============================================================
import { falten, satzAufDeutsch } from "./handelnSprachen.js";
const txt = (v) => String(v == null ? "" : v).replace(/\s+/g, " ").trim();
const TAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];
const L = Object.freeze({
  fr: { ja: "oui|oui oui|d'accord|vas-y|oui vas-y|allez-y|oui allez-y|c'est bon|oui fais-le|fais-le|oui merci|oui s'il te plait|exactement", nein: "non|non merci|laisse|laisse tomber|non laisse tomber|annule|annulez|non annule|arrete|pas maintenant",
    kopf: "non|plutot|en fait|je voulais dire|je veux dire|attends|pardon", tage: ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"], heute: "aujourd'hui", ueber: "apres-demain|apres demain", morgen: "demain", am: "le|plutot le|pour", bis: "jusqu'au|jusqu'a|d'ici|avant", kw: "(?:la |en )?semaine (\\d{1,2})", spanne: "de (H) ?a (H)", uhr: "a (H)", weil: "parce que|car" },
  en: { ja: "yes|yes please|yeah|yep|sure|go ahead|yes go ahead|do it|yes do it|exactly|correct|that's right", nein: "no|nope|no thanks|no thank you|cancel|cancel it|no cancel it|forget it|no forget it|never mind|leave it|not now|don't|stop",
    kopf: "no|rather|actually|instead|i mean|i meant|sorry|wait|make it", tage: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"], heute: "today", ueber: "(?:the )?day after tomorrow", morgen: "tomorrow", am: "on|for", bis: "until|till|by", kw: "(?:in )?week (\\d{1,2})", spanne: "from (H) (?:to|until|till) (H)", uhr: "at (H)", weil: "because" },
  tr: { ja: "evet|evet lutfen|tamam|olur|evet yap|yap|aynen|dogru", nein: "hayir|hayir tesekkurler|bosver|hayir bosver|vazgec|iptal|iptal et|hayir iptal et|simdi degil|dur",
    kopf: "hayir|aslinda|yok|daha dogrusu|pardon|dur", tage: ["pazartesi", "sali", "carsamba", "persembe", "cuma", "cumartesi", "pazar"], tagNach: "(?: gunu)?", heute: "bugun", ueber: "obur gun|yarindan sonra", morgen: "yarin", am: "(?!)", bis: "(?!)", bisNach: "'?(?:y?[ea])? ?(?:kadar|dek)", kw: "(\\d{1,2})\\.? hafta(?:da)?", spanne: "saat (H)(?:'?[dt][ea]n)? ?(?:-|ile)? ?(H)(?:'?y?[ea])?(?: kadar)?", uhr: "saat (H)(?:'?[dt][ea])?", weil: "cunku" },
  pl: { ja: "tak|tak prosze|dobrze|zgoda|jasne|zrob to|tak zrob to|dokladnie|zgadza sie", nein: "nie|nie dziekuje|zostaw|zostaw to|nie zostaw to|anuluj|nie anuluj|niewazne|nie teraz|stop",
    kopf: "nie|raczej|wlasciwie|jednak|chodzi mi o|przepraszam|czekaj", tage: ["poniedzialek|poniedzialku", "wtorek|wtorku", "sroda|srode|srody", "czwartek|czwartku", "piatek|piatku", "sobota|sobote|soboty", "niedziela|niedziele|niedzieli"], heute: "dzisiaj|dzis", ueber: "pojutrze", morgen: "jutro", am: "we|w|na", bis: "do", kw: "(?:w )?(?:tydzien|tygodniu) (\\d{1,2})", spanne: "od (H) do (H)", uhr: "o (H)", weil: "bo|poniewaz" },
  ro: { ja: "da te rog|da da|da fa asta|fa asta|bine|de acord|sigur|exact|corect", nein: "nu|nu multumesc|lasa|las-o|nu lasa|anuleaza|nu anuleaza|renunta|nu acum|stop",
    kopf: "nu|mai bine|de fapt|vreau sa spun|voiam sa spun|scuze|asteapta", tage: ["luni", "marti", "miercuri", "joi", "vineri", "sambata", "duminica"], heute: "astazi|azi", ueber: "poimaine", morgen: "maine", am: "pe|pentru", bis: "pana pe|pana la|pana", kw: "(?:in )?saptamana (\\d{1,2})", spanne: "de la (H) (?:pana )?la (H)", uhr: "la (?:ora )?(H)", weil: "pentru ca|fiindca" },
});
const H = "\\d{1,2}(?: ?(?:h|:) ?[0-5]\\d| ?h| ?uhr| ?o'clock)?", Z = (s) => { const m = /(\d{1,2})(?:\s?(?:h|:)\s?([0-5]\d))?/iu.exec(s); return m[2] ? `${m[1]}:${m[2]}` : m[1]; };
const klar = (s) => falten(s).replace(/[,.!]+/g, " ").replace(/\s+/g, " ").trim();
const ganz = (l) => new RegExp(`^(?:${l})$`, "u");
/** « Da » seul est aussi un mot allemand : il ne vaut « Ja » que si l'ordre lui-même a été dit en roumain. */
const rumaenisch = (vorher) => { const d = vorher ? satzAufDeutsch(vorher) : null; return !!d && d.sprache === "ro"; };

/** La réponse en allemand, ou la phrase telle quelle. `vorher` : la phrase de l'ordre qui attend ; `offen` : un ordre attend (les corrections se lisent). */
export function antwortAufDeutsch(roh, { vorher = "", offen = false } = {}) {
  const s = txt(roh), k = klar(s); if (!k || s.length > 200) return s;
  if (k === "da" && rumaenisch(vorher)) return "Ja";
  for (const x of Object.values(L)) { if (ganz(x.ja).test(k)) return "Ja"; if (ganz(x.nein).test(k)) return "Nein"; }
  if (!offen) return s;
  for (const x of Object.values(L)) { const r = korrektur(s, x); if (r) return r; }
  return s;
}
function korrektur(s, x) {
  const kopf = new RegExp(`^(?:(?:${x.kopf})(?![\\p{L}\\d'])[\\s,.:!-]*)+`, "u").exec(falten(s)); let o = kopf ? s.slice(kopf[0].length) : s, n = 0; if (!o) return null;
  const setz = (re, wie) => { const m = new RegExp(`(^|[^\\p{L}\\d])(?:${re})(?![\\p{L}\\d])`, "u").exec(falten(o)); if (!m) return; const a = m.index + m[1].length; o = `${o.slice(0, a)}${wie(m)}${o.slice(m.index + m[0].length)}`; n += 1; };
  const doppel = o.search(/:\s/u), text = doppel > 0 ? o.slice(doppel) : ""; if (text) o = o.slice(0, doppel);   // le texte dit après « : » reste mot pour mot
  setz(x.spanne.replace(/H/g, H), (m) => `von ${Z(m[2])} bis ${Z(m[3])} Uhr`); setz(x.uhr.replace(/H/g, H), (m) => `um ${Z(m[2])} Uhr`); setz(x.kw, (m) => `KW ${m[2]}`);
  const tag = (re, wort, am) => { if (x.bisNach) setz(`(?:${re})${x.bisNach}`, () => `bis ${wort}`); setz(`(?:${x.bis}) (?:${re})`, () => `bis ${wort}`); setz(`(?:(?:${x.am}) )?(?:${re})${x.tagNach || ""}`, () => `${am}${wort}`); };
  tag(x.heute, "heute", ""); tag(x.ueber, "übermorgen", ""); tag(x.morgen, "morgen", ""); x.tage.forEach((t, i) => tag(t, TAG[i], "am ")); setz(`(?:${x.am}|${x.bis}) (\\d{1,2}\\.\\d{1,2}\\.?(?:\\d{4})?)`, (m) => `am ${m[2]}`);
  if (kopf) { setz(x.weil, () => "weil"); setz(x.am, () => "für"); }
  if (!n && !kopf) return null;
  return `${kopf ? "Nein, " : ""}${o}${text}`.replace(/\s+/g, " ").trim();
}
