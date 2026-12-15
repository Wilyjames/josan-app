// ============================================================
//  hotfix:chiffres_einsatz_1215 — la carte « Zwilling · Gewohnheit der Woche » (zwilling.plan-auffaellig), ses chiffres
//  accordés. Mesuré sur les données réelles du 15.12 (lecture seule) :
//   ① l'unité : « Std. », jamais « h » ;
//   ② « Median » : c'est bien la valeur du MILIEU (7,5 · 15 · 19,5 · 7,5 → 11,3 ; la moyenne serait 12,4) — le mot devient
//      « üblich » / « der Wert in der Mitte der letzten N Wochen mit Stunden », jamais « Mittelwert » (ce serait faux) ;
//   ③ « +478 % » se lit avec sa base : « üblich 11,3 Std. (aus 4 Wochen) » ;
//   ④ « 29 nicht gemessen » mélangeait Baustellen et Personen : le compte est séparé (recompté du même plan, mêmes
//      règles ; si le recompte ne retombe pas sur le même total, on le dit sans séparer) ;
//   ⑤ en-tête « 13 Abweichungen » mais « Alle zeigen (15) » : sans la clé ruhig, l'en-tête dit aussi chaque nombre
//      (la phrase de hotfix:gewohnheit_ruhig_1215, la même) ;
//   ⑥ les tuiles au singulier : « 1 Baustelle auffällig », « 1 Person über Gewohnheit ».
//  Appelée APRÈS gewohnheitRuhig (sa ligne compacte et son en-tête restent cohérents). Planification et seuils inchangés.
//  Logique PURE, jamais d'exception. AUS : le Befund rendu tel quel.
// ============================================================
import { chiffresEinsatzAn, stdStatt } from "../../../lib/hotfixChiffresEinsatz1215.js";
import { gewohnheitRuhig } from "../../../lib/hotfixGewohnheitRuhig1215.js";
import { montagVon, wochenStunden, GEWOHNHEIT } from "./planZwilling.js";

const plural = (n, eins, viele) => `${n} ${n === 1 ? eins : viele}`;
const plusTage = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); if (Number.isNaN(d.getTime())) return ""; d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** Les « nicht gemessen » de planAuffaelligBefund, séparés : { baustellen, personen } (mêmes règles), ou null. */
export function ohneGewohnheitGetrennt({ weeks = null, week = null } = {}) {
  try {
    const G = GEWOHNHEIT;
    if (!Array.isArray(weeks) || !week) return null;
    const mo = montagVon(week);
    if (!mo) return null;
    const von = plusTage(mo, -7 * G.wochen);
    const gesehen = new Set();
    const refs = weeks.map((w) => ({ w, m: montagVon(w) }))
      .filter(({ m }) => m && m < mo && m >= von && !gesehen.has(m) && gesehen.add(m))
      .map(({ w }) => wochenStunden(w)).filter((r) => r.baustellen.size > 0);
    if (refs.length < G.mindestWochen) return null;
    const ziel = wochenStunden(week);
    let baustellen = 0, personen = 0;
    for (const name of ziel.baustellen.keys()) if (refs.filter((r) => (r.baustellen.get(name) || 0) > 0).length < G.mindestWochen) baustellen++;
    for (const k of ziel.personen.keys()) if (refs.filter((r) => ((r.personen.get(k) || { h: 0 }).h) > 0).length < G.mindestWochen) personen++;
    return { baustellen, personen };
  } catch { return null; }
}

/** « Median » → un mot simple et exact. */
export function ohneMedian(s) {
  if (typeof s !== "string") return s;
  return s
    .replace(/Median der letzten (\d+ Wochen?) mit Stunden: /g, "Üblich — der Wert in der Mitte der letzten $1 mit Stunden: ")
    .replace(/gegen den Median der letzten (\d+) Wochen mit Stunden \(höchstens (\d+)\)/g, "gegen ihren üblichen Wert (der Wert in der Mitte der letzten $1 Wochen mit Stunden, höchstens $2)")
    .replace(/(dem eigenen|ihrem|vom) Median/g, "$1 üblichen Wert")
    .replace(/\(Median, ±/g, "(üblicher Wert, ±");
}
const wort = (s) => stdStatt(ohneMedian(s));
const satzBasis = (z) => {
  const m = /der letzten (\d+) Wochen? mit Stunden/.exec((Array.isArray(z.warum) ? z.warum : []).join(" "));
  return m ? Number(m[1]) : null;
};

/** Le Befund de la carte (après gewohnheitRuhig si elle est allumée) → le même, ses chiffres et ses mots accordés. */
export function gewohnheitChiffres(befund, daten = {}, { ruhig = false } = {}) {
  if (!chiffresEinsatzAn() || !befund || typeof befund !== "object") return befund;
  try {
    const gezaehlt = Number(((befund.zahlen || []).find((z) => z && z.text === "nicht gemessen") || {}).n) || 0;
    const g = gezaehlt ? ohneGewohnheitGetrennt(daten) : null;
    const getrennt = g && g.baustellen + g.personen === gezaehlt ? g : null;
    const teile = getrennt ? [getrennt.baustellen ? plural(getrennt.baustellen, "Baustelle", "Baustellen") : "", getrennt.personen ? plural(getrennt.personen, "Person", "Personen") : ""].filter(Boolean).join(", ") : "";
    const EINS = { "Baustellen auffällig": "Baustelle auffällig", "Personen über Gewohnheit": "Person über Gewohnheit" };
    const zahlen = (befund.zahlen || []).map((z) => (!z ? z : z.text === "nicht gemessen" && teile ? { ...z, text: `nicht gemessen (${teile})` } : z.n === 1 && EINS[z.text] ? { ...z, text: EINS[z.text] } : z));
    const zeilen = (Array.isArray(befund.zeilen) ? befund.zeilen : []).map((z) => {
      if (!z || typeof z !== "object") return z;
      const n = satzBasis(z);
      const grund = typeof z.grund === "string" && n ? z.grund.replace(/^(üblich [\d.,:]+ h)/, `$1 (aus ${plural(n, "Woche", "Wochen")})`) : z.grund;
      return { ...z, was: wort(z.was), grund: wort(grund), warum: Array.isArray(z.warum) ? z.warum.map(wort) : z.warum };
    });
    const hinweisAlt = /(\d+) (Baustelle oder Person|Baustellen oder Personen) ohne Gewohnheit \(weniger als (\d+) Wochen\) — nicht gemessen\./;
    const hinweis = (s) => (typeof s === "string" && teile ? s.replace(hinweisAlt, (m0, n, w, k) => `${n} ohne Gewohnheit (weniger als ${k} Wochen mit Stunden) — nicht gemessen: ${teile}.`) : s);
    const titel = !ruhig && befund.zeilen && befund.zeilen.length ? (gewohnheitRuhig(befund) || {}).titel || befund.titel : befund.titel;
    const k = befund.kurz1215;
    const kurz1215 = k && typeof k === "object" ? { ...k, satz: wort(k.satz), kontext: teile && typeof k.kontext === "string" ? k.kontext.replace(/(\d+) ohne Gewohnheit \(nicht gemessen\)/, `$1 ohne Gewohnheit (${teile}) — nicht gemessen`) : wort(k.kontext) } : k;
    return { ...befund, titel: wort(titel), sub: wort(hinweis(befund.sub)), ruhigText: wort(befund.ruhigText), ruhigSub: wort(hinweis(befund.ruhigSub)), zahlen, zeilen, ...(kurz1215 ? { kurz1215 } : {}) };
  } catch { return befund; }
}
