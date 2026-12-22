// ============================================================
//  C2-NICHT-GELESEN P12 · 22.12.2026 — L'HÔTE de « Worauf beruht das? », « Was war wann bekannt? » et « Zwei Stände » dans la ville
//  (clé fix:planspiel_herkunft_1222, AUS ; agit avec fix:planspiel_plan_stand_1222 et planspiel:innen_modell_1222). AU-5.3, AU-9.1, AU-10.C10.
//  LECTURE SEULE :
//   · le Verlauf de l'app (lib/verlauf.js#verlaufListe, domaines durchfuehrung et ln, 14 jours) : qui a changé quel état, quand, avec l'état
//     d'avant. Jamais un nom, un motif, un commentaire ni un fichier. Journal éteint ou illisible → « nicht gelesen » ;
//   · state:elkontrolle : l'heure de la Prüfung de l'Einsatzleitung ;
//   · l'état des sources d'un bâtiment, GARDÉ EN MÉMOIRE de l'onglet : depuis quand une source manque, le dernier état lu avec elle, et ce qui
//     a changé quand elle revient. Rien n'est enregistré ; un autre compte ou un autre profil efface tout.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoTag } from "../lesen/innen/_innen.js";
import { kwGrenzen } from "../lesen/innen/kw.js";
import { uhrText, ergebnisSorten } from "../lesen/innen/modell1222/domaenen/_herkunft1222.js";
import { ZUSTAND_WORT } from "../lesen/innen/modell1222/_vertrag.js";

export const HERKUNFT_SCHALTER = "fix:planspiel_herkunft_1222";
export const herkunftAn = (an = schalterAn) => { try { return an(HERKUNFT_SCHALTER) === true; } catch { return false; } };
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const t = (v) => (v == null ? "" : String(v).trim());
const zeit = (v) => { const ms = Date.parse(t(v)); return Number.isFinite(ms) ? new Date(ms).toISOString() : null; };

const LN_ST = { hochgeladen: "eingereicht", digital: "eingereicht", geprueft: "angenommen", whatsapp: "angenommen", excel: "angenommen", abgelehnt: "abgelehnt" };
const LN_TAT = { ln_eingereicht: "eingereicht", ln_korrigiert: "eingereicht", ln_hochgeladen: "eingereicht", ln_akzeptiert: "angenommen", ln_erhalten: "angenommen", ln_abgelehnt: "abgelehnt", ln_akzeptanz_zurueckgenommen: "zurueck", ln_entfernt: "fehlt" };
const LN_MIT_VORHER = new Set(["ln_eingereicht", "ln_korrigiert", "ln_entfernt"]);   // les autres gestes n'écrivent pas l'état d'avant
const DURCH = new Set(["offen", "durchgefuehrt", "nicht_durchgefuehrt"]), KONTROLLE = new Set(["offen", "bestaetigt", "abgeschlossen"]);
const refObj = (r) => { if (istObj(r)) return r; try { const o = JSON.parse(t(r)); return istObj(o) ? o : null; } catch { return null; } };

