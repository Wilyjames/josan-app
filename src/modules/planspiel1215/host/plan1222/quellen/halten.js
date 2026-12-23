// ============================================================
//  C2-PLAN-QUELLEN · 22.12.2026 — LES LECTURES DU PLANSPIEL TIENNENT (clé fix:planspiel_quellen_halten_1222, AUS par défaut ;
//  fiche docs/schalter/fix-planspiel-quellen-halten-1222.md).
//  AVANT (host/quellen.js) : une lecture tombée valait null sans motif ni nouvel essai ; une seule lecture lente retenait toutes
//  les autres ; une relecture complète tombée remplaçait une bonne valeur par « nicht gelesen ».
//  AN, pour chaque source :
//   · au plus FRIST_MS d'attente ; la réponse qui arrive plus tard est quand même prise (nachreichen) ;
//   · un nouvel essai tout de suite après un échec passager, puis NACHLESEN_MS en arrière-plan, ville à l'écran seulement ;
//   · échec : la dernière valeur bonne de CE compte, CE profil, CE jour, avec SON heure (« gehalten »), jamais présentée comme fraîche ;
//   · un état avec motif : gelesen | leer | gehalten | teilweise | kein_recht | aus | nicht_gelesen.
//  Un refus de droit n'est ni réessayé ni couvert par une valeur gardée : elle est oubliée. Aucun droit élargi, aucune écriture,
//  aucune lecture neuve ; tout reste en mémoire de l'onglet. AUS : ce module n'est appelé par personne.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { leseFehlerFuer } from "../../../../../lib/leseFehler.js";
import { kontoAktuell } from "../../../../../lib/storage.js";
import { fristenWirkenAn } from "../../../../zwillingRegler/leitstand/schalter.js";

export const QUELLEN_HALTEN_SCHALTER = "fix:planspiel_quellen_halten_1222";
export function quellenHaltenAn(an = schalterAn) { try { return an(QUELLEN_HALTEN_SCHALTER) === true; } catch { return false; } }

export const FRIST_MS = 12000;
export const GLEICH_NOCHMAL_MS = 600;
export const NACHLESEN_MS = Object.freeze([5000, 20000, 60000, 180000]);
const SAMMELN_MS = 400;

/** Le mot allemand de chaque source (l'écran ne montre jamais une clé de code). */
export const QUELLE_NAME = Object.freeze({
  leitstand: "Leitstand mit Wochenplan", soll: "Soll der Leitung", regler: "Regler und Fristen", selbst: "Selbstständigkeit",
  autonomie: "Stufe je Signal", meinZwilling: "Mein Überblick", dossiers: "Laufende Dossiers", modelle: "Modelle der Abläufe",
  eskalation: "Eskalation", draehte: "Verbindungen", netzVerlauf: "Verlauf der Vernetzung", verteilung: "Verteilung der Aufgaben",
  ereignisStarts: "Automatisch gestartete Abläufe", katalog: "Katalog der Signale", verteilungLesung: "Verteilung je Profil",
  autopilotStufen: "Stufen des Autopiloten", baustellenNamen: "Baustellen der Stammdaten", innenStamm: "Mitarbeiter der Stammdaten", einstellenStamm: "Namen der Funktionen",
});
/** Les parties du Leitstand que la ville montre. `profile` : le profil qui les lit (leitstandLesen) ; `key` : leur clé du magasin. */
const LEITUNG = ["chefin", "master"];
export const LEITSTAND_TEILE = Object.freeze({
  weeks: { name: "Wochenplan", key: "plan:index" }, lnState: { name: "Leistungsnachweise", key: "state:ln" },
  istState: { name: "Freigabe der Stunden", key: "state:ist", profile: LEITUNG }, soll: { name: "Soll" }, historie: { name: "Verlauf der Wochen" },
  fristen: { name: "Fristen", an: () => { try { return fristenWirkenAn() === true; } catch { return false; } } }, lvMeldungen: { name: "Projekte und Leistungsverzeichnis", profile: [...LEITUNG, "projektmanager", "statistiker"] },
});

