// ============================================================
//  TAGESBERICHT · D3 — L'ADAPTATEUR DE LA VERTRETUNG (contrat provisoire docs/tagesbericht/D3-VERTRAG-ENTWURF.md).
//
//  Les écrans de D3 (« Meine Vertretung », « Vertretungsplan ») ne lisent la Vertretung QUE par ici.
//  AUJOURD'HUI : la démo (vertretungDemo.js) répond, aux formes du contrat provisoire. Hors démo, AUCUNE
//  RPC n'est appelée (le serveur D1, 20261125200000_tagesbericht_vertretung, n'est pas posé) : chaque
//  méthode rend `{ fehler, code: null, nichtAngeschlossen: true }` et les écrans se taisent.
//  BRANCHEMENT (M8.ctrl, après D1/D2 et VERTRAG-STUFE-A.md §D) : remplir `VERTRETUNG_RPC` avec les noms
//  EN LITTÉRAL et appeler `supabase.rpc(...)` dans `serverRufen` — les projections ci-dessous restent.
//
//  NON-FUITE (T3 §2.6, concept v7 §4 D) — défense en profondeur côté client : quoi que rende la source
//  (démo ou serveur), la vue d'une personne passe par `meineProjizieren`, une LISTE BLANCHE de clés.
//  Un statut (krank, urlaub…), une `quelle` de fenêtre, un id de titulaire, une date de pose ne passent
//  pas, même si la source les mettait par erreur. Le plan de la leitung passe par `planProjizieren`
//  (la `quelle` y est permise : la leitung la voit, T3 §3 ; jamais un statut).
//  PAIE : aucun lien (aucun import de lohn/, abwesenheit/, zeitbefund/).
// ============================================================
import { demoAktiv } from "./repository.js";
import { demoVertretung } from "./vertretungDemo.js";

/** Les RPC du serveur D1, à remplir AU BRANCHEMENT (null = pas encore posées : rien n'est appelé). */
export const VERTRETUNG_RPC = Object.freeze({ meine: null, plan: null, fenster: null, kannNicht: null });
export const NICHT_ANGESCHLOSSEN = "Die Vertretung ist noch nicht angeschlossen.";
export const ROLLEN = Object.freeze(["zu_vertreten", "nicht_dran", "abgemeldet"]);
export const ZELL_ARTEN = Object.freeze(["gehalten", "vertreten", "ungedeckt"]);
export const HINWEIS_ARTEN = Object.freeze(["ungedeckt", "ohne_inhaber", "ohne_ende"]);
export const QUELLEN = Object.freeze(["selbst", "leitung"]);

const istFehlerWert = (r) => !!r && typeof r === "object" && !Array.isArray(r) && typeof r.fehler === "string";
const DATUM_RE = /^\d{4}-\d{2}-\d{2}$/;
const datum = (x) => (typeof x === "string" && DATUM_RE.test(x) ? x : null);
const text = (x) => (typeof x === "string" ? x : null);
const ganz = (x) => (Number.isInteger(x) ? x : null);
const liste = (x) => (Array.isArray(x) ? x : []);
const aus = (x, erlaubt) => (erlaubt.includes(x) ? x : null);

/** La vue d'UNE personne (« Meine Vertretung ») : liste blanche, rien d'autre ne passe. */
export function meineProjizieren(r) {
  if (!r || typeof r !== "object") return null;
  return {
    von: datum(r.von), bis: datum(r.bis), heute: datum(r.heute),
    tage: liste(r.tage).filter((t) => t && datum(t.datum)).map((t) => ({
      datum: t.datum,
      funktionen: liste(t.funktionen).filter((f) => f && aus(f.rolle, ROLLEN)).map((f) => ({
        funktion_id: text(f.funktion_id), name: text(f.name), rolle: f.rolle, rang: ganz(f.rang),
      })),
    })),
    fenster: liste(r.fenster).filter((f) => f && datum(f.von)).map((f) => ({
      id: text(f.id), von: f.von, bis: datum(f.bis), version: ganz(f.version),
      vertretung: liste(f.vertretung).filter(Boolean).map((v) => ({
        funktion_id: text(v.funktion_id), name: text(v.name), traeger_name: text(v.traeger_name), rang: ganz(v.rang), ungedeckt: v.ungedeckt === true,
      })),
    })),
    uebergaben: liste(r.uebergaben).filter(Boolean).map((u) => ({
      id: text(u.id), funktion_id: text(u.funktion_id), name: text(u.name), ab: datum(u.ab), bis: datum(u.bis),
      von_name: text(u.von_name), notiz: text(u.notiz), offene_punkte: liste(u.offene_punkte).filter((p) => p && text(p.text)).map((p) => ({ text: p.text })),
    })),
    rueckgaben: liste(r.rueckgaben).filter(Boolean).map((u) => ({
      id: text(u.id), funktion_id: text(u.funktion_id), name: text(u.name), fenster_id: text(u.fenster_id),
      von_name: text(u.von_name), notiz: text(u.notiz), am: text(u.am),
    })),
  };
}

