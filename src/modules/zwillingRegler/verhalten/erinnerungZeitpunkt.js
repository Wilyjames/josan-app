// ============================================================
//  Z1 · F5b (13.12.2026) — BESTÄTIGUNG · PLANVERSAND : LA RELANCE AU BON MOMENT (concept ch. 6, Planung :
//  « Relance au bon moment »). Clé zwilling:modul_verhalten_1213. Logique PURE, aucune écriture.
//
//  Pour chaque personne qui n'a pas encore répondu cette semaine, le moment où une relance a le plus de chances d'être
//  lue, d'après ses propres réponses passées (state:conf2 : l'heure de chaque réponse) :
//   · son heure habituelle de réponse = la médiane des heures (Berlin) de ses réponses des 8 dernières semaines,
//     comptée seulement à partir de 3 réponses horodatées ;
//   · « jetzt » quand l'heure habituelle est dans l'heure qui vient (ou vient de passer), ou quand sa première Schicht
//     sans réponse commence dans moins de 24 h (on n'attend plus) ;
//   · sinon le prochain passage de cette heure, s'il tombe au moins 24 h avant la Schicht ; sinon « jetzt » ;
//   · relancée il y a moins de 12 h : « warten » (on ne harcèle pas), avec l'heure à laquelle relancer ;
//   · sans passé connu : aucun moment inventé — la ligne le dit, et la relance suit la Frist du board.
//  Aucun motif de refus lu (santé), aucun montant.
// ============================================================
import { namensSchluessel } from "../../../lib/format.js";
import { berlinTeile, berlinInstant } from "../../../lib/dates.js";
import { wochenEnde, schichtBeginn, RISIKO_WOCHEN } from "./bestaetigungRisiko.js";

const H = 3600000;
const RUHE_H = 12;              // une relance il y a moins de 12 h : on attend
const DRINGEND_H = 24;          // une Schicht sans réponse dans moins de 24 h : on relance maintenant
const MIN_ANTWORTEN = 3;        // l'habitude se lit à partir de trois réponses horodatées
const TAGE = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

const ms = (x) => { const d = x ? new Date(x) : null; return d && !Number.isNaN(d.getTime()) ? d.getTime() : NaN; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); const n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };

/** Les heures (Berlin, en heures décimales) des réponses passées d'une personne, avant `vorMs`. */
export function antwortStunden({ conf2, name, maId = null, vorMs }) {
  const nk = namensSchluessel(name || "");
  const id = String(maId || "").trim();
  if (!conf2 || typeof conf2 !== "object" || !nk || !Number.isFinite(vorMs)) return [];
  const wochen = [];
  for (const [k, v] of Object.entries(conf2)) {
    const i = k.indexOf("_");
    if (i <= 0 || !v || typeof v !== "object") continue;
    const rest = k.slice(i + 1);
    if (rest !== nk && !(id && rest === id) && namensSchluessel(v.name || "") !== nk) continue;
    const ende = wochenEnde(k.slice(0, i));
    if (!Number.isFinite(ende) || ende >= vorMs) continue;
    wochen.push({ ende, v });
  }
  wochen.sort((a, b) => b.ende - a.ende);
  const out = [];
  for (const { v } of wochen.slice(0, RISIKO_WOCHEN)) {
    const gesehen = new Set();
    for (const x of Object.values((v.schichten && typeof v.schichten === "object") ? v.schichten : {})) {
      const t = x && x.ts ? berlinTeile(x.ts) : null;
      if (!t || gesehen.has(x.ts)) continue;      // une réponse de semaine entière horodate plusieurs Schichten : une seule fois
      gesehen.add(x.ts);
      out.push(t.stunde + t.minute / 60);
    }
  }
  return out;
}

/** Le prochain instant (≥ jetzt − 1 h) où il est `stunde` heure à Berlin. */
function naechsteStunde(jetztMs, stunde) {
  const t = berlinTeile(new Date(jetztMs));
  if (!t) return NaN;
  const h = Math.floor(stunde), m = Math.round((stunde - h) * 60);
  for (let d = 0; d < 8; d++) {
    const x = berlinInstant(t.jahr, t.monat, t.tag + d, h, m);
    if (x && x.getTime() >= jetztMs - H) return x.getTime();
  }
  return NaN;
}

const hhmm = (stunde) => `${String(Math.floor(stunde)).padStart(2, "0")}:${String(Math.round((stunde % 1) * 60) % 60).padStart(2, "0")}`;
export function zeitText(msWert, jetztMs) {
  const t = berlinTeile(new Date(msWert)), j = berlinTeile(new Date(jetztMs));
  if (!t || !j) return "";
  const uhr = `${String(t.stunde).padStart(2, "0")}:${String(t.minute).padStart(2, "0")}`;
  if (t.jahr === j.jahr && t.monat === j.monat && t.tag === j.tag) return `heute ${uhr}`;
  const wd = new Date(Date.UTC(t.jahr, t.monat - 1, t.tag)).getUTCDay();
  return `${TAGE[wd]} ${String(t.tag).padStart(2, "0")}.${String(t.monat).padStart(2, "0")}. ${uhr}`;
}

/**
 * Le moment de relance d'une ligne du board (unbestaetigteZeilen).
 * → { wann: "jetzt" | "spaeter" | "warten" | "unbekannt", am (ms|NaN), gruende[] }
 */
