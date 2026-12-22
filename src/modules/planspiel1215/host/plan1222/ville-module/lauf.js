// ============================================================
//  PLANSPIEL 1222 · ville-module/ — LE PASSAGE : chaque paquet inscrit ses modules, le Zwilling les parcourt une fois après chaque
//  lecture de la ville (au plus une fois par minute), et la ville lit le résultat (étiquette du bâtiment, rue dans son intérieur).
//  Rien n'est écrit ; un module en erreur n'arrête pas les autres.
// ============================================================
import { ansichtenVon } from "../../../../../lib/roles.js";
import { schalterAn } from "../../../../../lib/schalterKarte.js";
import { namenNachRecht } from "../../namenRecht.js";
import { PLANSPIEL_PROFILE } from "../../schalter.js";
import { neuMalen } from "../../neuMalen.js";
import { heuteIso } from "../../../../../lib/dates.js";
import { modulSicht, hausZeile } from "./sicht.js";
import { leser, QUELLEN } from "./quellen.js";

export const MIN_ABSTAND_MS = 60000;
const MODULE = new Map(), STAND = new Map(), SCHWER = new Map(), HOERER = new Set();
let LAUF = null, ZULETZT = 0, NAMEN = false, VERSION = 0;

/** Inscrit les modules d'un paquet (idempotent : le même id remplace). `basis` : ses propres lecteurs, (app) => … ou un objet. */
export function moduleEintragen(liste, { basis = null } = {}) {
  for (const m of liste || []) if (m && m.id && (typeof m.rechne === "function" || (typeof m.lesen === "function" && typeof m.befund === "function"))) MODULE.set(m.id, basis ? { ...m, basis } : m);
}
/** Les écrans dont UN suffit pour voir le module (droits de l'app). */
export const rechteVon = (m) => (Array.isArray(m.rechte) && m.rechte.length ? m.rechte : Array.isArray(m.ansichten) && m.ansichten.length ? m.ansichten : m.ansicht ? [m.ansicht] : []);
export const moduleAlle = () => [...MODULE.values()];
export const moduleFuer = (ort) => moduleAlle().filter((m) => m.haus === ort || (m.orte || []).includes(ort));
export const sichtVon = (m) => modulSicht(m, STAND.get(m.id) || null, { namen: NAMEN });
export const abonnieren = (f) => { HOERER.add(f); return () => HOERER.delete(f); };
export const version = () => VERSION;
const melden = () => { VERSION += 1; HOERER.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); };

/** L'étiquette du bâtiment (docs/planspiel-1215/plan/p1b-app.js#chip) : seulement à SA maison, jamais en double sur un pont. */
export const zeileFuer = (ort) => hausZeile(moduleAlle().filter((m) => m.haus === ort).map(sichtVon));

/** Un module : ses droits, ses sources, sa règle → l'état gardé. Une source « wahl » qui manque est dite, sans arrêter le calcul. */
export async function modulRechnen(m, ctx) {
  const rechte = rechteVon(m);
  if (rechte.length && !rechte.some((r) => ctx.rechte.includes(r))) return { stand: "kein_recht" };
  if (typeof m.rechne !== "function") return modulLesen(m, ctx);
  const gelesen = {}, fehlt = [];
  await Promise.all((m.quellen || []).map(async ([name, wort, art]) => { gelesen[name] = await ctx.lies(name); if (gelesen[name] == null) fehlt.push([wort, art]); }));
  const worte = fehlt.map(([w]) => w);
  if (fehlt.some(([, art]) => art !== "wahl")) return { stand: "nicht_gelesen", fehlt: worte };
  try { const befund = await m.rechne(gelesen, ctx); return befund ? { stand: "gelesen", befund, fehlt: worte, um: ctx.um } : { stand: "nicht_gelesen", fehlt: worte }; }
  catch (e) { console.error(e); return { stand: "nicht_gelesen", fehlt: worte }; }
}