/** Des parties qui peuvent être absentes à bon droit (clé, profil) : signalées seulement si une valeur d'avant existe. */
const LEITSTAND_NEBEN = Object.freeze({ ersatz: "Ersatz für Ausfälle", vorausblick: "Vorausblick", kontoFehltMa: "Personen ohne Zugang", lnVersand: "Versand der Leistungsnachweise", messung: "Messungen" });
/** Les magasins du constat (daten.wahr), chacun lu à part. */
const WAHR = Object.freeze({ durch: "Durchführung", ist: "Erfasste Stunden", anwesen: "Anwesenheit", abschluss: "Monatsabschluss" });

/** Le motif d'un échec : { zustand, grund }. `kein_recht`, `aus`, `fehlt` ne se réessaient pas. */
export function motiv(r) {
  const code = String((r && (r.code || r.sqlstate)) || ""), text = String((r && (r.message || (typeof r.fehler === "string" ? r.fehler : ""))) || "");
  if ((r && r.nichtFreigegeben) || code === "42501" || code === "FREIGABE") return { zustand: "kein_recht", grund: "recht", nochmal: false };
  if (code === "55000") return { zustand: "aus", grund: "aus", nochmal: false };
  if (code === "42883" || code === "PGRST202" || code === "42P01" || code === "42703") return { zustand: "nicht_gelesen", grund: "fehlt", nochmal: false };
  if (code === "FRIST" || code === "57014" || /timeout|zeitüber/i.test(text)) return { zustand: "nicht_gelesen", grund: "langsam", nochmal: true };
  if (typeof navigator !== "undefined" && navigator.onLine === false) return { zustand: "nicht_gelesen", grund: "offline", nochmal: true };
  return { zustand: "nicht_gelesen", grund: "fehler", nochmal: true };
}
export const GRUND_TEXT = Object.freeze({
  recht: "Dein Profil darf diese Daten nicht lesen.", aus: "Diese Funktion ist ausgeschaltet.", fehlt: "Der Server kennt diese Abfrage nicht.",
  langsam: "Der Server hat nicht rechtzeitig geantwortet.", offline: "Keine Verbindung.", fehler: "Die Abfrage ist fehlgeschlagen.",
});

const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const laenge = (v, ...n) => { for (const k of n) if (istObj(v) && Array.isArray(v[k])) return v[k].length; return Array.isArray(v) ? v.length : null; };
/** Lue et vide : « noch nichts erfasst » (null = la source n'a pas de liste, rien à dire). */
const LEER = { soll: (v) => laenge(v, "soll") === 0, dossiers: (v) => laenge(v, "ketten") === 0, draehte: (v) => laenge(v, "zeilen") === 0,
  ereignisStarts: (v) => laenge(v, "starts") === 0, modelle: (v) => laenge(v) === 0, baustellenNamen: (v) => laenge(v) === 0, leitstand: (v) => laenge(v, "weeks") === 0 };

// ---------- mémoire de l'onglet : un seul compte, profil et jour à la fois ----------
let RAUM = "", PROFIL = null, HEUTE = "";
let GUT = new Map();        // nom → { wert, am }
let STAND = new Map();      // nom → état
let FRISCH = new Map();     // arrivées tardives, pas encore données à la ville
let ZEITEN = new Map();     // nom → minuterie de relecture
let NACHREICHEN = null, SAMMLER = null, SCHNAPP = Object.freeze([]);
const HOERER = new Set();
let PORTEN = null;
const porten = () => PORTEN || { konto: kontoAktuell, jetzt: () => new Date().toISOString(), warten: (ms) => new Promise((ok) => setTimeout(ok, ms)), planen: (f, ms) => setTimeout(f, ms), abbrechen: (t) => clearTimeout(t),
  da: () => typeof document !== "undefined" && !!document.querySelector(".ps1215 .pl-svg"), sichtbar: () => typeof document !== "undefined" && !document.hidden };
/** Bancs : les portes (partielles) ; null = les vraies. Oublie tout. */
export function _haltenBanc(p = null) { PORTEN = null; const echt = porten(); PORTEN = p ? { ...echt, ...p } : null; leeren(""); NACHREICHEN = null; }

