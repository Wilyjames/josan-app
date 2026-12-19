// ============================================================
//  TAGESBERICHT · D5 — LA PORTE CLIENT DES FRISTEN (clé tagesbericht:fristen, 20261126120000_tagesbericht_fristen.sql).
//  Fichier à part de repository.js (Stufe A : liste fermée des RPC au banc repository.test.js), comme dialogRepository.js.
//  Mêmes règles : la forme du serveur, ou `{ fehler, code }`, jamais une exception ; PT409 (version dépassée) devient
//  KONFLIKT_CODE par fehlerAus. Les noms des RPC sont écrits EN LITTÉRAL (relevés de la maison).
//  Démo : un petit magasin en mémoire (règles, coches) ; les échéances viennent de la règle pure (fristen.js) sur les
//  tâches du référentiel de la démo — la démo ne juge pas le porteur du jour (le serveur le fait).
//  Aucun lien avec la paie.
// ============================================================
import { demoAktiv, fehlerAus, demoStoerungAntwort, KONFLIKT_CODE, istFehler } from "./repository.js";
import { demoTagesbericht, demoStoerung } from "./demo.js";
import { fristTermine, plusTage, regelNorm, fristTag } from "./fristen.js"; import { v2BueroRelais } from "./v2BueroRelais.js";   // A52 (b)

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
    return aufruf(FRISTEN_NICHT, (supabase) => supabase.rpc("tagesbericht_fristen_woche", { p_von })).then(v2BueroRelais("fristenWoche"));   // A52 (b) : concept:v2_buero_listen_1219 (AUS : la même réponse, rien de déposé)
  },
});

// ---- « Umbenennen ab Datum » : la Frist suit la tâche (Konzept-Rest B, D5, clé tagesbericht:fristen) ----
//  Renommer une tâche à partir d'un jour (stammOps.themaUmbenennen) clôt l'ancienne la veille et en ouvre une neuve
//  (nouvel id) : sans rien de plus, la Frist resterait sur l'ancienne. Après l'envoi accepté du renommage, la RÈGLE
//  active de l'ancienne est posée sur la neuve à partir de ce jour (la RPC existante tagesbericht_frist_schreiben,
//  leitung) ; l'ancienne règle et ses exécutions RESTENT (historique), ses échéances s'arrêtent avec la tâche.

/** Le report à faire après un renommage, ou null : seulement le renommage « daté » (deux ops : l'ancienne close la
 *  veille de `ab`, une neuve à `ab`) ; un renommage sur place (même id) garde sa Frist sans rien faire. */
export function fristUmzugPlan(ops, thema) {
  if (!Array.isArray(ops) || ops.length !== 2 || !thema || !thema.id) return null;
  const [alt, neu] = ops;
  if (!alt || !neu || alt.art !== "thema" || neu.art !== "thema" || alt.id !== thema.id || !neu.id || neu.id === thema.id) return null;
  const ab = fristTag(neu.gueltig_ab);
  if (!ab || neu.funktion_id !== thema.funktion_id || alt.gueltig_bis !== plusTage(ab, -1)) return null;
  return { alt: String(thema.id), neu: String(neu.id), ab };
}

/** Pose sur la tâche neuve la règle active de l'ancienne, à partir de max(`ab`, `heute`) (ou de son propre début,
 *  s'il est plus tard). → { uebertragen: false } (aucune règle), { uebertragen: true, regel }, ou { fehler, code } (jamais une
 *  exception). Rejouable : la même règle, le même jour, sur la même tâche = rendue telle quelle par le serveur. */
/** k97p R2 : le jour où la Frist reportée commence — `ab`, ou `heute` s'il est plus tard (un renommage daté dans le
 *  passé ne fait pas naître d'échéances « überfällig » sur la tâche neuve ; celles d'avant restent à l'ancienne). */
export function fristUmzugAb(ab, heute) {
  const a = fristTag(ab), h = fristTag(heute);
  return a && h && h > a ? h : a;
}

