// ============================================================
//  TAGESBERICHT · D4 (Konzept-Rest B) — « GELESEN UND ÜBERNOMMEN » ET RÜCKGABE-NOTIZ (migration 20261126230000).
//  Deux clés PROPRES, séparées : `tagesbericht:uebergabe_quittung` (« Gelesen ») et `tagesbericht:rueckgabe`.
//
//  · quittungRepository.lesen()                          → tagesbericht_uebergabe_quittungen_lesen() (soi)
//  · quittungRepository.quittieren(id)                   → tagesbericht_uebergabe_quittieren(p_uebergabe_id)
//  · rueckgabeRepository.lesen()                         → tagesbericht_rueckgabe_lesen() (soi)
//  · rueckgabeRepository.schreiben({ rueckgabe, version }) → tagesbericht_rueckgabe_schreiben(p_rueckgabe, p_version)
//    Toutes rendent la donnée du serveur, ou { fehler, code } (jamais une exception). Version dépassée : PT409.
//  · useQuittungen({ an }), useRueckgabe({ an }) : `an` faux → AUCUNE requête.
//  · règles pures : rueckgabePruefen (le même refus que le serveur), gelesenText.
//  DÉMO (?demo=, ?dev=) : aucune requête ; un petit magasin inventé (aucune personne, aucun nom).
//  Ni paie, ni module RH : la fenêtre est celle du Tagesbericht (D1), sans motif ; le remplaçant ne la reçoit jamais.
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { demoAktiv, fehlerAus, istFehler } from "./repository.js";
import { uebergabeText, KONFLIKT_CODES, UEBERGABE_MAX } from "./uebergabe.js"; import { heuteIso } from "../../lib/dates.js";

export const QUITTUNG_NICHT_GELESEN = "„Gelesen“ konnte nicht geladen werden.";
export const QUITTUNG_NICHT_GESPEICHERT = "Nicht gespeichert — bitte erneut versuchen.";
export const RUECKGABE_NICHT_GELESEN = "Rückgabe konnte nicht geladen werden.";
export const RUECKGABE_NICHT_GESPEICHERT = "Rückgabe nicht gespeichert — bitte erneut versuchen.";
export const quittungSchluessel = () => ["tagesbericht", "uebergabe_quittung"];
export const rueckgabeSchluessel = () => ["tagesbericht", "rueckgabe"];
/** Les RPC de ce lot (le banc les compare à la migration). */
export const QUITTUNG_RPC = Object.freeze(["tagesbericht_rueckgabe_lesen", "tagesbericht_rueckgabe_schreiben",
  "tagesbericht_uebergabe_quittieren", "tagesbericht_uebergabe_quittungen_lesen"]);

// eslint-disable-next-line no-control-regex
const STEUERZEICHEN = /[\u0000-\u0008\u000B-\u001F\u007F]/;
/** null si le texte passe ; sinon le refus du serveur, mot pour mot (22023). */
export function rueckgabePruefen(roh) {
  const t = uebergabeText(roh);
  if (!t) return "Rückgabe: Text fehlt (zum Entfernen archivieren)";
  if ([...t].length > UEBERGABE_MAX) return "Rückgabe: höchstens 500 Zeichen";
  if (STEUERZEICHEN.test(t)) return "Rückgabe: nur einfacher Text";
  return null;
}

/** « 25.11.2026, 10:12 » (heure de Berlin) ; rien de lisible : "". */
export function zeitpunktText(iso) {
  const d = new Date(String(iso || ""));
  if (!iso || Number.isNaN(d.getTime())) return "";
  try {
    return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit" }).format(d);
  } catch { return ""; }
}
/** « Gelesen am 25.11.2026, 10:12 » ; jamais lu : « Noch nicht gelesen ». */
export function gelesenText(iso) {
  const z = zeitpunktText(iso);
  return z ? `Gelesen am ${z}` : "Noch nicht gelesen";
}

// ── la porte ─────────────────────────────────────────────────────────────────────────────────────────────
let bancClient = null;
/** Banc : un client Supabase simulé (null = le vrai). */
export function _bancQuittungClientSetzen(c) { bancClient = c || null; }
async function aufruf(generisch, rufen) {
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) {
    return fehlerAus(e, generisch);
  }
  const { data, error } = res || {};
  if (error) return fehlerAus(error, generisch);
  return data;
}