/** La forme { lesen(k), befund(données) } : null = « nicht gelesen » ; lesen peut lever, avec sa raison (erreur.art « recht » : pas le droit). */
async function modulLesen(m, ctx) {
  try {
    const basis = typeof m.basis === "function" ? m.basis(ctx.app) : m.basis;
    const d = await m.lesen({ basis, app: ctx.app, rechte: ctx.rechte, profil: ctx.profil, heute: ctx.heute });
    if (d == null) return { stand: "nicht_gelesen" };
    const befund = await m.befund(d);
    return befund ? { stand: "gelesen", befund, um: ctx.um } : { stand: "nicht_gelesen" };
  } catch (e) {
    if (e && e.art === "recht") return { stand: "kein_recht" };
    const grund = e && /nicht gelesen/.test(String(e.message)) ? String(e.message) : null;
    if (!grund) console.error(e);
    return { stand: "nicht_gelesen", grund, fehlt: Array.isArray(e && e.fehlt) ? e.fehlt : [] };
  }
}

/** Le passage entier : tous les modules, sauf ceux marqués `schwer` (lus à l'ouverture de leur lieu, ortLaufen). `jetzt` / `quellen` / `malen` : les portes des bancs. Pendant un passage, un second appel attend le premier. */
export function laufen(app, { erzwingen = false, jetzt = Date.now(), quellen = QUELLEN, malen = neuMalen, heute = heuteIso() } = {}) {
  if (LAUF) return LAUF;
  if (!erzwingen && ZULETZT && jetzt - ZULETZT < MIN_ABSTAND_MS && moduleAlle().every((m) => m.schwer || STAND.has(m.id))) return Promise.resolve(false);
  const ctx = kontext(app, { jetzt, quellen, heute });
  LAUF = (async () => {
    const l = moduleAlle().filter((m) => !m.schwer);
    // quatre à la fois : la ville reste fluide pendant le passage
    for (let i = 0; i < l.length; i += 4) await Promise.all(l.slice(i, i + 4).map((m) => einer(m, ctx)));
    ZULETZT = jetzt;
    try { malen(); } catch (e) { console.error(e); }
    return true;
  })().finally(() => { LAUF = null; });
  return LAUF;
}
const einer = async (m, ctx) => { STAND.set(m.id, await modulRechnen(m, ctx)); if (m.schwer) SCHWER.set(m.id, ctx.jetzt); melden(); };

/** Un lieu s'ouvre : le passage (s'il a plus d'une minute), puis les modules `schwer` de ce lieu. */
export async function ortLaufen(app, ort, { jetzt = Date.now(), quellen = QUELLEN, malen = neuMalen, heute = heuteIso() } = {}) {
  await laufen(app, { jetzt, quellen, malen, heute });
  const l = moduleFuer(ort).filter((m) => m.schwer && !(jetzt - (SCHWER.get(m.id) ?? -Infinity) < MIN_ABSTAND_MS));
  if (l.length) { const ctx = kontext(app, { jetzt, quellen, heute }); await Promise.all(l.map((m) => einer(m, ctx))); }
}

function kontext(app, { jetzt, quellen, heute }) {
  const profil = (app && (app._profil || app.profil)) || null;
  let rechte; try { rechte = ansichtenVon(profil) || []; } catch { rechte = []; }
  NAMEN = namenNachRecht(profil, { an: schalterAn }) ?? PLANSPIEL_PROFILE.includes(profil);
  const ctx = { app, profil, heute, rechte: [...rechte], namen: NAMEN, jetzt, um: new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }).format(new Date(jetzt)) };
  ctx.lies = leser(ctx, quellen);
  return ctx;
}

/** Pour les bancs. */
export function _vergessen() { MODULE.clear(); STAND.clear(); SCHWER.clear(); HOERER.clear(); LAUF = null; ZULETZT = 0; NAMEN = false; VERSION = 0; }
