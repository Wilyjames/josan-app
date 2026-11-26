// ============================================================
//  TAGESBERICHT · D5 — LA PORTE CLIENT DES FRISTEN (clé tagesbericht:fristen, 20261126120000_tagesbericht_fristen.sql).
//  Fichier à part de repository.js (Stufe A : liste fermée des RPC au banc repository.test.js), comme dialogRepository.js.
//  Mêmes règles : la forme du serveur, ou `{ fehler, code }`, jamais une exception ; PT409 (version dépassée) devient
//  KONFLIKT_CODE par fehlerAus. Les noms des RPC sont écrits EN LITTÉRAL (relevés de la maison).
//  Démo : un petit magasin en mémoire (règles, coches) ; les échéances viennent de la règle pure (fristen.js) sur les
//  tâches du référentiel de la démo — la démo ne juge pas le porteur du jour (le serveur le fait).
//  Aucun lien avec la paie.
// ============================================================
import { demoAktiv, fehlerAus, demoStoerungAntwort, KONFLIKT_CODE } from "./repository.js";
import { demoTagesbericht, demoStoerung } from "./demo.js";
import { fristTermine, plusTage, regelNorm, fristTag } from "./fristen.js";

const FRISTEN_NICHT = "Fristen konnten nicht geladen werden.";
const FRIST_GESPEICHERT_NICHT = "Nicht gespeichert — bitte erneut versuchen.";

/** Les RPC de D5 (le banc les compare à la migration). */
export const FRISTEN_RPC = Object.freeze(["tagesbericht_frist_erledigen", "tagesbericht_frist_regeln", "tagesbericht_frist_schreiben",
  "tagesbericht_fristen_lesen", "tagesbericht_fristen_woche"]);

let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison, chargé au premier appel). */
export function _bancFristenClientSetzen(c) { bancClient = c || null; }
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
const demo = (fn, art = {}) => Promise.resolve().then(() => demoStoerungAntwort(demoStoerung(), art) || fn());

/** La règle envoyée : seulement les champs du contrat (un champ glissé n'est jamais transmis). */
export function fristNutzlast(frist) {
  const f = frist && typeof frist === "object" ? frist : {};
  const out = {};
  if (f.id) out.id = String(f.id);
  if (f.thema_id) out.thema_id = String(f.thema_id);
  if (f.regel !== undefined) out.regel = regelNorm(f.regel) || f.regel;
  if (f.gueltig_ab) out.gueltig_ab = String(f.gueltig_ab).slice(0, 10);
  if (f.archiviert === true) out.archiviert = true;
  return out;
}