function leeren(raum) {
  for (const t of ZEITEN.values()) porten().abbrechen(t);
  if (SAMMLER) porten().abbrechen(SAMMLER);
  SAMMLER = null; RAUM = raum; GUT = new Map(); STAND = new Map(); FRISCH = new Map(); ZEITEN = new Map(); melden();
}
function raumSetzen({ profil = null, heute = "" } = {}) {
  const k = (() => { try { return porten().konto(); } catch { return null; } })();
  const r = `${k || "-"}|${profil || "-"}|${heute}`;
  if (r !== RAUM) leeren(r);
  PROFIL = profil; HEUTE = heute;
  return r;
}
function melden() { SCHNAPP = Object.freeze([...STAND.values()]); for (const f of [...HOERER]) { try { f(); } catch { /* un écouteur n'en coupe pas un autre */ } } }
/** L'état de chaque source, pour la ville et l'état commun : [{ quelle, name, zustand, grund, gelesenAm, dauerMs, versuche, teile? }]. */
export const quellenStand = () => SCHNAPP;
export function quellenStandAbonnieren(f) { HOERER.add(f); return () => HOERER.delete(f); }
const setzen = (name, s) => { STAND.set(name, Object.freeze({ quelle: name, name: QUELLE_NAME[name] || "Weitere Daten", ...s })); melden(); };

/** Le Leitstand est un objet même quand ses parties sont tombées : une partie tombée garde la valeur d'avant ; rien n'est inventé.
 *  → { wert, teile: [{ teil, name, zustand: "gehalten" | "nicht_gelesen", gelesenAm }] } */
export function leitstandHalten(neu, alt, { profil = null, fehlerFuer = leseFehlerFuer } = {}) {
  const fehl = (k) => { try { return !!(k && fehlerFuer([k])); } catch { return false; } };
  const out = { ...neu }, teile = [], a = alt && istObj(alt.wert) ? alt.wert : null;
  for (const [teil, d] of Object.entries(LEITSTAND_TEILE)) {
    if (d.profile && !d.profile.includes(profil)) continue;
    if (d.an && !d.an()) continue;
    if (neu[teil] != null) {   // sGet rend la copie de l'appareil quand la lecture tombe : montrée, mais jamais datée d'aujourd'hui
      if (d.key && fehl(d.key)) teile.push({ teil, name: d.name, zustand: "gehalten", gelesenAm: (alt && alt.teileAm && alt.teileAm[teil]) || null });
      continue;
    }
    if (d.key && teil !== "weeks" && !fehl(d.key)) continue;   // clé lue et absente : rien d'écrit encore, pas un échec
    if (a && a[teil] != null) {
      out[teil] = a[teil];
      if (teil === "lvMeldungen") out.projekte = a.projekte;
      teile.push({ teil, name: d.name, zustand: "gehalten", gelesenAm: (alt.teileAm && alt.teileAm[teil]) || alt.am || null });
    } else teile.push({ teil, name: d.name, zustand: "nicht_gelesen", gelesenAm: null });
  }
  const seit = (t) => (alt && alt.teileAm && alt.teileAm[t]) || (alt && alt.am) || null;
  if (a) for (const [teil, name] of Object.entries(LEITSTAND_NEBEN)) if (neu[teil] == null && a[teil] != null) { out[teil] = a[teil]; teile.push({ teil, name, zustand: "gehalten", gelesenAm: seit(teil) }); }
  if (istObj(neu.wahr)) for (const [k, name] of Object.entries(WAHR)) {
    if (neu.wahr[k] != null || !a || !istObj(a.wahr) || a.wahr[k] == null) continue;
    out.wahr = { ...out.wahr, [k]: a.wahr[k] }; teile.push({ teil: `wahr.${k}`, name, zustand: "gehalten", gelesenAm: seit(`wahr.${k}`) });
  }
  // une semaine dont la lecture est tombée (wochenLesen la laisse de côté) : celle d'avant reste, jamais une semaine vide
  if (Array.isArray(neu.weeks) && a && Array.isArray(a.weeks)) {
    const da = new Set(neu.weeks.map((w) => w && w.tag));
    const dazu = a.weeks.filter((w) => w && w.tag && !da.has(w.tag) && fehl(`plan:week:${w.tag}`));
    if (dazu.length) { out.weeks = [...neu.weeks, ...dazu].sort((x, y) => String(x.monday).localeCompare(String(y.monday))); teile.push({ teil: "weeks", name: LEITSTAND_TEILE.weeks.name, zustand: "gehalten", gelesenAm: (alt.teileAm && alt.teileAm.weeks) || alt.am || null }); }
  }
  return { wert: out, teile };
}