export async function fristUmziehen({ alt, neu, ab, heute } = {}, repo = fristenRepository) {
  const tag = fristUmzugAb(ab, heute);
  if (!alt || !neu || !tag) return { uebertragen: false };
  const regeln = await repo.regeln();
  if (istFehler(regeln)) return { fehler: regeln.fehler, code: regeln.code ?? null };
  const liste = Array.isArray(regeln) ? regeln : [];
  // k97p R1 : idempotent — la tâche neuve a déjà une règle (report fait, ou posée à la main) : rien n'est réécrit.
  const schon = liste.find((x) => x && x.thema_id === neu);
  if (schon) return schon.archiviert ? { uebertragen: false } : { uebertragen: true, regel: schon, schon: true };
  const r = liste.find((x) => x && x.thema_id === alt && !x.archiviert);
  if (!r) return { uebertragen: false };
  const gueltig_ab = fristTag(r.gueltig_ab) && fristTag(r.gueltig_ab) > tag ? fristTag(r.gueltig_ab) : tag;
  const neuR = await repo.schreiben({ frist: { thema_id: neu, regel: r.regel, gueltig_ab } });
  if (istFehler(neuR)) return { fehler: neuR.fehler, code: neuR.code ?? null };
  return { uebertragen: true, regel: neuR };
}

// ---- k97p R1 : « Frist erneut übertragen » ----
//  Si le second appel échoue (ou si l'onglet se ferme entre les deux), la tâche neuve reste sans Frist. L'état se lit
//  dans les données : la tâche qui la précède (même fonction, même place, close la veille de son début) a une règle
//  active, la neuve n'en a aucune. Tant que c'est vrai, l'éditeur offre de rejouer fristUmziehen (idempotent).

/** La tâche dont `thema` est le renommage daté (même fonction, même position, close la veille), ou null. */
export function fristVorgaenger(thema, themen) {
  const ab = thema && fristTag(thema.gueltig_ab);
  if (!ab || !thema.id || !Array.isArray(themen)) return null;
  const vortag = plusTage(ab, -1);
  return themen.find((v) => v && v.id && v.id !== thema.id && !v.archiviert && v.funktion_id === thema.funktion_id
    && v.position === thema.position && v.gueltig_bis === vortag) || null;
}

// ---- k97p R1' (suivi-1, 26.11) : le rappel s'éteint ----
//  tagesbericht_frist_regeln ne rend que les règles ACTIVES. Si la leitung retire exprès la Frist de la tâche neuve,
//  « rien sur la neuve, une règle active sur l'ancienne » redevient vrai pour toujours : le bouton revenait, et un clic
//  recréait la Frist retirée. Il ne s'offre donc que dans les FRIST_NACHHOLEN_TAGE jours qui suivent le début de la
//  tâche neuve (son gueltig_ab, le jour du renommage daté). Au-delà, la Frist se pose à la main dans l'éditeur, juste
//  au-dessus. Rien ne change côté serveur ni sous la clé AUS (FristStamm n'est monté que sous la clé).

/** Le nombre de jours, après le début de la tâche neuve, pendant lesquels « Frist erneut übertragen » s'offre. */
export const FRIST_NACHHOLEN_TAGE = 14;

/** Vrai si, le jour `heute`, la tâche neuve est encore dans sa fenêtre de rattrapage (début + FRIST_NACHHOLEN_TAGE inclus). */
export function fristNachholenOffen(thema, heute) {
  const ab = thema && fristTag(thema.gueltig_ab), h = fristTag(heute);
  return !!(ab && h && h <= plusTage(ab, FRIST_NACHHOLEN_TAGE));
}

/** Vrai tant que la Frist du prédécesseur n'est pas reportée (il a une règle active, la tâche neuve aucune), et
 *  seulement dans la fenêtre de rattrapage (k97p R1' : `heute` est exigé ; sans lui, jamais). */
export function fristNachzuholen(thema, vorgaenger, regeln, heute) {
  if (!thema || !thema.id || !vorgaenger || !Array.isArray(regeln)) return false;
  if (!fristNachholenOffen(thema, heute)) return false;
  if (regeln.some((r) => r && r.thema_id === thema.id)) return false;
  return regeln.some((r) => r && r.thema_id === vorgaenger.id && !r.archiviert);
}
