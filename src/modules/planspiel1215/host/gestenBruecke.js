// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — le pont entre « Einstellen » de la ville et les gestes EXISTANTS (lot H2, gesten/).
//  Une clé de la ville + une valeur → l'entrée du geste. Probe : rien n'est écrit. Ja : le geste de l'app, avec ses droits.
//  Seuls Geschäftsführung et Administrator règlent, ET seulement avec le droit lu chez le serveur (gesten/rechte.js).
//  Une clé sans geste : la ville ne propose que l'essai (rien n'est enregistré). Lohn, Machbarkeit, Lexoffice : gris.
// ============================================================
import { geste as gesteVon, zuordnen } from "../gesten/index.js";

/** Pur : (clé de la ville, valeur) → { id, eingabe } ou null (pas de geste pour cette clé). */
export function eingabeAus(k, v, quellen = {}) {
  const key = String(k || "");
  let m;
  if (key === "soll.gesamt" || (m = /^soll\.glied\.([2-57])$/.exec(key))) {   // jamais Glied 6 (paie), ni Glied 1 (contrat)
    const n = Number(v);
    return { id: "soll", eingabe: { ziel: m ? `glied:${m[1]}` : "gesamt", geste: "ersetzen", wert: Number.isFinite(n) ? Math.round(n * 10) / 1000 : null, abgeleitet: null } };
  }
  if (key === "selbst.global") return { id: "selbst", eingabe: { stufe: v == null ? null : Number(v) } };
  if ((m = /^selbst\.bereich\.([a-z_]+)$/.exec(key))) return { id: "selbst", eingabe: { stufe: v == null || v === "" ? null : Number(v), bereich: m[1] } };
  if ((m = /^frist\.(objektiv|schritt|relance|vorwarnung|veraltet)\.(.+)$/.exec(key))) {
    const liste = quellen.regler && Array.isArray(quellen.regler.fristen) ? quellen.regler.fristen : [];
    const da = liste.find((f) => f && f.art === m[1] && f.element === m[2] && (f.portee || "firma") === "firma");
    return { id: "fristen", eingabe: { art: m[1], element: m[2], portee: "firma", wert: v == null ? null : Number(v), einheit: (da && da.einheit) || "werktage" } };
  }
  if ((m = /^profil\.([a-z]+)\.vertretung$/.exec(key))) return { id: "vertretung", eingabe: { profil: m[1], vertretung: v || null } };
  return null;
}

/** Ce dont la Probe de chaque geste a besoin, pris dans les lectures déjà faites. */
function probeQuellen(id, q) {
  if (id === "soll") return { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [] };
  if (id === "selbst") return { lesen: q.selbst || null };
  if (id === "fristen") return { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] };
  if (id === "vertretung") return { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] };
  return {};
}

const ok = (r) => !!r && !r.fehler;
// Décision REPRISE/Chefin du 15.12. : tout ce qui touche la paie reste GRIS ici (Soll Lohn, Frist vorschuss_2t, Vertretung et
// Träger de la paie), même si l'app permet à la Leitung de les régler ailleurs.
const LOHN_RE = /lohn|paie|vorschuss|soll\.glied\.6$/i;

/**
 * Le pont donné à la ville (window.PL_APP.einstellen).
 *  art(k)   → "geste" | "grau" | null
 *  darf(k)  → vrai si ce profil peut enregistrer cette clé dans l'app
 *  probe(k, v) → { ok, satz } (rien n'est écrit)
 *  ja(k, v)    → Promise<{ ok, satz }> (le geste de l'app ; ensuite l'hôte relit)
 */
export function einstellenBauen({ profil, quellen = {}, rechte = {}, nachher = null, gesten = gesteVon, zuordnenFn = zuordnen } = {}) {
  const q = quellen || {};
  const fuer = (k, v) => { if (LOHN_RE.test(String(k || ""))) return null; const z = zuordnenFn(k); if (!z || z.grau) return null; const e = eingabeAus(k, v, q); if (!e) return null; const g = gesten(e.id); return g ? { g, e } : null; };
  return {
    art(k) { if (LOHN_RE.test(String(k || ""))) return "grau"; const z = zuordnenFn(k); if (z && z.grau) return "grau"; return fuer(k, null) ? "geste" : null; },
    darf(k) { const f = fuer(k, null); return !!f && f.g.darf(profil, rechte) === true; },
    probe(k, v) {
      const f = fuer(k, v); if (!f) return { ok: false, satz: "" };
      try { const r = f.g.probe(f.e.eingabe, probeQuellen(f.e.id, q)); return { ok: !!(r && r.ok), satz: (r && (r.satz || r.nein)) || "" }; } catch { return { ok: false, satz: "Probe nicht möglich." }; }
    },
    async ja(k, v) {
      const f = fuer(k, v); if (!f) return { ok: false, satz: "Das wird in der App eingestellt." };
      let r = null;
      try { r = await f.g.ja(f.e.eingabe, { profil, rechte, lesen: q.selbst || null }); } catch { r = { fehler: true }; }
      if (!ok(r)) { let t = ""; try { t = f.g.neinText(r); } catch { t = ""; } return { ok: false, satz: t || "Nicht gespeichert — bitte erneut versuchen." }; }
      try { if (nachher) await nachher(); } catch { /* la relecture peut échouer : le geste, lui, est fait */ }
      return { ok: true, satz: "In der App gespeichert." };
    },
  };
}
