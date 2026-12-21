// ============================================================
//  BA-05 E-01 (11.11.2026) — LE KRAFTSTOFF-POSTFACH (Wortlaut 523 ③, 525 ②③).
//  « il doit avoir un sogennante krafstoßpostfach » (Proprietaire, 09.10.2026).
//  La boîte où arrivent, pour la Kraftstoff-Leitung, les choses à traiter :
//  demandes de Tankgeld, Tankbelege à valider ou manquants, Zuordnungen en
//  attente, Rückzahlungen. Elle RENVOIE aux onglets du Leitstand (le geste),
//  elle ne les copie pas ; chaque entrée porte son état et sa provenance ;
//  une source non chargée se dit (`n: null`), jamais un zéro. Trois lectures
//  (KONZEPT-POSTFACH-PRO-PROFIL §3) : à traiter, par période, couverture.
//  Mêmes règles de comptage que l'en-tête du Leitstand (aucune seconde
//  règle) : Anfrage « eingereicht », Beleg « eingereicht » / « fehlt »,
//  Zuordnung « offen » / « auto », Rückzahlungs-Fälle + Rückzahlungen offen.
//  PUR.
// ============================================================
import { anfrageZeitpunkt } from "./logic.js"; import { berlinTag } from "../../lib/dates.js";   // M3 c3ox (29.11) : le jour de Berlin du helper `tag` (l.25)

export const POSTFACH_QUELLEN = Object.freeze([
  { id: "anfragen", label: "Tankanfragen", herkunft: "Kraftstoff · Anfragen" },
  { id: "belege", label: "Tankbelege", herkunft: "Kraftstoff · Belege & Konten" },
  { id: "zuordnung", label: "Zuordnung zur Baustelle", herkunft: "Kraftstoff · Zuordnung" },
  { id: "rueck", label: "Rückzahlungen", herkunft: "Kraftstoff · Rückzahlungen" },
]);
const HERKUNFT = Object.fromEntries(POSTFACH_QUELLEN.map((q) => [q.id, q.herkunft]));

const tag = (x) => { const s = String(x || "").trim(); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s; if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return null; const b = berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z"); return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null; };   // M3 c3ox (29.11) : le JOUR DE BERLIN d'un instant, comme `instantTag` (belegStellvertretend.js l.42) : un jour seul reste tel quel, un instant sans fuseau se lit en UTC, illisible : null (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00 — tri, KW et « 📅 » faux)

/** Semaine ISO 8601 d'un jour « YYYY-MM-DD » → « KW n/année ». */
export function isoKw(iso) {
  const t = tag(iso); if (!t) return null;
  const d = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10)));
  const wd = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - wd);
  const jahr = d.getUTCFullYear();
  const kw = Math.ceil(((d - Date.UTC(jahr, 0, 1)) / 86400000 + 1) / 7);
  return `KW ${kw}/${jahr}`;
}
const kwSchluessel = (k) => { const m = /^KW (\d+)\/(\d+)$/.exec(k || ""); return m ? +m[2] * 100 + +m[1] : -1; };

export function kraftstoffPostfach({ anfragen = [], zuordnungListe = null, rueckFaelle = null, rueckzahlungen = [] } = {}) {
  const e = [];
  const neu = (art, quelle, x) => e.push({ art, geste: quelle, herkunft: HERKUNFT[quelle], ...x });
  const name = (a) => (a && (a.name || a.maName)) || "—";
  const liste = Array.isArray(anfragen) ? anfragen : [];
  for (const a of liste) {
    if (!a) continue;
    const datum = tag(anfrageZeitpunkt(a)) || tag(a.createdAt);
    if (a.status === "eingereicht")
      neu("anfrage", "anfragen", { id: `anf:${a.id}`, wer: name(a), datum, stand: "neu · zu prüfen", titel: a.besonderheit ? "Tankanfrage (Besonderheit)" : "Tankanfrage zur Schicht", betrag: a.betragFreigegeben ?? a.betragVorschlag ?? null });   // audit C2 (30.11) : state:fuelreq ne connaît pas `betrag` (0/67 en prod)
    if (a.beleg && a.beleg.status === "eingereicht")
      neu("beleg_pruefen", "belege", { id: `bel:${a.id}`, wer: name(a), datum: tag(a.beleg.createdAt) || datum, stand: "eingereicht · zu prüfen", titel: "Tankbeleg prüfen", betrag: a.beleg.belegBetrag ?? null });   // audit C2 : le champ du Beleg est `belegBetrag` (0/56 `betrag`)
    if (a.beleg && a.beleg.status === "fehlt")
      neu("beleg_fehlt", "belege", { id: `feh:${a.id}`, wer: name(a), datum, stand: "Beleg fehlt", titel: "Tankbeleg fehlt", betrag: a.betragFreigegeben ?? null });
  }
  if (Array.isArray(zuordnungListe))
    for (const t of zuordnungListe) {
      if (!t || (t.status !== "offen" && t.status !== "auto")) continue;
      neu("zuordnung", "zuordnung", { id: `zuo:${t.belegId}`, wer: t.maName || "—", datum: tag(t.datum), stand: t.status === "auto" ? "Vorschlag · freigeben" : "ohne Zuordnung", titel: "Tankbeleg einer Baustelle zuordnen", betrag: t.betrag ?? null });
    }
  if (Array.isArray(rueckFaelle)) {
    for (const f of rueckFaelle) {
      const a = f && f.anfrage; if (!a) continue;
      neu("rueckzahlung", "rueck", { id: `rf:${a.id}`, wer: name(a), datum: tag(anfrageZeitpunkt(a)) || tag(a.createdAt), stand: f.grundLabel || "Rückzahlung fällig", titel: "Rückzahlung prüfen", betrag: f.betrag ?? null });
    }
    for (const r of rueckzahlungen || []) {
      if (!r || r.status !== "offen") continue;
      neu("rueckzahlung", "rueck", { id: `rz:${r.id}`, wer: r.maName || r.name || "—", datum: tag(r.createdAt), stand: "offen", titel: "Rückzahlung offen", betrag: r.betrag ?? null });
    }
  }
  // à traiter : le plus ancien d'abord ; sans date à la fin.
  e.sort((x, y) => (x.datum ? 0 : 1) - (y.datum ? 0 : 1) || String(x.datum || "").localeCompare(String(y.datum || "")) || x.id.localeCompare(y.id));
  const geladen = { anfragen: Array.isArray(anfragen), belege: Array.isArray(anfragen), zuordnung: Array.isArray(zuordnungListe), rueck: Array.isArray(rueckFaelle) };
  const quellen = POSTFACH_QUELLEN.map((q) => ({ ...q, n: geladen[q.id] ? e.filter((x) => x.geste === q.id).length : null }));
  const p = new Map();
  for (const x of e) { const k = isoKw(x.datum) || "ohne Datum"; if (!p.has(k)) p.set(k, []); p.get(k).push(x); }
  const perioden = [...p.entries()].map(([kw, eintraege]) => ({ kw, eintraege })).sort((a, b) => kwSchluessel(b.kw) - kwSchluessel(a.kw));
  return { eintraege: e, quellen, perioden };
}