/** PUR : les entrées du Verlauf → [{ montag, bi, d, pi, art, am, alt, neu }] ; ce qui n'est pas un état d'une Schicht de ces semaines sort. */
export function verlaufFlach(weeks, eintraege) {
  if (!Array.isArray(weeks) || !Array.isArray(eintraege)) return null;
  const montage = new Map(weeks.map((w) => [t(w && w.tag), (istObj(w) && (kwGrenzen(isoTag(w.monday)) || {}).von) || null]).filter(([k, m]) => k && m));
  const aus = [], vu = new Set();
  for (const e of eintraege) {
    const am = istObj(e) ? zeit(e.ts) : null; if (!am) continue;
    if (e.id != null) { if (vu.has(e.id)) continue; vu.add(e.id); }
    const alt = t(e.vorher) || null, neu = t(e.nachher) || null;
    if (LN_TAT[e.aktion]) {
      const m = /^(.*)\|(\d+)\|([0-6])$/.exec(t(e.ref)), montag = m ? montage.get(m[1]) : null;
      if (montag) aus.push({ montag, bi: +m[2], d: +m[3], pi: null, art: "ln", am, alt: LN_MIT_VORHER.has(e.aktion) ? (alt ? LN_ST[alt] || null : "fehlt") : null, neu: LN_TAT[e.aktion] });
      continue;
    }
    const r = refObj(e.ref), montag = r ? montage.get(t(r.tag)) : null; if (!montag) continue;
    const s = /^b(\d+):t([0-6]):p(\d+)$/.exec(t(r.schichtKey));
    if (s && DURCH.has(neu)) aus.push({ montag, bi: +s[1], d: +s[2], pi: +s[3], art: "durch", am, alt: DURCH.has(alt) ? alt : null, neu });
    else if (!s && KONTROLLE.has(neu) && /^\d+$/.test(t(r.bi)) && /^[0-6]$/.test(t(r.d)) && /^(kontrolle|korrektur)_/.test(t(e.aktion))) aus.push({ montag, bi: +r.bi, d: +r.d, pi: null, art: "kontrolle", am, alt: KONTROLLE.has(alt) ? alt : null, neu });
  }
  return aus;
}
/** PUR : state:elkontrolle → [{ montag, bi, d, am }] ; null si pas lu. */
export function kontrolleFlach(weeks, roh) {
  if (!Array.isArray(weeks) || !istObj(roh)) return null;
  const montage = new Map(weeks.map((w) => [t(w && w.tag), (istObj(w) && (kwGrenzen(isoTag(w.monday)) || {}).von) || null]));
  return Object.entries(roh).map(([k, r]) => { const m = /^(.*)\|(\d+)\|([0-6])$/.exec(k), montag = m && montage.get(m[1]); return montag && istObj(r) && /^(bestaetigt|abgeschlossen)$/.test(t(r.status)) ? { montag, bi: +m[2], d: +m[3], am: zeit(r.ts) } : null; }).filter(Boolean);
}

const kv = (key) => import("../../../lib/storage.js").then((m) => m.sGetStand(key, {})).then((r) => (istObj(r) && !r.gefallen ? r.wert : null)).catch(() => null);
/** Les lectures, injectables (les bancs ne touchent jamais la base). */
export const HERKUNFT_LESEN = Object.freeze({
  verlauf: async ({ ln }) => {
    const [{ verlaufListe }, { verlaufGanzAus }, { liveGrenze }] = await Promise.all([import("../../../lib/verlauf.js"), import("../../../lib/verlaufGanzAus.js"), import("../../../lib/verlaufTabelle.js")]);
    if (verlaufGanzAus()) return null;
    const l = await Promise.all(["durchfuehrung", ...(ln ? ["ln"] : [])].map((d) => verlaufListe(d)));
    if (!l.every(Array.isArray)) return null;
    return { eintraege: l.flat(), ab: liveGrenze(), unvollstaendig: l.some((x) => x.unvollstaendig) };
  },
  kontrolle: () => kv("state:elkontrolle"),
});
const FRIST_MS = 60_000; let VOLL = null;   // un journal lu sert tous les bâtiments ouverts dans la minute
export function _herkunftBanc() { VOLL = null; STAND = new Map(); RAUM = ""; }

/** Les sources de P12, à poser dans `planStand1222.herkunft` ; null si la clé est AUS. */
export async function herkunftQuellen(weeks, { rechte = null, an = schalterAn, lesen = HERKUNFT_LESEN, jetzt = Date.now } = {}) {
  if (!herkunftAn(an)) return null;
  const R = Array.isArray(rechte) ? rechte : [], ln = R.includes("ln"), sicher = (f) => Promise.resolve().then(f).then((v) => v || null, () => null);
  if (!VOLL || VOLL.lesen !== lesen || VOLL.ln !== ln || jetzt() - VOLL.am > FRIST_MS) VOLL = { lesen, ln, am: jetzt(), p: sicher(() => lesen.verlauf({ ln })) };
  const meins = VOLL, [v, k] = await Promise.all([meins.p, sicher(() => lesen.kontrolle())]);
  if (!v && VOLL === meins) VOLL = null;   // une lecture tombée n'est pas gardée
  const eintraege = v ? verlaufFlach(weeks, v.eintraege) : null;
  return { verlauf: eintraege ? { eintraege, ab: v.ab || null, unvollstaendig: v.unvollstaendig === true } : null, kontrolle: kontrolleFlach(weeks, k) };
}