const brauchbar = (r) => r != null && !(istObj(r) && (r.fehler || r.nichtFreigegeben));

/** Range un résultat bon → la valeur à donner. */
function gut(name, r, { beginn, versuche, profil }) {
  const am = porten().jetzt(), alt = GUT.get(name);
  const dauerMs = Math.max(0, Date.parse(am) - Date.parse(beginn)) || 0;
  if (name !== "leitstand") {
    GUT.set(name, { wert: r, am });
    const leer = (() => { try { return !!(LEER[name] && LEER[name](r)); } catch { return false; } })();
    setzen(name, { zustand: leer ? "leer" : "gelesen", grund: null, gelesenAm: am, dauerMs, versuche });
    return { wert: r, ganz: true };
  }
  const { wert, teile } = leitstandHalten(r, alt, { profil });
  const teileAm = {};
  for (const t of [...Object.keys(LEITSTAND_TEILE), ...Object.keys(LEITSTAND_NEBEN), ...Object.keys(WAHR).map((k) => `wahr.${k}`)]) { const g = teile.find((x) => x.teil === t); teileAm[t] = g ? g.gelesenAm : am; }
  GUT.set(name, { wert, am, teileAm });
  const leer = !teile.length && LEER.leitstand(wert);
  setzen(name, { zustand: teile.length ? "teilweise" : leer ? "leer" : "gelesen", grund: teile.length ? "fehler" : null, gelesenAm: am, dauerMs, versuche, ...(teile.length ? { teile: Object.freeze(teile) } : {}) });
  return { wert, ganz: !teile.length };
}

function nachlesenPlanen(name, f, o, stufe) {
  const P = porten(), raum = RAUM;
  if (stufe >= NACHLESEN_MS.length || ZEITEN.has(name)) return;
  ZEITEN.set(name, P.planen(async () => {
    ZEITEN.delete(name);
    if (raum !== RAUM || !P.da()) return;                                  // ville quittée : la prochaine ouverture relit tout
    if (!P.sichtbar()) { nachlesenPlanen(name, f, o, stufe); return; }     // onglet caché : même marche, plus tard
    const r = await einLauf(name, f, { ...o, versuche: 1, stufe });
    if (raum === RAUM && r.neu) reichen(name, r.wert);
  }, NACHLESEN_MS[stufe]));
}
function reichen(name, wert) {
  FRISCH.set(name, wert);
  if (!SAMMLER) SAMMLER = porten().planen(() => { SAMMLER = null; abgeben(); }, SAMMELN_MS);
}
function abgeben() {
  if (!NACHREICHEN || !FRISCH.size) return;
  const q = Object.fromEntries(FRISCH); FRISCH = new Map();
  Promise.resolve().then(() => NACHREICHEN(q)).catch(() => { /* ville quittée : la valeur reste gardée */ });
}
/** La ville dit comment recevoir une source arrivée après coup : f({ nom: valeur }). */
export function nachreichenSetzen(f) { NACHREICHEN = typeof f === "function" ? f : null; if (FRISCH.size && !SAMMLER) SAMMLER = porten().planen(() => { SAMMLER = null; abgeben(); }, SAMMELN_MS); }

