// ============================================================
//  TAGESBERICHT · D4 — ÜBERGABE (clé `tagesbericht:uebergabe`, migration 20261125320000).
//  La porte client de la note de passation, ses règles pures et sa démo. Contrat : VERTRAG-STUFE-A.md §D4.
//
//  · uebergabeRepository.lesen()                      → tagesbericht_uebergabe_lesen() (soi, aucun paramètre)
//  · uebergabeRepository.schreiben({ notiz, version }) → tagesbericht_uebergabe_schreiben(p_notiz, p_version)
//    Les deux rendent la donnée du serveur, ou { fehler, code } (jamais une exception). Version dépassée : PT409
//    (le serveur ne dit JAMAIS 40001 : PostgREST 14 le rejoue sans fin) — l'écran recharge.
//  · useUebergabe({ an }) : la lecture (react-query) et l'écriture ; `an` faux → AUCUNE requête.
//  · règles pures : uebergabeText (comme le serveur : \r\n → \n, bords coupés), uebergabePruefen (le même refus que le
//    serveur, en allemand), tageText, fensterText.
//  DÉMO (?demo=, ?dev=) : aucune requête ; un petit magasin inventé (aucune personne, aucun nom).
//  Ni paie, ni module Abwesenheit : la fenêtre est celle du Tagesbericht (D1), sans motif.
// ============================================================
import { useCallback } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { queryClient } from "../../data/queryClient.js";
import { demoAktiv, fehlerAus, istFehler } from "./repository.js"; import { heuteIso } from "../../lib/dates.js";

export const UEBERGABE_MAX = 500;
export const UEBERGABE_HINWEIS = "Bitte keinen Grund der Abwesenheit angeben.";
export const UEBERGABE_NICHT_GELESEN = "Übergabe konnte nicht geladen werden.";
export const UEBERGABE_NICHT_GESPEICHERT = "Übergabe nicht gespeichert — bitte erneut versuchen.";
export const UEBERGABE_KONFLIKT = "Ein anderes Gerät war schneller — bitte neu laden";
/** Les codes d'une version dépassée : PT409 (D4), et 40001 lu de même par prudence. */
export const KONFLIKT_CODES = Object.freeze(["PT409", "40001"]);
export const uebergabeSchluessel = () => ["tagesbericht", "uebergabe"];

/** Le texte tel que le serveur le gardera : retours chariot normalisés, bords coupés. */
export function uebergabeText(roh) {
  return String(roh ?? "").replace(/\r\n?/g, "\n").replace(/^[ \n\t]+|[ \n\t]+$/g, "");
}
// eslint-disable-next-line no-control-regex
const STEUERZEICHEN = /[\u0000-\u0008\u000B-\u001F\u007F]/;
/** null si le texte passe ; sinon le refus du serveur, mot pour mot (22023). */
export function uebergabePruefen(roh) {
  const t = uebergabeText(roh);
  if (!t) return "Übergabe: Text fehlt (zum Entfernen archivieren)";
  if ([...t].length > UEBERGABE_MAX) return "Übergabe: höchstens 500 Zeichen";
  if (STEUERZEICHEN.test(t)) return "Übergabe: nur einfacher Text";
  return null;
}
/** Le nombre de caractères (comme char_length du serveur). */
export const zeichen = (roh) => [...uebergabeText(roh)].length;

