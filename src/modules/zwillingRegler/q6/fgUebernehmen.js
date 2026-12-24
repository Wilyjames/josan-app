// ============================================================
//  Z1 · Q6 ligne 166, reste (13.12.2026) — ① Fahrgemeinschaft : la semaine du plan d'un jour et l'empreinte des groupes
//  (pur). L'empreinte (32 hex) compare la simulation à l'application sans qu'aucun nom ne parte au serveur.
// ============================================================
import { weekTagFor } from "../../../lib/dates.js";

/** Le tag de plan de la semaine d'un jour ISO (weekTagFor du lundi à minuit local, comme l'app). */
export function fgWoche(datum) {
  const [y, m, t] = String(datum || "").slice(0, 10).split("-").map(Number);
  if (!y || !m || !t) return "";
  const d = new Date(y, m - 1, t);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  try { return weekTagFor(d); } catch { return ""; }
}

const schluessel = (p) => String((p && (p.maId || p.name)) || "").trim().toLowerCase();
function fnv(text, seed) {
  let h = seed >>> 0;
  for (let i = 0; i < text.length; i += 1) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/** L'empreinte des groupes : conducteur et passagers, dans un ordre stable. */
export function fgSignatur(vorschlaege = []) {
  const teile = (Array.isArray(vorschlaege) ? vorschlaege : [])
    .map((v) => `${schluessel(v && v.fahrer)}>${((v && v.mitfahrer) || []).map(schluessel).sort().join(",")}`).sort().join("|");
  return [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b].map((s) => fnv(teile, s)).join("");
}

// ------------------------------------------------------------
//  Le flux, sans écran (l'écran : FgSzenarioUebernehmen.jsx ; les bancs l'appellent avec des portes de banc).
//  `analyse(stufe)` rejoue fgAnalyse du module sous le réglage ; `P` : les portes du Regler ; `R` : fgVorschlagRepository.
// ------------------------------------------------------------
export const FG_TEXT = Object.freeze({
  geaendert: "Der Plan dieser Woche hat sich seit dem Vergleich geändert. Bitte neu vergleichen.",
  anders: "Die Gruppen sind nicht mehr dieselben wie im Vergleich — nichts übernommen. Bitte neu vergleichen.",
  ohne: "Dieses Szenario bildet keine Gruppe — nichts zu übernehmen.",
  nicht: "Nicht gespeichert — bitte erneut versuchen.",
});

/** Le geste s'offre-t-il ? `darf_regeln` est le contrôle même que l'enregistrement fait au serveur. Droit pas lu (panne) : offert, le serveur juge ; jamais un « non » inventé. */
export async function uebernehmenDarf(P) {
  const d = P && typeof P.lesen === "function" ? await P.lesen() : null;
  return d && d.fehler ? String(d.code) !== "42501" : !d || d.darf_regeln !== false;
}

/** ① enregistrer + Rückfrage → { id, gruppen } | { text } | { refus } */
export async function fgFragen({ s, eingabe, analyse, P, titel }) {
  const stufe = s.stufen[0];
  const a = analyse(stufe);
  const gruppen = Array.isArray(a.vorschlaege) ? a.vorschlaege.length : 0;
  if (!gruppen) return { text: FG_TEXT.ohne };
  const g = await P.speichern({ titel, art: "fahrgemeinschaft", modus: "entwurf",
    eingaben: { woche: fgWoche(eingabe.datum), datum: eingabe.datum, baustelle: eingabe.baustelle, szenario: s.id, stufe, signatur: fgSignatur(a.vorschlaege), gruppen,
      zeilen: [{ key: "fahrzeuge", heute: null, simuliert: Number(s.fahrzeuge) || 0 }] } });
  if (g.fehler) return { refus: g };
  const r = await P.uebernehmen(g.id, false);
  if (r.fehler) return { refus: r };
  if (r.grund === "plan_geaendert") return { text: FG_TEXT.geaendert, id: null, verwerfen: g.id };
  return { id: g.id, gruppen };
}

/** ① décision, rejeu de l'analyse, Vorschläge par le module, confirmation → { ok } | { text } | { refus } */
export async function fgJa({ id, analyse, P, R, wer }) {
  const r = await P.uebernehmen(id, true);
  if (r.fehler) return { refus: r };
  if (!r.angenommen) return { text: FG_TEXT.geaendert };
  const v = (() => { const a = analyse(r.stufe); return Array.isArray(a.vorschlaege) ? a.vorschlaege : []; })();
  if (fgSignatur(v) !== r.signatur) { await P.angewendet(id, 0, Number(r.gruppen) || 0); return { text: FG_TEXT.anders }; }
  try { await R.speichern({ datum: r.datum, baustelle: r.baustelle, vorschlaege: v }, wer); }
  catch { await P.angewendet(id, 0, v.length); return { text: FG_TEXT.nicht }; }
  await P.angewendet(id, v.length, 0);
  return { ok: v.length };
}
