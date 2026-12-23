// ============================================================
//  BA-05 E-02 (11.11.2026) — LE MATERIAL-POSTFACH (Wortlaut 525 ②③).
//  « il doit egalement avoir un le materiel postfach » (Proprietaire, 09.10.2026).
//  La boîte du profil Material : Rückgaben à prüfen, articles sous leur
//  Mindestbestand, Engpässe du plan, Mietrückgaben fällig, et — aux seuls
//  profils d'argent (`mieteGeldSicht`, décision M1 (i)) — les Kautionen
//  ouvertes. Elle RENVOIE au Reiter qui fait le geste, ne copie rien ;
//  chaque entrée a son état et sa provenance ; une source absente se dit
//  (`n: null`), jamais un zéro. Les juges sont ceux de l'en-tête et des
//  onglets (rueckgabenInPruefung, artikelUnterMindest, mieteHinweiseVoll,
//  kautionOffenListe) : aucune seconde règle. PUR.
// ============================================================
import { mieteHinweiseVoll } from "./mieteEnde.js";
import { istArchiviert } from "./miete.js"; import { artikelStand, bewegungenJeArtikel } from "./logic.js";
import { kautionOffenListe, kautionStand } from "./mieteKaution.js"; import { berlinTag } from "../../lib/dates.js";

export const MATERIAL_POSTFACH_QUELLEN = Object.freeze([
  { id: "rueckgaben", label: "Rückgaben zu prüfen", herkunft: "Material · Ausgabe · Rückgabe", geste: "ar" },
  { id: "bestand", label: "Unter Mindestbestand", herkunft: "Material · Bestand & Radar", geste: "bestand" },
  { id: "engpass", label: "Engpässe im Plan", herkunft: "Material · Woche (bearbeiten)", geste: "woche" },
  { id: "miete", label: "Mietrückgaben", herkunft: "Material · Mietmaterial", geste: "miete" },
  { id: "kaution", label: "Kaution offen", herkunft: "Material · Mietmaterial", geste: "miete", geld: true },
]);
const Q = Object.fromEntries(MATERIAL_POSTFACH_QUELLEN.map((q) => [q.id, q]));
const tag = (x) => (/^\d{4}-\d{2}-\d{2}/.test(String(x || "")) ? String(x).slice(0, 10) : null);
const zahl = (x) => String(Math.round((Number(x) || 0) * 100) / 100).replace(".", ",");

export function materialPostfach({ mat = {}, heute = "", engpass = null, leser = null, geld = false } = {}) {
  const e = [];
  const neu = (art, q, x) => e.push({ art, geste: Q[q].geste, herkunft: Q[q].herkunft, quelle: q, ...x });
  const m = mat || {};
  if (Array.isArray(m.rueckgaben))
    for (const r of m.rueckgaben) {
      if (!r || r.status !== "pruefung") continue;
      neu("rueckgabe_pruefen", "rueckgaben", { id: `rg:${r.id}`, titel: "Rückgabe prüfen", wer: r.maName || "—",
        was: [r.name, r.menge != null ? `${zahl(r.menge)}${r.einheit ? " " + r.einheit : ""}` : ""].filter(Boolean).join(" · "),
        datum: instantTag(r.createdAt), stand: "wartet auf Prüfung" });   // M3 c3ox (29.11) : le JOUR DE BERLIN du dépôt (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
    }
  const teilVon = bewegungenJeArtikel(Array.isArray(m.bewegungen) ? m.bewegungen : []);
  if (Array.isArray(m.inventar))
    for (const a of m.inventar) {
      if (!a || !(Number(a.mindest) > 0)) continue;
      // A4 23.12 (COORD2) : le LIBRE au Lager, comme la table, la cloche et le Bestellvorschlag — ce qui est dehors ou défekt ne couvre pas le Mindestbestand.
      const st = artikelStand(a, teilVon(a.id));
      if (!(st.imLager < Number(a.mindest))) continue;
      const ein = a.einheit ? ` ${a.einheit}` : "", weg = [st.draussen > 0 ? `${zahl(st.draussen)} draußen` : "", st.defekt > 0 ? `${zahl(st.defekt)} defekt` : ""].filter(Boolean).join(", ");
      neu("unter_mindest", "bestand", { id: `mb:${a.id}`, titel: "Nachbestellen prüfen", wer: "Lager", was: a.name || "—",
        datum: null, stand: `${zahl(st.imLager)}${ein} von mindestens ${zahl(a.mindest)}${weg ? ` (${weg})` : ""}` });
    }
  if (Array.isArray(engpass))
    for (const p of engpass) {
      if (!p) continue;
      neu("engpass", "engpass", { id: `ep:${p.artikelId || p.name}:${p.baustelle || ""}:${p.dateIso || ""}`, titel: "Engpass im Plan",
        wer: p.baustelle || "—", was: p.name || "—", datum: tag(p.dateIso),
        stand: p.einheitKonflikt ? "Einheit passt nicht" : `fehlt ${zahl(p.fehlt)}${p.einheit ? " " + p.einheit : ""}` });
    }
  if (Array.isArray(m.miete)) {
    for (const x of m.miete) {
      if (!x || istArchiviert(x)) continue;
      const h = mieteHinweiseVoll(x, heute, leser);
      if (!h.length) continue;
      neu("miete_faellig", "miete", { id: `mi:${x.id}`, titel: "Mietmaterial zurückgeben", wer: (x.vermieter && x.vermieter.name) || "—",
        was: [x.bezeichnung, x.baustelle].filter(Boolean).join(" · "), datum: tag(x.rueckgabeGeplant), stand: h[0].text });
    }
    if (geld)
      for (const x of kautionOffenListe(m.miete)) {
        const k = kautionStand(x);
        neu("kaution_offen", "kaution", { id: `ka:${x.id}`, titel: "Kaution zurückfordern", wer: (x.vermieter && x.vermieter.name) || "—",
          was: [x.bezeichnung, x.baustelle].filter(Boolean).join(" · "), datum: tag(x.rueckgabeIst), stand: "Kaution offen", betrag: k ? k.betrag : null });
      }
  }
  e.sort((x, y) => (x.datum ? 0 : 1) - (y.datum ? 0 : 1) || String(x.datum || "").localeCompare(String(y.datum || "")) || x.id.localeCompare(y.id));
  const geladen = { rueckgaben: Array.isArray(m.rueckgaben), bestand: Array.isArray(m.inventar), engpass: Array.isArray(engpass),
    miete: Array.isArray(m.miete), kaution: Array.isArray(m.miete) };
  const quellen = MATERIAL_POSTFACH_QUELLEN.filter((q) => !q.geld || geld)
    .map((q) => ({ ...q, n: geladen[q.id] ? e.filter((x) => x.quelle === q.id).length : null }));
  return { eintraege: e, quellen };
}

/** M3 c3ox (29.11) — le JOUR DE BERLIN d'un instant (modèle : kraftstoff/belegStellvertretend.js `instantTag`).
 *  Un jour seul (« 2026-11-20 ») reste ce jour ; un instant sans fuseau se lit en UTC ; illisible : null. */
function instantTag(x) {
  const s = String(x || "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(s)) return null;
  const b = berlinTag(/(Z|[+-]\d{2}(:?\d{2})?)$/i.test(s) ? s : s + "Z");
  return /^\d{4}-\d{2}-\d{2}$/.test(b) ? b : null;
}