// ---------- une source tombe, puis revient ----------
let STAND = new Map(), RAUM = "";
const MAX = 40;
const wortVon = (x) => t(typeof x === "string" ? x : istObj(x) ? x.name : "");
const lage = (o) => [ZUSTAND_WORT[o.zustand], t(o.grund).replace(/\.$/, "")].filter(Boolean).join(": ");

/**
 * Le bâtiment `M` avec l'état de ses sources. Une source qui manque depuis une lecture : « Unvollständig seit … », et le dernier état lu avec
 * elle. Quand elle revient, tout est déjà recalculé par la lecture ; les objets changés montrent « Zwei Stände », l'ancien et le nouveau.
 * `gehalten` = { mot: iso } : les sources dont l'app montre encore la dernière valeur bonne (fix:planspiel_innen_grund_1222).
 */
export function quellenStandDazu(schluessel, M, { raum = "", an = schalterAn, jetzt = () => new Date().toISOString(), gehalten = {} } = {}) {
  if (!herkunftAn(an) || !istObj(M) || M.verweigert || !Array.isArray(M.objekte)) return M;
  if (raum !== RAUM) { RAUM = raum; STAND = new Map(); }
  const am = jetzt(), alt = STAND.get(schluessel) || null, fehlt = new Set((M.nichtGelesen || []).map(wortVon).filter(Boolean));
  for (const w of Object.keys(gehalten)) fehlt.add(w);
  const objekte = new Map(M.objekte.map((o) => [o.id, { name: o.name, lage: lage(o) }]));
  const ausfall = new Map(alt ? alt.ausfall : []), staende = new Map(alt ? alt.staende : []), zurueck = [...(alt ? alt.zurueck : [])];
  for (const w of fehlt) if (!ausfall.has(w)) ausfall.set(w, alt ? { seit: am, vorher: alt } : { seit: am, vorher: null });
  for (const [w, a] of [...ausfall]) if (!fehlt.has(w)) {
    ausfall.delete(w);
    const v = a.vorher; let n = 0;
    if (v) for (const [id, o] of objekte) { const x = v.objekte.get(id); if (x && x.lage !== o.lage) { n += 1; staende.set(id, { name: w, zeilen: [`Stand ${uhrText(v.am)}, vor dem Ausfall: ${x.lage}`, `Stand ${uhrText(am)}, neu berechnet: ${o.lage}`] }); } }
    zurueck.push(`${w}: seit ${uhrText(am)} wieder gelesen, alles neu berechnet.${v ? ` ${n ? `${n} ${n === 1 ? "Eintrag hat" : "Einträge haben"} sich gegenüber dem Stand ${uhrText(v.am)} geändert` : `Nichts hat sich gegenüber dem Stand ${uhrText(v.am)} geändert`}.` : ""}`);
  }
  STAND.delete(schluessel);
  // la version gardée comme « avant » est toujours celle lue AVEC la source : `vorher` ne garde pas sa propre histoire
  STAND.set(schluessel, { am, objekte, ausfall: [...ausfall].map(([w, a]) => [w, { seit: a.seit, vorher: a.vorher ? { am: a.vorher.am, objekte: a.vorher.objekte } : null }]), staende: [...staende], zurueck: zurueck.slice(-3) });
  if (STAND.size > MAX) STAND.delete(STAND.keys().next().value);
  const saetze = [...ausfall].map(([w, a]) => (gehalten[w] ? `Unvollständig: ${w}, Stand ${uhrText(gehalten[w])}; neu lesen ging nicht.` : a.vorher ? `Unvollständig seit ${uhrText(a.seit)}: ${w} nicht gelesen. Letzter Stand damit: ${uhrText(a.vorher.am)}.` : `Unvollständig, Stand ${uhrText(am)}: ${w} nicht gelesen.`));
  return { ...M, hinweise: [...(M.hinweise || []), ...saetze, ...zurueck.slice(-3)],
    objekte: M.objekte.map((o) => { const x = ergebnisSorten(o), z = staende.get(o.id); return z ? { ...x, staende: [z] } : x; }) };
}
