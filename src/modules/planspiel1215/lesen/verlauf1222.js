// ============================================================
//  PLANSPIEL · VERLAUF 1222 (clé planspiel:tempo_1222 ; audit du Chef §3 bis « Verlauf », §9) — les FAITS d'une semaine, à l'heure
//  où l'app les a reçus. PUR : ni réseau, ni horloge, ni DOM.
//   · la source : le journal de l'app (event_log, la lecture de l'écran Verlauf), rangé par host/betrieb1221.js (d'où → vers où,
//     le geste en clair ; paie jamais, une absence sans type ni motif) et le Verlauf du Netz-Motor (« Autopilot ») ;
//   · l'ordre est celui de la RÉCEPTION : la relecture ne montre donc, à chaque instant, que ce que l'app savait alors ;
//   · une correction se montre à SON heure, avec l'heure du fait corrigé, l'ancienne et la nouvelle valeur ; une valeur qui n'est ni un
//     état connu, ni une date, ni une heure n'est pas recopiée (elle peut porter un nom) : la ligne le dit.
// ============================================================
import { betriebAus } from "../host/betrieb1221.js";
import { berlinInstant, berlinTag, berlinTagPlus, berlinTeile } from "../../../lib/dates.js";

const TAG = /^\d{4}-\d{2}-\d{2}$/, H = 3600000;
const txt = (v) => (v == null ? "" : String(v)).trim();
const zwei = (n) => String(n).padStart(2, "0");
/** L'instant de minuit (Berlin) d'un jour ; changement d'heure compris. */
export const mitternacht = (iso) => { if (!TAG.test(iso)) return null; const [j, m, t] = iso.split("-").map(Number), x = berlinInstant(j, m, t), n = x instanceof Date ? x.getTime() : Number(x); return Number.isFinite(n) ? n : null; };
/** « 21.12., 05:40 » — l'heure MONTRÉE (contrat des modes). */
export function uhrText(t) { const b = berlinTeile(new Date(t)); if (!b) return ""; return `${zwei(b.tag)}.${zwei(b.monat)}., ${zwei(b.stunde)}:${zwei(b.minute)}`; }
export const uhrzeit = (t) => uhrText(t).slice(-5);

const STATUS = Object.freeze({ offen: "offen", geschlossen: "geschlossen", geplant: "geplant", bestaetigt: "bestätigt", abgelehnt: "abgelehnt", freigegeben: "freigegeben", erledigt: "erledigt", entwurf: "Entwurf", gesendet: "gesendet", eingereicht: "eingereicht", angenommen: "angenommen", zurueckgezogen: "zurückgezogen", storniert: "storniert", genehmigt: "genehmigt", aktiv: "aktiv", inaktiv: "inaktiv", unterschrieben: "unterschrieben", verschickt: "verschickt" });
/** Une valeur qu'on peut écrire dans la ville : un état connu, une date, une heure. Sinon null (jamais recopiée). */
export function wertSicher(v) {
  const s = txt(v); if (!s) return null;
  const k = s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
  if (Object.prototype.hasOwnProperty.call(STATUS, k)) return STATUS[k];
  if (TAG.test(s)) return s.split("-").reverse().join(".");
  if (/^\d{2}\.\d{2}\.\d{4}$/.test(s) || /^([01]\d|2[0-3]):[0-5]\d$/.test(s)) return s;
  return null;
}

/**
 * Les faits d'une semaine, dans l'ordre où l'app les a reçus.
 * eintraege : le journal lu (null = pas lu) ; netz : le Verlauf du Netz-Motor (null = pas lu) ; montag ; jetzt (ms) : rien après.
 * → { montag, von, bis, gelesen, abgeschnitten, tage: [{ iso, n }], fakten: [{ t, iso, von, nach, bereich, wort, korrektur }] }
 */
