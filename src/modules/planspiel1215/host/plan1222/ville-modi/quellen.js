// ============================================================
//  PLANSPIEL 1222 · K12 ville-modi · quellen.js — ce que la ville a DÉJÀ lu, dans la forme de modell.js.
//  Einsatzzusagen : la règle de P1 (host/engagement1221.js, lesen/engagement1221.js) sur toutes les semaines lues par le Leitstand
//  (app._q.leitstand.weeks) ; hors « Jetzt », la seule semaine du Zeitregler. Ausfallpunkte, Fahrten : v2/ansicht/zwilling/reel.js
//  sur le plan déposé par l'app (appStand), avec son filtre de droits ; Fristen : zwilling_buero_offen_lesen, la lecture de l'écran
//  Zwilling, par la porte du Leitstand. Aucune écriture, aucun montant, aucune paie.
// ============================================================
import { dayDate, isoDay } from "../../../../../lib/dates.js";
import { ansichtenVon, ALLE_PROFILE } from "../../../../../lib/roles.js";
import { ketteAus } from "../../quellenLeser.js";
import { engagementQuellen } from "../../engagement1221.js";
import { engagementsAus } from "../../../lesen/engagement1221.js";

const obj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const montagVon = (w) => { const d = w && w.monday ? dayDate(w.monday, 0) : null; return d ? isoDay(d) : ""; };
const plusTag = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagDes = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };

/** Les semaines à lire : hors « Jetzt » celle du Zeitregler ; sinon la précédente, la courante et les suivantes sans trou. */
export function wochenWahl(weeks, heute, zeit = null) {
  const da = new Set((Array.isArray(weeks) ? weeks : []).map(montagVon).filter(Boolean));
  if (zeit && zeit.jetzt === false) return zeit.montag && da.has(zeit.montag) ? { montage: [zeit.montag], von: zeit.montag, bis: plusTag(zeit.montag, 6) } : { montage: [], von: null, bis: null };
  const m0 = montagDes(heute); if (!da.has(m0)) return { montage: [], von: null, bis: null };
  const L = [m0]; for (let m = plusTag(m0, 7); da.has(m); m = plusTag(m, 7)) L.push(m);
  if (da.has(plusTag(m0, -7))) L.unshift(plusTag(m0, -7));
  return { montage: L, von: L[0], bis: plusTag(L[L.length - 1], 6) };
}

/** Le jour d'une semaine lue → ses Einsatzzusagen (la fenêtre de la chaîne est remplacée par la semaine entière). */
export function zusagenDerWoche(leitstand, heute, montag, { kette = ketteAus, quellen = engagementQuellen } = {}) {
  const q = quellen(leitstand, heute, { kette: (d, h) => { const r = kette(d, h) || {}; return { ...r, fenster: { montag, bis: null } }; } });
  return q ? engagementsAus(q.schichten, { heute }) : [];
}

/** Nom → id de la maison de la Baustelle dans la ville (lesen/baustellen.js). */
export function bauIds(baustellen) {
  const out = {};
  for (const w of (baustellen && baustellen.wochen) || []) for (const b of [...(w.mit || []), ...(w.ohne || [])]) if (b && b.name && b.id) out[b.name] = b.id;
  return out;
}

/** Ce profil ouvre-t-il cet écran ? Un écran hors des listes de rôles (posé par sa propre clé) : la coque en juge. */
export function darfAnsicht(profil, ansicht) {
  try { return ansichtenVon(profil).includes(ansicht) || !ALLE_PROFILE.some((p) => ansichtenVon(p).includes(ansicht)); } catch { return false; }
}

let MERK = null;
/** Tout ce que les modes affichent, d'après la dernière lecture de la ville. `jetzt` : minute epoch. */
export function standAus(app, { jetzt = Math.floor(Date.now() / 60000), PL = typeof window !== "undefined" ? window.PL : null } = {}) {
  const q = (app && app._q) || null, L = q && obj(q.leitstand) ? q.leitstand : null, heute = (app && app._heute) || "", zeit = (app && app.zeit) || null;
  const hier = !zeit || zeit.jetzt !== false, text = hier ? "Diese Woche" : zeit.text || zeit.kw || "Gewählte Woche";
  const gleich = MERK && MERK.L === L && MERK.heute === heute && MERK.zeit === (zeit && zeit.montag) && MERK.hier === hier;
  if (!gleich) {
    const w = L && heute ? wochenWahl(L.weeks, heute, zeit) : { montage: [], von: null, bis: null };
    const zusagen = []; for (const m of w.montage) { try { zusagen.push(...zusagenDerWoche(L, heute, m)); } catch (e) { console.error(e); } }
    MERK = { L, heute, zeit: zeit && zeit.montag, hier, w, zusagen };
  }
  let eng, zk; try { eng = app.engagement || null; } catch { eng = null; } try { zk = app.zeitKonzept || null; } catch { zk = null; }
  const PROFILE = (PL && PL.PROFILE) || [], namen = Object.fromEntries(PROFILE.map((p) => [p, PL.pname(p)]));
  return { heute, jetzt, zusagen: MERK.zusagen, gelesenVon: MERK.w.von, gelesenBis: MERK.w.bis, glieder: eng ? eng.glieder : [], kw: eng ? eng.kw : (zeit && zeit.kw) || null,
    quellen: zk ? zk.quellen : null, gelesenUm: zk && zk.quellen && zk.quellen.eintraege && zk.quellen.eintraege[0] ? zk.quellen.eintraege[0].stand : null,
    bezug: { jetzt: hier, gelesen: MERK.w.montage.length > 0, text, art: !hier && zeit.montag && zeit.montag < montagDes(heute) ? "Festgestellt" : "Geplant" },
    bauIds: bauIds(app && app.baustellen), profile: PROFILE.filter((p) => p !== "lohn"), namen, vertretung: (PL && PL.VERTRETUNG) || {} };
}

// ------------------------------------------------------------ Unternehmen, Karte : les calculs de l'écran Zwilling, à la demande
const MODULE = () => Promise.all([import("../../../../v2/ansicht/zwilling/reel.js"), import("../../../../v2/anschluss/appStand.js"), import("../../../../v2/anschluss/sicht.js"),
  import("../../../../v2/ansicht/zwilling/echt.js"), import("../../../../zwillingRegler/leitstand/laden.js"), import("../../../../v2/ansicht/zwilling/bueroTor.js")]);
/**
 * → { unternehmen, karte, fristen } : les réponses de reel.js telles quelles (« nicht gelesen » et refus de droit compris).
 * Une seule lecture serveur, celle de l'écran « Unternehmen » du Digitaler Zwilling ; un compte hors bureau ne la demande pas.
 */
export async function zwillingLesen({ heute, jetzt }, { module = MODULE } = {}) {
  const [R, A, S, E, T, B] = await module();
  const stand = A.appStand(), leser = S.aktuellerLeser();
  const antwort = B.bueroKonto() ? await E.bueroPorten((n, a) => T.tor(n, a)).lesen() : { fehler: true, code: "42501" };
  return { unternehmen: R.unternehmenEcht(stand, { jetzt, heute, leser }), karte: R.karteEcht(stand, { heute, leser }), fristen: R.fristenEcht(antwort, { heute, fehlerText: E.bueroFehlerText }) };
}