/** Un passage : `versuche` essais, le délai, puis la valeur bonne, la valeur gardée ou null. → { wert, neu } */
async function einLauf(name, f, { profil = null, leer = null, versuche = 2, stufe = 0, frist = FRIST_MS } = {}) {
  const P = porten(), raum = RAUM, beginn = P.jetzt();
  const ueberholt = () => { const g = GUT.get(name); return !!g && g.am > beginn; };   // un passage parti après a déjà rendu une valeur
  let schluss = false;
  const arbeit = (async () => {
    let r = null;
    for (let i = 1; i <= versuche; i += 1) {
      if (i > 1) await P.warten(GLEICH_NOCHMAL_MS);
      try { r = await f(); } catch (e) { r = { fehler: true, code: (e && e.code) || "", message: e && e.message }; }
      if (name === "verteilung" && r && GUT.has(name) && GUT.get(name).wert === r) r = { fehler: true, code: "" };   // verteilungStand() rend le même objet quand sa lecture tombe
      if (brauchbar(r)) return { r, i };
      const m = r == null && typeof leer === "function" ? leer() : null;   // null voulu : droit absent, clé éteinte
      if (m) return { m, i };
      if (!motiv(r).nochmal) break;
    }
    return { m: motiv(r), i: versuche };
  })();
  const ende = (e) => {
    if (e.r != null) { const g = gut(name, e.r, { beginn, versuche: e.i, profil }); if (!g.ganz) nachlesenPlanen(name, f, { profil, leer, frist }, stufe + (versuche === 1 ? 1 : 0)); else if (ZEITEN.has(name)) { P.abbrechen(ZEITEN.get(name)); ZEITEN.delete(name); } return { wert: g.wert, neu: true }; }
    const m = e.m, halt = m.zustand === "kein_recht" || m.zustand === "aus" ? null : GUT.get(name) || null;
    if (!halt) GUT.delete(name);
    setzen(name, { zustand: halt ? "gehalten" : m.zustand, grund: m.grund, gelesenAm: halt ? halt.am : null, dauerMs: null, versuche: e.i });
    if (m.nochmal) nachlesenPlanen(name, f, { profil, leer, frist }, stufe + (versuche === 1 ? 1 : 0));
    return { wert: halt ? halt.wert : null, neu: false };
  };
  // la réponse d'après le délai : prise si aucune valeur plus récente n'est là
  const spaet = arbeit.then((e) => { if (!schluss || raum !== RAUM || ueberholt()) return; const x = ende(e); if (x.neu) reichen(name, x.wert); });
  spaet.catch(() => {});
  let uhr = null;
  const e = await Promise.race([arbeit, new Promise((ok) => { uhr = P.planen(() => ok(null), frist); })]);
  P.abbrechen(uhr);
  if (raum !== RAUM) return { wert: null, neu: false };                    // compte, profil ou jour changé en route : jamais montré
  if (e) return ueberholt() ? { wert: GUT.get(name).wert, neu: false } : ende(e);
  schluss = true;
  const halt = GUT.get(name) || null;
  if (!ueberholt()) { setzen(name, { zustand: halt ? "gehalten" : "nicht_gelesen", grund: "langsam", gelesenAm: halt ? halt.am : null, dauerMs: null, versuche: 1 }); nachlesenPlanen(name, f, { profil, leer, frist }, Math.max(1, stufe + 1)); }   // jamais de réponse du tout : relire quand même
  return { wert: halt ? halt.wert : null, neu: false };
}

/** Lire une source. `f` : la lecture existante ; `leer()` : { zustand, grund } quand null est voulu. → la valeur, la valeur gardée, ou null. */
export async function haltenLesen(name, f, { profil = PROFIL, heute = HEUTE, leer = null, frist = 0 } = {}) {   // sans profil : celui de la dernière lecture
  raumSetzen({ profil, heute });
  const r = await einLauf(name, f, { profil, leer, ...(frist ? { frist } : {}) });
  return r.wert;
}
/** La table des lecteurs de l'hôte (host/quellen.js LESER) : mêmes noms, mêmes arguments. Clé AUS : la lecture d'hier, telle quelle.
 *  `warum(name, profil)` : le motif d'un null voulu. Ainsi l'ouverture, le pouls et le filet de 60 s tiennent tous de la même façon. */
export function haltendeLeser(leser, warum = () => null, an = quellenHaltenAn) {
  return Object.freeze(Object.fromEntries(Object.entries(leser).map(([n, f]) => [n, (o = {}) => (an() ? haltenLesen(n, () => f(o), { ...o, leer: () => warum(n, o.profil) }) : f(o))])));
}