// ---- démo ----
const DEMO = { regeln: new Map(), erledigt: new Set(), n: 0 };
/** Bancs : vider le magasin de démo. */
export function _demoFristenZuruecksetzen() { DEMO.regeln.clear(); DEMO.erledigt.clear(); DEMO.n = 0; }
const demoHeute = () => { try { return new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }); } catch { return new Date().toISOString().slice(0, 10); } };
function demoStamm() {
  try { const s = demoTagesbericht().stammLesen(); return s && typeof s === "object" && !s.fehler ? s : { themen: [], funktionen: [] }; } catch { return { themen: [], funktionen: [] }; }
}
function demoFaelle(von, bis) {
  const s = demoStamm();
  const fn = new Map((s.funktionen || []).map((f) => [f.id, f]));
  const out = [];
  for (const r of DEMO.regeln.values()) {
    if (r.archiviert) continue;
    const t = (s.themen || []).find((x) => x.id === r.thema_id);
    if (!t || t.archiviert) continue;
    const a = [von, r.gueltig_ab, t.gueltig_ab].filter(Boolean).sort().pop();
    const b = t.gueltig_bis && t.gueltig_bis < bis ? t.gueltig_bis : bis;
    for (const d of fristTermine(r.regel, a, b)) out.push({ r, t, f: fn.get(t.funktion_id) || { id: t.funktion_id, name: t.funktion_id }, d });
  }
  return out.sort((x, y) => x.d.localeCompare(y.d));
}
const demoFehler = (fehler, code = "22023") => ({ fehler, code });
const demoRegelJson = (r) => ({ id: r.id, thema_id: r.thema_id, regel: r.regel, gueltig_ab: r.gueltig_ab, version: r.version, archiviert: !!r.archiviert });
const demoPorte = {
  lesen() {
    const h = demoHeute(), von = plusTage(h, -28), bis = plusTage(h, 7);
    return { heute: h, von, bis, fristen: demoFaelle(von, bis).map(({ r, t, f, d }) => {
      const erledigt = DEMO.erledigt.has(`${r.id}|${d}`);
      return { frist_id: r.id, thema_id: t.id, titel: t.titel, funktion_id: f.id, funktion: f.name, faellig_am: d, erledigt, erledigt_am: null, ueberfaellig: !erledigt && d < h };
    }).filter((x) => !x.erledigt || x.faellig_am >= h) };
  },
  erledigen({ frist_id, faellig_am, zurueck }) {
    const r = DEMO.regeln.get(frist_id);
    if (!r || r.archiviert) return demoFehler("Frist unbekannt oder archiviert");
    const k = `${frist_id}|${faellig_am}`;
    if (zurueck) DEMO.erledigt.delete(k); else DEMO.erledigt.add(k);
    return { frist_id, faellig_am, erledigt: !zurueck, erledigt_am: null };
  },
  regeln() { return [...DEMO.regeln.values()].filter((r) => !r.archiviert).map(demoRegelJson); },
  schreiben({ p_frist, p_version }) {
    const f = p_frist || {};
    let alt = f.id ? DEMO.regeln.get(f.id) : [...DEMO.regeln.values()].find((r) => r.thema_id === f.thema_id && !r.archiviert);
    if (f.id && !alt) return demoFehler("Frist unbekannt");
    if (f.archiviert) {
      if (!alt) return demoFehler("Frist unbekannt");
      if (p_version !== alt.version) return demoFehler("Ein anderes Gerät war schneller — bitte neu laden", KONFLIKT_CODE);
      alt.archiviert = true; alt.version += 1;
      return demoRegelJson(alt);
    }
    const regel = f.regel === undefined && alt ? alt.regel : regelNorm(f.regel);
    if (!regel) return demoFehler("Regel ungültig — monatlich (Tag 1–31), letzter Werktag, wöchentlich (Wochentag), quartalsweise oder jährlich (TT.MM.)");
    const ab = fristTag(f.gueltig_ab) || (alt && alt.gueltig_ab) || demoHeute();
    if (!alt) {
      DEMO.n += 1;
      const neu = { id: `demo-frist-${DEMO.n}`, thema_id: f.thema_id, regel, gueltig_ab: ab, version: 1, archiviert: false };
      DEMO.regeln.set(neu.id, neu);
      return demoRegelJson(neu);
    }
    if (JSON.stringify(alt.regel) === JSON.stringify(regel) && alt.gueltig_ab === ab) return demoRegelJson(alt);
    if (p_version !== alt.version) return demoFehler("Ein anderes Gerät war schneller — bitte neu laden", KONFLIKT_CODE);
    Object.assign(alt, { regel, gueltig_ab: ab, version: alt.version + 1 });
    return demoRegelJson(alt);
  },
  woche({ von }) {
    const h = demoHeute(), bis = plusTage(von, 6);
    const gruppen = new Map();
    for (const { r, t, f, d } of demoFaelle(von, bis)) {
      if (!gruppen.has(f.id)) gruppen.set(f.id, { funktion_id: f.id, funktion: f.name, termine: [] });
      const erledigt = DEMO.erledigt.has(`${r.id}|${d}`);
      gruppen.get(f.id).termine.push({ frist_id: r.id, thema_id: t.id, titel: t.titel, faellig_am: d,
        zustand: erledigt ? "erledigt" : d < h ? "ueberfaellig" : "offen", ungedeckt: false });
    }
    return { von, bis, heute: h, funktionen: [...gruppen.values()] };
  },
};

export const fristenRepository = Object.freeze({
  /** Mes échéances de [heute − 28 ; heute + 7] (celles des jours où je porte la fonction). → { heute, von, bis, fristen } */
  lesen() {
    if (demoAktiv()) return demo(() => demoPorte.lesen());
    return aufruf(FRISTEN_NICHT, (supabase) => supabase.rpc("tagesbericht_fristen_lesen", {}));
  },
  /** « Erledigt » (ou `zurueck` : la coche est archivée). → { frist_id, faellig_am, erledigt, erledigt_am } */
  erledigen({ frist_id, faellig_am, zurueck = false } = {}) {
    const args = { p_frist_id: frist_id ? String(frist_id) : null, p_faellig_am: fristTag(faellig_am) || null, p_zurueck: zurueck === true };
    if (demoAktiv()) return demo(() => demoPorte.erledigen({ frist_id: args.p_frist_id, faellig_am: args.p_faellig_am, zurueck: args.p_zurueck }), { schreibt: true });
    return aufruf(FRIST_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_frist_erledigen", args));
  },
  /** Les règles actives (leitung, Stamm). → [{ id, thema_id, regel, gueltig_ab, version, archiviert }] */
  regeln() {
    if (demoAktiv()) return demo(() => demoPorte.regeln());
    return aufruf(FRISTEN_NICHT, (supabase) => supabase.rpc("tagesbericht_frist_regeln", {}));
  },
  /** Poser, changer ou archiver la règle d'une tâche (leitung). → la règle */
  schreiben({ frist, version = null } = {}) {
    const p_frist = fristNutzlast(frist);
    const p_version = version == null || !Number.isFinite(Number(version)) ? null : Number(version);
    if (demoAktiv()) return demo(() => demoPorte.schreiben({ p_frist, p_version }), { schreibt: true });
    return aufruf(FRIST_GESPEICHERT_NICHT, (supabase) => supabase.rpc("tagesbericht_frist_schreiben", { p_frist, p_version }));
  },
  /** La semaine de la leitung, par fonction. → { von, bis, heute, funktionen: [{ funktion_id, funktion, termine }] } */
  woche({ von } = {}) {
    const p_von = fristTag(von) || null;
    if (demoAktiv()) return demo(() => demoPorte.woche({ von: p_von }));
    return aufruf(FRISTEN_NICHT, (supabase) => supabase.rpc("tagesbericht_fristen_woche", { p_von }));
  },
});
