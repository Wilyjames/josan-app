// ============================================================
//  Notifications — logique pure (PLAN-V2 §5, cloche unifiée).
//  Fonctions testables sans React : regroupement « Zu erledigen »
//  vs « Infos », tri par deadline, filtre de période, compteur
//  non-lu, temps relatifs et adaptation des Hinweise KV v1.
//
//  Forme d'une notification (superset de la table P2 `notifications`) :
//    { id, typ, prioritaet: 'info'|'wichtig'|'kritisch', titel, text,
//      created_at, gelesen_am, bestaetigt_am,
//      deadline (optionnel, démo/erinnerungen),
//      ziel (optionnel : { view, wi } côté Dispo · { tab } côté MA
//            · { route } quand un module v2 existera) }
// ============================================================
import { tt } from "../../i18n.js";

export const PRIO_RANG = { kritisch: 0, wichtig: 1, info: 2 };

/** Routage strict par profil (Wortlaut 17.07, commit 4a23046) :
 *  une notification d'un domaine (Tankbelege→kraftstoff, LN→lnb,
 *  Lohn→lohn, …) porte `an:'dispo:<drole>'` et n'est délivrée QU'À
 *  ce profil — jamais en diffusion générale à tous les Dispo.
 *  `an:'dispo'` reste réservé au tronc commun (planning, urgences).
 *  Côté MA : 'ma:*' = tous les Mitarbeiter, 'ma:<id>' = ciblé. */
export function passtZuWho(n, who) {
  if (!n || !who) return false;
  if (who.art === "dispo")
    return n.an === "dispo" || n.an === "dispo:" + (who.drole || "");
  return n.an === "ma:*" || n.an === "ma:" + who.id;
}

/** « À traiter » : kritisch tant que l'accusé bestaetigt_am manque (§5),
 *  wichtig tant que non lue. Les 'info' ne bloquent jamais. */
export function istOffen(n) {
  if (!n) return false;
  if (n.prioritaet === "kritisch") return !n.bestaetigt_am;
  if (n.prioritaet === "wichtig") return !n.gelesen_am;
  return false;
}

/** Tri de « Zu erledigen » : deadline la plus proche d'abord (sans deadline
 *  en dernier), puis priorité (kritisch avant wichtig), puis plus récent. */
export function vergleicheZuErledigen(a, b) {
  const da = a.deadline || null, db = b.deadline || null;
  if (da && db && da !== db) return da < db ? -1 : 1;
  if (da && !db) return -1;
  if (!da && db) return 1;
  const pa = PRIO_RANG[a.prioritaet] ?? 9, pb = PRIO_RANG[b.prioritaet] ?? 9;
  if (pa !== pb) return pa - pb;
  return String(b.created_at || "").localeCompare(String(a.created_at || ""));
}

/** Regroupe la liste en { zuErledigen, infos } — sections de la cloche (§5). */
export function gruppiere(list) {
  const zuErledigen = [], infos = [];
  for (const n of list || []) (istOffen(n) ? zuErledigen : infos).push(n);
  zuErledigen.sort(vergleicheZuErledigen);
  infos.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")));
  return { zuErledigen, infos };
}

/** Filtre Tag/Woche/Monat/alle sur created_at.
 *  'tag' = même jour calendaire ; 'woche' = 7 derniers jours glissants ;
 *  'monat' = 31 derniers jours glissants ; 'alle' (défaut) = tout. */
export function filterePeriode(list, periode, now = new Date()) {
  const L = list || [];
  if (!periode || periode === "alle") return L;
  const t = now instanceof Date ? now : new Date(now);
  return L.filter((n) => {
    if (!n.created_at) return true; // sans date : jamais masquée (Hinweis KV)
    const d = new Date(n.created_at);
    if (isNaN(d)) return true;
    if (periode === "tag") return d.toDateString() === t.toDateString();
    const alterMs = t - d;
    if (periode === "woche") return alterMs <= 7 * 86400000;
    if (periode === "monat") return alterMs <= 31 * 86400000;
    return true;
  });
}

/** Badge de la cloche : non-lues + kritisch sans accusé. */
export function zaehleUngelesen(list) {
  return (list || []).filter(
    (n) => !n.gelesen_am || (n.prioritaet === "kritisch" && !n.bestaetigt_am)
  ).length;
}

/** Temps relatif compact : « Jetzt », « 5 Min. », « 3 Std. », « 2 Tg. », « 12.07. » */
export function relZeit(ts, now = new Date()) {
  if (!ts) return "";
  const d = new Date(ts);
  if (isNaN(d)) return "";
  const t = now instanceof Date ? now : new Date(now);
  const s = Math.max(0, (t - d) / 1000);
  if (s < 60) return tt("Jetzt");
  if (s < 3600) return `${Math.floor(s / 60)} Min.`;
  if (s < 86400) return `${Math.floor(s / 3600)} Std.`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} Tg.`;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
}

/** Échéance relative : { ueber: bool, text } — « 6 Std. » restantes,
 *  ou « überfällig » (traduit) quand la deadline est passée. */
export function relFrist(deadline, now = new Date()) {
  if (!deadline) return null;
  const d = new Date(deadline);
  if (isNaN(d)) return null;
  const t = now instanceof Date ? now : new Date(now);
  const s = (d - t) / 1000;
  if (s <= 0) return { ueber: true, text: tt("überfällig") };
  if (s < 3600) return { ueber: false, text: `${Math.max(1, Math.floor(s / 60))} Min.` };
  if (s < 86400) return { ueber: false, text: `${Math.floor(s / 3600)} Std.` };
  return { ueber: false, text: `${Math.floor(s / 86400)} Tg.` };
}

// ------------------------------------------------------------
//  Adapter KV v1 : state:hinweise (clé "wi_block" → texte libre)
//  devient une liste de notifications 'info' EN LECTURE SEULE —
//  la donnée d'origine n'est jamais modifiée (aucune perte).
// ------------------------------------------------------------
export function hinweiseZuNotifications(hinweise, weeks) {
  const out = [];
  for (const [key, text] of Object.entries(hinweise || {})) {
    const txt = String(text || "").trim();
    if (!txt) continue;
    const [wi, block] = key.split("_").map(Number);
    if (!Number.isInteger(wi) || !Number.isInteger(block)) continue;
    const w = weeks && weeks[wi];
    const b = w && w.blocks && w.blocks[block];
    const name = b ? ((b.titles || []).find(Boolean) || b.addr || `#${block + 1}`) : `#${block + 1}`;
    out.push({
      id: "hinweis:" + key,
      typ: "baustellen_hinweis",
      prioritaet: "info",
      titel: "Baustellen-Hinweis",
      text: `${name} — ${txt}`,
      created_at: (w && w.monday) || null,
      gelesen_am: null,
      bestaetigt_am: null,
      ziel: { view: "plan", wi },
    });
  }
  // Semaine la plus récente d'abord, puis ordre des blocs.
  out.sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || ""))
    || String(a.id).localeCompare(String(b.id)));
  return out;
}

/** Applique un journal de statut { [id]: { g: iso, b: iso } } (lu/accusé,
 *  stocké à part en KV) sur une liste de notifications dérivées. */
export function wendeStatusAn(list, status) {
  const S = status || {};
  return (list || []).map((n) => {
    const s = S[n.id];
    return s ? { ...n, gelesen_am: s.g || n.gelesen_am, bestaetigt_am: s.b || n.bestaetigt_am } : n;
  });
}