export const quittungRepository = Object.freeze({
  lesen() {
    if (demoAktiv()) return Promise.resolve().then(() => demoLaden().quittungen());
    return aufruf(QUITTUNG_NICHT_GELESEN, (supabase) => supabase.rpc("tagesbericht_uebergabe_quittungen_lesen", {}));
  },
  quittieren(id) {
    const p_uebergabe_id = id ? String(id) : null;
    if (!p_uebergabe_id) return Promise.resolve({ fehler: "Eingabe ungültig — keine Übergabe", code: "22023" });
    if (demoAktiv()) return Promise.resolve().then(() => demoLaden().quittieren(p_uebergabe_id));
    return aufruf(QUITTUNG_NICHT_GESPEICHERT, (supabase) => supabase.rpc("tagesbericht_uebergabe_quittieren", { p_uebergabe_id }));
  },
});

/** La Rückgabe envoyée : seulement les champs du contrat (un champ glissé — un motif — n'est jamais transmis). */
export function rueckgabeNutzlast(r) {
  const x = r && typeof r === "object" ? r : {};
  const out = {};
  for (const k of ["id", "funktion_id", "tag"]) if (x[k] != null) out[k] = String(x[k]);
  if (x.text !== undefined) out.text = x.text == null ? null : String(x.text);
  if (x.archiviert === true) out.archiviert = true;
  if (x.schwaerzen === true) out.schwaerzen = true;
  return out;
}

export const rueckgabeRepository = Object.freeze({
  lesen() {
    if (demoAktiv()) return Promise.resolve().then(() => demoLaden().rueckgabeLesen());
    return aufruf(RUECKGABE_NICHT_GELESEN, (supabase) => supabase.rpc("tagesbericht_rueckgabe_lesen", {}));
  },
  schreiben({ rueckgabe, version = null } = {}) {
    if (!rueckgabe || typeof rueckgabe !== "object") return Promise.resolve({ fehler: "Eingabe ungültig — keine Rückgabe", code: "22023" });
    const p_rueckgabe = rueckgabeNutzlast(rueckgabe);
    const p_version = Number.isInteger(version) ? version : null;
    if (demoAktiv()) return Promise.resolve().then(() => demoLaden().rueckgabeSchreiben(p_rueckgabe, p_version));
    return aufruf(RUECKGABE_NICHT_GESPEICHERT, (supabase) => supabase.rpc("tagesbericht_rueckgabe_schreiben", { p_rueckgabe, p_version }));
  },
});

// ── les hooks ────────────────────────────────────────────────────────────────────────────────────────────
function alsFehler(r) { return Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null, ohneNetz: !!r.ohneNetz }); }
const fehlerVon = (generisch) => (e) => (e ? { fehler: e.fehler || e.message || generisch, code: e.code ?? null } : null);
const nochmal = (n, e) => !!(e && e.ohneNetz) && n < 2;