const tm = (iso) => (/^\d{4}-\d{2}-\d{2}$/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.` : "");
const tmj = (iso) => (tm(iso) ? tm(iso) + iso.slice(0, 4) : "");
/** « 25.11., 26.11. » — les jours portés. */
export function tageText(tage) {
  return (Array.isArray(tage) ? tage : []).map(tm).filter(Boolean).join(", ");
}
/** « 25.11.2026 – 27.11.2026 » ; sans fin : « ab 30.11.2026 (bis auf Weiteres) ». */
export function fensterText(f) {
  if (!f || !tmj(f.von)) return "";
  return f.bis ? `${tmj(f.von)} – ${tmj(f.bis)}` : `ab ${tmj(f.von)} (bis auf Weiteres)`;
}

// ── la porte ─────────────────────────────────────────────────────────────────────────────────────────────
let bancClient = null;
/** Banc : un client Supabase simulé (null = le vrai). */
export function _bancClientSetzen(c) { bancClient = c || null; }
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

export const uebergabeRepository = Object.freeze({
  lesen() {
    if (demoAktiv()) return Promise.resolve().then(() => demoUebergabe().lesen());
    return aufruf(UEBERGABE_NICHT_GELESEN, (supabase) => supabase.rpc("tagesbericht_uebergabe_lesen", {}));
  },
  schreiben({ notiz, version = null } = {}) {
    if (!notiz || typeof notiz !== "object") return Promise.resolve({ fehler: "Eingabe ungültig — keine Übergabe", code: "22023" });
    const p_notiz = {};
    for (const k of ["id", "fenster_id", "funktion_id"]) if (notiz[k] != null) p_notiz[k] = String(notiz[k]);
    if (notiz.text !== undefined) p_notiz.text = notiz.text == null ? null : String(notiz.text);
    if (notiz.archiviert === true) p_notiz.archiviert = true;
    if (notiz.schwaerzen === true) p_notiz.schwaerzen = true;
    const p_version = Number.isInteger(version) ? version : null;
    if (demoAktiv()) return Promise.resolve().then(() => demoUebergabe().schreiben(p_notiz, p_version));
    return aufruf(UEBERGABE_NICHT_GESPEICHERT, (supabase) => supabase.rpc("tagesbericht_uebergabe_schreiben", { p_notiz, p_version }));
  },
});

// ── le hook ──────────────────────────────────────────────────────────────────────────────────────────────
function alsFehler(r) { return Object.assign(new Error(r.fehler), { fehler: r.fehler, code: r.code ?? null, ohneNetz: !!r.ohneNetz }); }
function fehlerVon(e) {
  if (!e) return null;
  return { fehler: e.fehler || e.message || UEBERGABE_NICHT_GELESEN, code: e.code ?? null };
}
const nochmal = (n, e) => !!(e && e.ohneNetz) && n < 2;

/** Relire après une écriture de note : la note, et « Gelesen » (clé de uebergabeQuittung.js, en littéral : pas d'import
 *  circulaire) — une note changée a une version neuve, son « gelesen am » d'avant ne vaut plus (audit lot C, 28.11). */
export function uebergabeNeuLaden(client = queryClient) {
  return Promise.all([
    client.invalidateQueries({ queryKey: uebergabeSchluessel() }),
    client.invalidateQueries({ queryKey: ["tagesbericht", "uebergabe_quittung"] }),
  ]).then(() => {}, () => {});
}

/** { daten, laedt, fehler, schreiben(notiz, version) → Notiz | { fehler, code }, laeuft }. Après un accepté ET après
 *  une version dépassée (PT409), la lecture est relue ; un 22023 / 42501 ne relit rien. */
export function useUebergabe({ an = true } = {}) {
  const q = useQuery({
    queryKey: uebergabeSchluessel(),
    queryFn: async () => { const r = await uebergabeRepository.lesen(); if (istFehler(r)) throw alsFehler(r); return r; },
    enabled: !!an,
    retry: nochmal,
  }, queryClient);
  const neu = () => uebergabeNeuLaden();
  const m = useMutation({
    mutationFn: async (a) => { const r = await uebergabeRepository.schreiben(a); if (istFehler(r)) throw alsFehler(r); return r; },
    onSuccess: neu,
    onError: (e) => (e && KONFLIKT_CODES.includes(e.code) ? neu() : undefined),
  }, queryClient);
  const { mutateAsync } = m;
  const schreiben = useCallback((notiz, version = null) =>
    mutateAsync({ notiz, version }).then((r) => r, (e) => fehlerVon(e)), [mutateAsync]);
  return { daten: q.data || null, laedt: !!q.isLoading, fehler: fehlerVon(q.error), schreiben, laeuft: m.isPending };
}

// ── la démo (inventée, aucune personne) ──────────────────────────────────────────────────────────────────
const DEMO_FENSTER = "00000000-0000-4000-8000-00000000d401";
let demo = null;
export function _demoUebergabeZuruecksetzen() { demo = null; }
function demoUebergabe() {
  if (!demo) {
    demo = {
      notizen: new Map(),
      fuerMich: [{ id: "00000000-0000-4000-8000-00000000d402", funktion_id: "abrechnung", funktion: "Abrechnung",
        text: "Demo: Belege liegen im Fach links. Freitag bitte abgleichen.", tage: ["2026-11-26", "2026-11-27"] }],
    };
  }
  const json = (n) => ({ id: n.id, fenster_id: n.fenster_id, funktion_id: n.funktion_id, text: n.text, version: n.version,
    archiviert: !!n.archiviert, geaendert_am: n.geaendert_am });
  return {
    lesen() {
      const notiz = (f) => { const n = [...demo.notizen.values()].find((x) => x.funktion_id === f && !x.archiviert); return n ? json(n) : null; };
      return {
        heute: heuteIso(),   // M3 c3ox (29.11) : le JOUR DE BERLIN (hier : le jour UTC, la veille entre 00:00 et 01:00/02:00)
        eigene: [{ fenster_id: DEMO_FENSTER, von: "2026-12-14", bis: "2026-12-18",
          funktionen: [{ funktion_id: "disposition", name: "Disposition", notiz: notiz("disposition") }] }],
        fuer_mich: demo.fuerMich.map((x) => ({ ...x, tage: [...x.tage] })),
      };
    },
    schreiben(p, version) {
      const alt = p.id ? demo.notizen.get(p.id)
        : [...demo.notizen.values()].find((x) => x.funktion_id === p.funktion_id && !x.archiviert);
      if (p.archiviert || p.schwaerzen) {
        if (!alt) return { fehler: "Eingabe ungültig — keine Übergabe", code: "22023" };
        if (version !== alt.version) return { fehler: UEBERGABE_KONFLIKT, code: "PT409" };
        Object.assign(alt, { archiviert: true, text: p.schwaerzen ? null : alt.text, version: alt.version + 1 });
        return json(alt);
      }
      const fehler = uebergabePruefen(p.text);
      if (fehler) return { fehler, code: "22023" };
      const text = uebergabeText(p.text);
      if (alt && alt.text === text) return json(alt);
      if (!alt) {
        if ((version || 0) !== 0) return { fehler: UEBERGABE_KONFLIKT, code: "PT409" };
        const n = { id: `00000000-0000-4000-8000-0000000d${String(demo.notizen.size + 500).padStart(4, "0")}`, fenster_id: DEMO_FENSTER,
          funktion_id: p.funktion_id, text, version: 1, archiviert: false, geaendert_am: new Date().toISOString() };
        demo.notizen.set(n.id, n);
        return json(n);
      }
      if (version !== alt.version) return { fehler: UEBERGABE_KONFLIKT, code: "PT409" };
      Object.assign(alt, { text, version: alt.version + 1, geaendert_am: new Date().toISOString() });
      return json(alt);
    },
  };
}