export function verlaufDerWoche({ eintraege = null, abgeschnitten = false, netz = null, montag = "", jetzt = 0 } = {}) {
  const von = mitternacht(montag), ende = von == null ? null : mitternacht(berlinTagPlus(montag, 7));
  if (von == null || ende == null || !Number.isFinite(jetzt)) return null;
  const bis = Math.min(ende - 1, jetzt), gelesen = Array.isArray(eintraege), F = [];
  const tage = Array.from({ length: 7 }, (_, i) => ({ iso: berlinTagPlus(montag, i), n: 0 }));
  const dazu = (e, korrektur = null) => { if (e.t < von || e.t > bis) return; const iso = berlinTag(new Date(e.t)), d = tage.find((x) => x.iso === iso); if (d) d.n += 1; F.push({ t: e.t, iso, von: e.von, nach: e.nach, bereich: e.bereich, wort: e.wort, korrektur, ...(korrektur ? { korrekturText: korrekturText(korrektur) } : {}) }); };
  if (bis >= von) {
    const spanne = { jetzt: bis, tage: (bis - von) / 86400000 + 1 };
    if (gelesen) {
      const jeId = new Map(eintraege.filter((e) => e && e.id).map((e) => [String(e.id), e])), gesehen = new Set();
      for (const e of eintraege) {
        if (!e || typeof e !== "object") continue; const id = txt(e.id); if (id) { if (gesehen.has(id)) continue; gesehen.add(id); }
        const b = betriebAus({ verlauf: [e], netz: { vorschlaege: [] }, ...spanne }), x = b && b.ereignisse[0]; if (!x) continue;
        const ziel = e.ref && typeof e.ref === "object" ? txt(e.ref.korrigiert) : "", geschuetzt = x.zeile === "abwesend";
        let k = null;
        if (ziel) {
          const alt = jeId.get(ziel), ta = alt ? Date.parse(alt.ts) : NaN;
          const a = geschuetzt ? null : wertSicher(e.vorher), n = geschuetzt ? null : wertSicher(e.nachher);
          k = { zu: Number.isFinite(ta) ? ta : null, alt: a, neu: n, werte: a != null && n != null };
        }
        dazu(x, k);
      }
    }
    const a = betriebAus({ verlauf: [], netz, ...spanne }); if (a) for (const x of a.ereignisse) dazu(x);
  }
  F.sort((x, y) => x.t - y.t);
  // le Netz-Motor n'est lu que sur 28 jours : au-delà, « nicht gelesen », jamais « rien »
  const netzGelesen = !!netz && typeof netz === "object" && !netz.fehler && (Array.isArray(netz.vorschlaege) || Array.isArray(netz.vorgaenge) || Array.isArray(netz.aktionen)) && von >= jetzt - 28 * 86400000;
  return { montag, von, bis, gelesen, netzGelesen, abgeschnitten: gelesen && !!abgeschnitten, tage, fakten: F };
}

/** La partie rejouée : un jour, ou toute la semaine (tag null). Début et fin à l'heure pleine autour des faits. → { von, bis, fakten } ; null : aucun fait. */
export function abschnitt(V, tag = null) {
  if (!V) return null; const L = tag ? V.fakten.filter((f) => f.iso === tag) : V.fakten; if (!L.length) return null;
  const von = Math.floor(L[0].t / H) * H; return { von, bis: Math.max(von + H, Math.ceil((L[L.length - 1].t + 1) / H) * H), fakten: L };
}

/** Combien de faits sont arrivés à l'instant t (bornes comprises). */
export function bisWann(fakten, t) { let a = 0, b = fakten.length; while (a < b) { const m = (a + b) >> 1; if (fakten[m].t <= t) a = m + 1; else b = m; } return a; }

export const TEMPI = Object.freeze([{ min: 5, wort: "5 Min." }, { min: 15, wort: "15 Min." }, { min: 60, wort: "1 Std." }]);

/** La phrase d'une correction : « Korrektur zu 21.12., 09:10: offen → bestätigt ». */
export function korrekturText(k) {
  if (!k) return "";
  return `Korrektur${k.zu != null ? ` zu ${uhrText(k.zu)}` : " eines früheren Eintrags"}: ${k.werte ? `vorher ${k.alt}, jetzt ${k.neu}` : "alter und neuer Wert stehen im Verlauf der App"}`;
}