function useLesenSchreiben({ an, schluessel, lesen, schreiben, generisch }) {
  const q = useQuery({
    queryKey: schluessel,
    queryFn: async () => { const r = await lesen(); if (istFehler(r)) throw alsFehler(r); return r; },
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  const neu = () => queryClient.invalidateQueries({ queryKey: schluessel }).then(() => {}, () => {});
  const m = useMutation({
    mutationFn: async (a) => { const r = await schreiben(a); if (istFehler(r)) throw alsFehler(r); return r; },
    onSuccess: neu,
    onError: (e) => (e && KONFLIKT_CODES.includes(e.code) ? neu() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const fv = fehlerVon(generisch);
  const los = useCallback((a) => mutateAsync(a).then((r) => r, (e) => fehlerVon(generisch)(e)), [mutateAsync, generisch]);
  return { daten: an ? q.data || null : null, laedt: !!an && !!q.isLoading, fehler: an ? fv(q.error) : null, los, laeuft: m.isPending };
}

/** « Gelesen und übernommen » : { daten, fehler, quittieren(id), laeuft }. `an` faux : aucune requête. */
export function useQuittungen({ an = true } = {}) {
  const x = useLesenSchreiben({ an, schluessel: quittungSchluessel(), lesen: () => quittungRepository.lesen(),
    schreiben: (id) => quittungRepository.quittieren(id), generisch: QUITTUNG_NICHT_GELESEN });
  return { daten: x.daten, laedt: x.laedt, fehler: x.fehler, quittieren: x.los, laeuft: x.laeuft };
}

/** Rückgabe-Notiz : { daten, fehler, schreiben(rueckgabe, version), laeuft }. `an` faux : aucune requête. */
export function useRueckgabe({ an = true } = {}) {
  const x = useLesenSchreiben({ an, schluessel: rueckgabeSchluessel(), lesen: () => rueckgabeRepository.lesen(),
    schreiben: (a) => rueckgabeRepository.schreiben(a), generisch: RUECKGABE_NICHT_GELESEN });
  const { los } = x;
  const schreiben = useCallback((rueckgabe, version = null) => los({ rueckgabe, version }), [los]);
  return { daten: x.daten, laedt: x.laedt, fehler: x.fehler, schreiben, laeuft: x.laeuft };
}

/** { uebergabe_id: quittiert_am | gelesen_am | null } d'une liste de la lecture (fuer_mich, eigene ou leitung). */
export function nachNotiz(liste, feld) {
  const m = {};
  for (const x of Array.isArray(liste) ? liste : []) if (x && x.uebergabe_id) m[x.uebergabe_id] = x[feld] ?? null;
  return m;
}

// ── la démo (inventée, aucune personne) ──────────────────────────────────────────────────────────────────
const DEMO_NOTIZ = "00000000-0000-4000-8000-00000000d402";   // la note « Für dich » de la démo de D4
let demo = null;
export function _demoQuittungZuruecksetzen() { demo = null; }
function demoLaden() {
  if (!demo) demo = { quittiert: null, rueckgabe: null, n: 0 };
  const heute = heuteIso;   // M3 c3ox (29.11) : le JOUR DE BERLIN (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
  const rjson = (r) => (r ? { id: r.id, funktion_id: r.funktion_id, text: r.text, version: r.version, archiviert: !!r.archiviert, geaendert_am: r.geaendert_am } : null);
  return {
    quittungen() {
      return { heute: heute(), fuer_mich: [{ uebergabe_id: DEMO_NOTIZ, quittiert_am: demo.quittiert }], eigene: [] };
    },
    quittieren(id) {
      if (id !== DEMO_NOTIZ) return { fehler: "Übergabe unbekannt oder archiviert", code: "22023" };
      if (!demo.quittiert) demo.quittiert = new Date().toISOString();
      return { uebergabe_id: id, version: 1, quittiert_am: demo.quittiert };
    },
    rueckgabeLesen() {
      const r = demo.rueckgabe && !demo.rueckgabe.archiviert ? demo.rueckgabe : null;
      return { heute: heute(), zu_schreiben: [{ funktion_id: "abrechnung", funktion: "Abrechnung", tage: ["2026-11-26", "2026-11-27"], rueckgabe: rjson(r) }],
        an_mich: [] };
    },
    rueckgabeSchreiben(p, version) {
      const alt = demo.rueckgabe && !demo.rueckgabe.archiviert ? demo.rueckgabe : null;
      if (p.archiviert || p.schwaerzen) {
        if (!alt || (p.id && p.id !== alt.id)) return { fehler: "Eingabe ungültig — keine Rückgabe", code: "22023" };
        if (version !== alt.version) return { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" };
        Object.assign(alt, { archiviert: true, text: p.schwaerzen ? null : alt.text, version: alt.version + 1 });
        return rjson(alt);
      }
      const f = rueckgabePruefen(p.text);
      if (f) return { fehler: f, code: "22023" };
      const text = uebergabeText(p.text);
      if (alt && alt.text === text) return rjson(alt);
      if (!alt) {
        if ((version || 0) !== 0) return { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" };
        demo.n += 1;
        demo.rueckgabe = { id: `00000000-0000-4000-8000-0000000d${String(600 + demo.n).padStart(4, "0")}`, funktion_id: "abrechnung",
          text, version: 1, archiviert: false, geaendert_am: new Date().toISOString() };
        return rjson(demo.rueckgabe);
      }
      if (version !== alt.version) return { fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "PT409" };
      Object.assign(alt, { text, version: alt.version + 1, geaendert_am: new Date().toISOString() });
      return rjson(alt);
    },
  };
}