export function erinnerungsZeitpunkt(z, { conf2, monday, jetzt = new Date() } = {}) {
  const jetztMs = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const mo = monday ? ms(`${monday}T00:00:00`) : NaN;
  const wartend = [...(z.offen || []), ...(z.pendeln || []), ...(z.geaendert || [])];
  const beginne = wartend.map((e) => schichtBeginn(e, monday)).filter((b) => Number.isFinite(b) && b >= jetztMs).sort((a, b) => a - b);
  const erste = beginne.length ? beginne[0] : NaN;
  const gruende = [];
  const letzte = (z.erinnerungen || []).map(ms).filter(Number.isFinite).sort((a, b) => b - a)[0];
  const stunden = antwortStunden({ conf2, name: z.name, maId: z.maId, vorMs: mo });
  const gewohnt = stunden.length >= MIN_ANTWORTEN ? Math.round(median(stunden) * 4) / 4 : NaN;   // au quart d'heure
  if (Number.isFinite(gewohnt)) gruende.push(`antwortet meist gegen ${hhmm(gewohnt)} Uhr (${stunden.length} Antworten der letzten Wochen)`);
  if (Number.isFinite(letzte) && jetztMs - letzte < RUHE_H * H) {
    const am = Number.isFinite(gewohnt) ? naechsteStunde(Math.max(jetztMs, letzte + RUHE_H * H), gewohnt) : letzte + RUHE_H * H;
    gruende.unshift(`vor ${Math.max(1, Math.round((jetztMs - letzte) / H))} h erinnert — nicht häufiger als alle ${RUHE_H} h`);
    return { wann: "warten", am, gruende };
  }
  if (Number.isFinite(erste) && erste - jetztMs < DRINGEND_H * H) {
    gruende.unshift("erste Schicht ohne Antwort beginnt in weniger als 24 h");
    return { wann: "jetzt", am: jetztMs, gruende };
  }
  if (!Number.isFinite(gewohnt)) {
    gruende.push(stunden.length ? `nur ${stunden.length} frühere Antwort${stunden.length === 1 ? "" : "en"} mit Uhrzeit — keine Gewohnheit angenommen` : "keine frühere Antwort mit Uhrzeit bekannt — kein Zeitpunkt angenommen");
    return { wann: "unbekannt", am: NaN, gruende };
  }
  const am = naechsteStunde(jetztMs, gewohnt);
  if (!Number.isFinite(am) || am - jetztMs <= H) return { wann: "jetzt", am: jetztMs, gruende };
  if (Number.isFinite(erste) && erste - am < DRINGEND_H * H) {
    gruende.push("die gewohnte Uhrzeit läge zu nah an der Schicht");
    return { wann: "jetzt", am: jetztMs, gruende };
  }
  return { wann: "spaeter", am, gruende };
}

const RANG = { jetzt: 0, warten: 2, spaeter: 1, unbekannt: 3 };

/** Le Befund du panneau : qui relancer maintenant, qui plus tard, et pourquoi. */
export function erinnerungBefund({ zeilen = [], conf2 = {}, monday, jetzt = new Date(), waehlen = null } = {}) {
  const jetztMs = jetzt instanceof Date ? jetzt.getTime() : ms(jetzt);
  const liste = (Array.isArray(zeilen) ? zeilen : [])
    .filter((z) => (z.offen || []).length + (z.pendeln || []).length + (z.geaendert || []).length > 0)
    .map((z) => ({ z, r: erinnerungsZeitpunkt(z, { conf2, monday, jetzt }) }))
    .sort((a, b) => (RANG[a.r.wann] - RANG[b.r.wann]) || ((a.r.am || 0) - (b.r.am || 0)) || a.z.name.localeCompare(b.z.name));
  const n = (w) => liste.filter((x) => x.r.wann === w).length;
  const jetztN = n("jetzt");
  const erst = liste.find((x) => x.r.wann === "jetzt");
  return {
    ueber: "Zwilling · Erinnerung zum richtigen Zeitpunkt",
    titel: jetztN ? `${jetztN} ${jetztN === 1 ? "Person jetzt erinnern" : "Personen jetzt erinnern"}` : liste.length ? "Jetzt ist für niemanden der richtige Zeitpunkt" : "Alle haben geantwortet",
    ruhig: !liste.length,
    ruhigText: "Alle eingeplanten Personen haben geantwortet — keine Erinnerung nötig",
    sub: "Nach der gewohnten Antwortzeit jeder Person (Median der letzten 8 Wochen), nie öfter als alle 12 h, sofort wenn die Schicht in weniger als 24 h beginnt.",
    zahlen: [
      { n: jetztN, text: "jetzt erinnern", ton: jetztN ? "orange" : "ok" },
      { n: n("spaeter"), text: "später, zur gewohnten Zeit", ton: "info" },
      { n: n("warten") + n("unbekannt"), text: "warten oder ohne Gewohnheit", ton: "info" },
    ],
    zeilen: liste.map(({ z, r }) => ({
      key: z.name,
      tag: r.wann === "jetzt" ? "jetzt" : Number.isFinite(r.am) ? zeitText(r.am, jetztMs) : "Frist",
      klein: r.wann === "warten" ? "warten" : r.wann === "spaeter" ? "gewohnte Zeit" : r.wann === "unbekannt" ? "ohne Gewohnheit" : "",
      wer: z.name,
      was: ((n) => (n === 1 ? "1 Schicht ohne Antwort" : `${n} Schichten ohne Antwort`))((z.offen || []).length + (z.pendeln || []).length + (z.geaendert || []).length),
      grund: r.gruende[0] || "",
      warum: r.gruende.slice(1),
      ton: r.wann === "jetzt" ? "orange" : "info",
    })),
    listeLabel: "Erinnerungen nach Zeitpunkt",
    aktion: erst ? { text: `${jetztN} jetzt erinnern →`, anker: "zwilling.jetzt-erinnern", grund: typeof waehlen === "function" ? "" : "Auf diesem Schirm nicht verfügbar.", los: () => waehlen(erst.z.name) } : null,
  };
}