/** Le plan de la leitung : liste blanche aussi (jamais un statut ; la quelle d'une fenêtre, oui). */
export function planProjizieren(r) {
  if (!r || typeof r !== "object") return null;
  const person = (p) => ({ profil_id: text(p.profil_id), email: text(p.email) });
  return {
    von: datum(r.von), bis: datum(r.bis), heute: datum(r.heute),
    tage: liste(r.tage).map(datum).filter(Boolean),
    funktionen: liste(r.funktionen).filter(Boolean).map((f) => ({
      funktion_id: text(f.funktion_id), name: text(f.name), geteilt: f.geteilt === true,
      zellen: liste(f.zellen).filter((z) => z && datum(z.datum)).map((z) => ({
        datum: z.datum, art: aus(z.art, ZELL_ARTEN) || "ungedeckt",
        traeger: liste(z.traeger).filter(Boolean).map((t) => ({ ...person(t), rang: ganz(t.rang) })),
      })),
    })),
    last: liste(r.last).filter(Boolean).map((p) => ({
      ...person(p), max: ganz(p.max) ?? 0,
      je_tag: liste(p.je_tag).filter((x) => x && datum(x.datum)).map((x) => ({ datum: x.datum, anzahl: ganz(x.anzahl) ?? 0 })),
    })),
    fenster: liste(r.fenster).filter((f) => f && datum(f.von)).map((f) => ({
      id: text(f.id), ...person(f), von: f.von, bis: datum(f.bis), quelle: aus(f.quelle, QUELLEN), version: ganz(f.version),
    })),
    hinweise: liste(r.hinweise).filter((h) => h && aus(h.art, HINWEIS_ARTEN)).map((h) => ({
      art: h.art, funktion_id: text(h.funktion_id), name: text(h.name), profil_id: text(h.profil_id), email: text(h.email), datum: datum(h.datum),
    })),
  };
}

let bancQuelle = null;
/** Bancs : poser une source simulée { meineLesen, planLesen, fensterSchreiben, kannNicht } (null = la vraie). */
export function _bancQuelleSetzen(q) { bancQuelle = q || null; }

const nichtAngeschlossen = () => ({ fehler: NICHT_ANGESCHLOSSEN, code: null, nichtAngeschlossen: true });

/** La source du moment : un banc, la démo, sinon rien (serveur non posé). */
function quelle() {
  if (bancQuelle) return bancQuelle;
  let demo;
  try { demo = demoAktiv() === true; } catch { demo = false; }
  return demo ? demoVertretung() : null;
}

async function rufen(methode, args, projektion = (x) => x) {
  const q = quelle();
  if (!q || typeof q[methode] !== "function") return nichtAngeschlossen();
  let r;
  try { r = await q[methode](args || {}); } catch (e) { return { fehler: (e && e.message) || "Vertretung konnte nicht geladen werden.", code: (e && e.code) || null }; }
  if (istFehlerWert(r)) return { fehler: r.fehler, code: r.code ?? null, ...(r.nichtAngeschlossen ? { nichtAngeschlossen: true } : {}) };
  return projektion(r);
}

/**
 * La porte D3. Chaque méthode rend la forme du contrat provisoire, ou `{ fehler, code }` (jamais d'exception).
 *  · meineLesen({ von, bis })                      → MeineVertretung (projetée)
 *  · planLesen({ von, bis })                       → Vertretungsplan (leitung ; projeté)
 *  · fensterSchreiben({ fenster:{ id?, profil_id?, von, bis }, version }) → { id, version }
 *  · kannNicht({ funktion_id, datum, zurueck? })   → { ok: true }
 */
export const vertretungQuelle = Object.freeze({
  meineLesen: (a) => rufen("meineLesen", a, meineProjizieren),
  planLesen: (a) => rufen("planLesen", a, planProjizieren),
  fensterSchreiben: (a) => rufen("fensterSchreiben", a),
  kannNicht: (a) => rufen("kannNicht", a),
});
export const istVertretungFehler = istFehlerWert;
