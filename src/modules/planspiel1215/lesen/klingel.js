// ============================================================
//  JUMEAU LIVE 1218 · E2 — LECTEUR PUR « klingel » : une sonnette de l'app → son domaine → la lecture du Planspiel à relire.
//  (étude V2·3 §D.2 couche 1, §D.3 [P], §E2 ; concept V2 CV:189 « signal de rafraîchissement entre postes », CV:1244 « ne
//  recalculer que les objets potentiellement modifiés », CV:958 la ville ne produit aucun fait : elle relit.)
//  Entrée : quellen.klingeln = [{ quelle, schluessel? }] — quelle ∈
//   · "app_state" : le canal app_state_rt (window.storage.subscribe) a dit « la clé `schluessel` a changé » (sans la valeur) ;
//   · "zwilling"  : le Broadcast privé « zwilling » (une table du Zwilling a été écrite ; le signal ne dit pas laquelle) ;
//   · "zustand"   : le magasin « Ein Zustand » déjà relu par la coque (aucune lecture de plus) ;
//   · "rechte"    : les droits ont changé (rechte_rt) ;
//   · "wieder"    : le canal est revenu après une coupure (posé par host/puls.js) → tout relire une fois.
//  Sortie : { stand, eintraege: [{ quelle, schluessel, domaene, leser }], leser: [noms LESER à relire], alles, nichtGemessen }.
//  Le domaine d'une clé est TIRÉ du registre des sources de l'app (src/data/quellenRegister.js : « kv:<clé> » de chaque
//  domaine), jamais d'une liste écrite ici ; les seules clés nommées ici sont celles que les lectures du Planspiel lisent
//  elles-mêmes (state:ketten + state:koordination : ablaufGesten.liste ; state:ist, state:statistik_befunde,
//  state:koordination : leitstandLesen, zwillingRegler/leitstand/laden.js). Paie (domaine « lohn ») : retirée, jamais relue,
//  jamais montrée. Clé inconnue du registre : domaine « sonstiges », aucune relecture (rien n'est deviné).
//  Pur : ni React, ni réseau, ni horloge (l'heure arrive en entrée).
// ============================================================
import { QUELLEN_REGISTER } from "../../../data/quellenRegister.js";

/** Les lectures du Planspiel (host/quellen.js LESER) que chaque domaine du registre nourrit. Un domaine absent : aucune. */
export const DOMAENE_LESER = Object.freeze({
  planung: ["leitstand"],      // plan:week:<tag>, plan:index → leitstandLesen (semaines)
  ln: ["leitstand"],           // state:ln → leitstandLesen
  antraege: ["leitstand"],     // state:sonstige_antraege → leitstandLesen (uebersicht, Lohn/GF) — jamais un motif
  ketten: ["dossiers"],        // state:ketten → ablaufGesten.liste()
  koordination: ["dossiers", "leitstand"],   // state:koordination → ablaufGesten.liste() et leitstandLesen (GF, Teamleitung)
  leitstand: ["leitstand"],    // state:ist, state:statistik_befunde → leitstandLesen
});
/** Les clés que les lectures du Planspiel lisent elles-mêmes, hors registre (preuve : en-tête). */
const EIGENE = Object.freeze({ "state:ketten": "ketten", "state:koordination": "koordination", "state:ist": "leitstand", "state:statistik_befunde": "leitstand" });
/** fix:planspiel_klingel_1222 (22.12, banc du lundi 05:40) : ce qui change l'ÉTAT d'une Schicht sans toucher au plan (absence, réponse, refus, constat,
 *  disponibilité, pièce, véhicule, lit, matériel, trajet). Sans elles, la ville gardait l'ancienne situation et avançait quand même son « Stand ». */
export const LAGE_SCHLUESSEL = Object.freeze(["state:antraege", "state:conf", "state:conf2", "state:wa", "state:durchfuehrung", "state:anwesen", "state:monatsabschluss", "state:verf", "state:qualis",
  "state:verwaltung", "app:stammdaten", "state:projekte", "state:fuhrpark", "state:unterkunft", "state:material", "state:fahrgemeinschaft", "state:fahrgemeinschaften"]);
/** Le Broadcast « zwilling » ne dit pas quelle table : on relit les lectures du Zwilling (RPC zwilling_*, host/quellen.js) et le
 *  Leitstand (il lit le Soll et les Fristen). Rien d'autre. */
export const ZWILLING_LESER = Object.freeze(["soll", "regler", "selbst", "autonomie", "meinZwilling", "katalog", "verteilung", "leitstand", "autopilotStufen"]);

