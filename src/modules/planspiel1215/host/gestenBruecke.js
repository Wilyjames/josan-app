// ============================================================
//  PLANSPIEL 1215 · H1 HÔTE — le pont entre « Einstellen » de la ville et les gestes EXISTANTS (lot H2, gesten/).
//  Une clé de la ville + une valeur → l'entrée du geste. Probe : rien n'est écrit. Ja : le geste de l'app, avec ses droits.
//  Seuls Geschäftsführung et Administrator règlent, ET seulement avec le droit lu chez le serveur (gesten/rechte.js).
//  Une clé sans geste : la ville ne propose que l'essai (rien n'est enregistré). Lohn, Machbarkeit, Lexoffice : gris.
// ============================================================
import { geste as gesteVon, zuordnen } from "../gesten/index.js";
import { lesungAus, zeileVon } from "../gesten/autonomie.js";
import { STUFEN } from "../../zwillingRegler/etape7/stand.js";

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
  if ((m = /^autonomie\.([A-Za-z0-9_:.-]{1,120})$/.exec(key))) return { id: "autonomie", eingabe: { id: m[1], stufe: v == null || v === "" ? null : Number(v) } };
  return null;
}

/** Ce dont la Probe de chaque geste a besoin, pris dans les lectures déjà faites. */
function probeQuellen(id, q) {
  if (id === "soll") return { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [] };
  if (id === "selbst") return { lesen: q.selbst || null };
  if (id === "fristen") return { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] };
  if (id === "vertretung") return { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] };
  if (id === "autonomie") return { lesen: q.autonomie || null };
  return {};
}
/** La lecture que le « Ja » du geste reçoit (Selbstständigkeit : zwilling_selbststaendigkeit_lesen ; ligne : zwilling_autonomie_lesen). */
const jaLesen = (id, q) => (id === "autonomie" ? q.autonomie || null : q.selbst || null);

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
      try { r = await f.g.ja(f.e.eingabe, { profil, rechte, lesen: jaLesen(f.e.id, q) }); } catch { r = { fehler: true }; }
      if (!ok(r)) { let t = ""; try { t = f.g.neinText(r); } catch { t = ""; } return { ok: false, satz: t || "Nicht gespeichert — bitte erneut versuchen." }; }
      try { if (nachher) await nachher(); } catch { /* la relecture peut échouer : le geste, lui, est fait */ }
      return { ok: true, satz: "In der App gespeichert." };
    },
  };
}

// ---------- REPRISE 16.12. (Chefin) : « Wie selbstständig bei diesem Signal » sur la fiche d'un signal ou d'une ligne ----------
export const AUTONOMIE_NAME = Object.freeze({ signal: "Wie selbstständig bei diesem Signal", zeile: "Wie selbstständig bei dieser Zeile" });
// une ligne de paie : clé qui porte « lohn » → grise partout (LOHN_RE ici et dans einstellen/steuerung.js), jamais réglée
const lohnZeile = (z) => !!z && (z.m === "lohn" || z.d === "lohn" || (Array.isArray(z.v) && z.v[0] === "lohn"));

/**
 * Pur : la ligne « Einstellen » (forme longue de einstellungen-*.json) du niveau d'autonomie d'une ligne du catalogue.
 * heute = la Stufe lue (zwilling_autonomie_lesen) ; au-dessus de la Grenze lue et Stufe 5 : Schloss. Pas lue : « nicht gelesen ».
 * Lue mais sans cette ligne : null (rien à régler). Lohn : clé « autonomie.lohn.<id> » → grise.
 */
export function autonomieEinstellung(katalogId, autonomie = null, { art = "signal", lohn = false } = {}) {
  const id = String(katalogId || "");
  if (!/^[A-Za-z0-9_:.-]{1,120}$/.test(id)) return null;
  const l = lesungAus(autonomie);
  const z = l ? zeileVon(l, id) : null;
  if (l && !z) return null;
  const grenze = z && typeof z.grenze === "number" ? z.grenze : null;
  const paie = lohn || lohnZeile(z) || /lohn/i.test(id);
  const start = z ? Math.min(z.art === "aktion" ? 2 : 1, grenze ?? 4) : null;   // le départ du serveur (zwilling_autonomie_stufe)
  return {
    key: paie ? `autonomie.lohn.${id}` : `autonomie.${id}`,
    name: AUTONOMIE_NAME[art] || AUTONOMIE_NAME.signal,
    art: "stufe",
    einheit: null,
    start,
    heute: z && typeof z.stufe === "number" ? z.stufe : null,
    optionen: STUFEN.map((s) => ({ w: s.n, n: s.name, zu: s.n === 5 || (grenze != null && s.n > grenze) })),
    regeln: [grenze != null ? `Höchstens Stufe ${grenze} für diese Zeile.` : "Die Grenze dieser Zeile: nicht gelesen.", "Über Stufe 2 erst mit gemessenem Verlauf. Stufe 5 gibt es noch nicht."],
    fenster: "",
  };
}

/** La Stufe lue d'une clé « autonomie.<id> » (null : pas lue). */
export function autonomieWert(key, autonomie) {
  const m = /^autonomie\.(?!lohn\.)([A-Za-z0-9_:.-]{1,120})$/.exec(String(key || ""));
  if (!m) return undefined;
  const z = zeileVon(autonomie, m[1]);
  return z && typeof z.stufe === "number" ? z.stufe : null;
}

/**
 * Les lignes que l'app ajoute à l'onglet « Einstellen » d'un élément de la ville :
 *  · « sig.<regel> » : la ligne du catalogue lue par le lecteur des signaux (O2, `katalogZeile`) ;
 *  · « kat.<katalogId> » : la fiche d'une ligne du catalogue.
 * Tout le reste : [] (la ville d'hier).
 */
export function einstellenZusatz(elementId, { lesen = null, autonomie = null, lohn = false } = {}) {
  const e = String(elementId || "");
  let m;
  if ((m = /^sig\.(.+)$/.exec(e))) {
    const s = lesen && lesen.signale && Array.isArray(lesen.signale.eintraege) ? lesen.signale.eintraege.find((x) => x && x.art === "signal" && x.id === m[1]) : null;
    if (!s || !s.katalogZeile) return [];
    const z = autonomieEinstellung(s.katalogZeile, autonomie, { art: "signal", lohn: lohn || /lohn|monat_nicht_abschliessbar/.test(m[1]) });
    return z ? [z] : [];
  }
  if ((m = /^kat\.([A-Za-z0-9_:.-]{1,120})$/.exec(e))) {
    const z = autonomieEinstellung(m[1], autonomie, { art: "zeile", lohn });
    return z ? [z] : [];
  }
  return [];
}