const muster = (k) => new RegExp(`^${k.split(/<[^>]+>/).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".+")}${/:$/.test(k) ? ".*" : ""}$`);
/** Le registre lu une fois : [{ domaene, re }] (seules les clés « kv:x:y » ; « kv:client/fehler » n'est pas une clé). */
export function registerMuster(register = QUELLEN_REGISTER) {
  const out = [];
  const lauf = (o, d) => { if (!o || typeof o !== "object") return; for (const v of Object.values(o)) { if (typeof v === "string") { for (const m of v.matchAll(/kv:([A-Za-z_][\w:<>.-]*)/g)) if (m[1].includes(":")) out.push({ domaene: d, schluessel: m[1], re: muster(m[1]) }); } else lauf(v, d); } };
  for (const [d, v] of Object.entries(register || {})) lauf(v, d);
  const gesehen = new Set();
  return out.filter((x) => { const k = `${x.domaene}|${x.schluessel}`; if (gesehen.has(k)) return false; gesehen.add(k); return true; });
}
let MUSTER = null;
const alleMuster = () => (MUSTER = MUSTER || registerMuster());

/** Le domaine d'une clé app_state : d'abord les clés lues par le Planspiel, puis le registre ; sinon « sonstiges ». */
export function domaeneVon(schluessel, liste = alleMuster()) {
  const k = String(schluessel || "");
  if (!k) return "sonstiges";
  if (EIGENE[k]) return EIGENE[k];
  const t = liste.find((x) => x.re.test(k));
  return t ? t.domaene : "sonstiges";
}
const istLohn = (d, k) => /^lohn/i.test(String(d || "")) || /(^|:)lohn/i.test(String(k || ""));

export function lesenKlingel(quellen = {}, { profil = null, heute = "", lage = false } = {}) {   // eslint-disable-line no-unused-vars
  const roh = quellen && Array.isArray(quellen.klingeln) ? quellen.klingeln : null;
  if (!roh) return { stand: "nicht gelesen", eintraege: [], leser: [], alles: false, nichtGemessen: ["klingeln"] };
  const eintraege = [];
  let alles = false;
  const leser = new Set();
  for (const b of roh) {
    if (!b || typeof b !== "object") continue;
    if (b.quelle === "rechte") { alles = true; eintraege.push({ quelle: "rechte", schluessel: null, domaene: "rechte", leser: [] }); continue; }
    // le canal revient après une coupure : ce qui a été écrit pendant le trou n'a sonné nulle part → tout relire, une fois (§D.6)
    if (b.quelle === "wieder") { alles = true; eintraege.push({ quelle: "wieder", schluessel: null, domaene: "verbindung", leser: [] }); continue; }
    if (b.quelle === "zwilling") { ZWILLING_LESER.forEach((n) => leser.add(n)); eintraege.push({ quelle: "zwilling", schluessel: null, domaene: "zwilling", leser: [...ZWILLING_LESER] }); continue; }
    if (b.quelle === "zustand") { eintraege.push({ quelle: "zustand", schluessel: null, domaene: "zwilling", leser: [] }); continue; }
    if (b.quelle !== "app_state") continue;
    const d = domaeneVon(b.schluessel);
    if (istLohn(d, b.schluessel)) continue;   // paie : jamais relue, jamais montrée
    const l = DOMAENE_LESER[d] || (lage && LAGE_SCHLUESSEL.includes(String(b.schluessel)) ? ["leitstand"] : []);
    l.forEach((n) => leser.add(n));
    eintraege.push({ quelle: "app_state", schluessel: String(b.schluessel), domaene: d, leser: [...l] });
  }
  return { stand: "ok", eintraege, leser: [...leser], alles, nichtGemessen: [] };
}

// ---------- le bandeau « Live » (CV:931 lecture datée, CV:953 hors ligne = dernière valeur datée, CV:1403 jamais la couleur seule) ----------
const UHR = (() => { try { return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); } catch { return null; } })();
/** hh:mm à Berlin d'un instant ISO ; null si illisible (jamais une heure inventée). */
export function uhrzeitBerlin(iso) {
  if (!iso || !UHR) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : UHR.format(d);
}
const stand = (iso) => `Stand ${uhrzeitBerlin(iso) || "nicht gelesen"}`;
/**
 * L'état du pouls, pour le bandeau. `online` : navigator.onLine (false = hors ligne ; null = inconnu) ; `kanal` :
 * kanalZustand("app_state_rt") ({ status, seit } ou null) ; `gelesenAm` : l'heure ISO de la dernière lecture réussie.
 * → { art: "live" | "unterbrochen" | "offline" | "unbekannt", wort, text }
 */
export function liveZustand({ online = null, kanal = null, gelesenAm = null } = {}) {
  if (online === false) return { art: "offline", wort: "Offline", text: `Offline · ${stand(gelesenAm)}` };
  const st = kanal && kanal.status ? String(kanal.status) : null;
  if (st === "SUBSCRIBED") return { art: "live", wort: "Live", text: `Live · ${stand(gelesenAm)}` };
  if (!st) return { art: "unbekannt", wort: "Live", text: `Live: nicht gemessen · ${stand(gelesenAm)}` };
  return { art: "unterbrochen", wort: "Live unterbrochen", text: `Live unterbrochen seit ${uhrzeitBerlin(kanal.seit) || "nicht gelesen"} · ${stand(gelesenAm)}` };
}
