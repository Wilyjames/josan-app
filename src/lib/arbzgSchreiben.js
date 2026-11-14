// ============================================================
//  T37 (12.11.2026) — LA PORTE ArbZG À L'ÉCRITURE DU PLAN.
//
//  `arbzgPruefung` (arbzg.js) jugeait une journée mais aucune écriture ne
//  l'appelait : le plan avertissait seulement. Ici, l'écriture d'une semaine
//  (planung.js, `wocheSchreiben`) demande, pour chaque personne et chaque
//  jour que le geste CHANGE, si la journée dépasse 10 h ou laisse moins de
//  11 h de repos. Oui → l'écriture est refusée, rien n'est écrit.
//
//  L'EXCEPTION est celle de la Geschäftsführung (drole « chefin »), par
//  `arbzgAusnahme` : motif écrit, base légale nommée par la personne, auteur.
//  Elle est vormerkt AVANT le geste (`arbzgAusnahmeVormerken`), consommée par
//  lui, et TRACÉE au journal (verlauf, aktion « arbzg_ausnahme »).
//
//  INTERRUPTEUR `read_from["planung:arbzg_streng"] = "an"`, STANDARD AUS :
//  absent ou toute autre valeur → la porte rend `null` sans rien lire ni
//  juger, l'app d'aujourd'hui à l'identique. Le serveur porte le même
//  contrôle (migration 20261112402110), derrière la même clé.
//
//  Ce qui n'est PAS jugé ici : la moyenne 8–10 h (sans période choisie elle
//  est « nicht bewertet ») et la nuit — une question sans réponse ne refuse
//  pas une écriture, elle reste un avertissement du plan.
// ============================================================
import { arbzgMessung, arbzgPruefung, arbzgAusnahme, ruheLueckenAmTag, ARBZG_URTEIL, ARBZG_MINUTEN, ARBZG_NACHT } from "./arbzg.js";
import { weekEinsaetze, geplanteSchicht } from "./woche.js";
import { namensSchluessel } from "./format.js"; import { dayDate } from "./dates.js";   // HOTFIX GF (13.11) : le jour daté d'un constat

export const ARBZG_STRENG = "planung:arbzg_streng";
/** Les drolen qui portent l'exception : la Geschäftsführung seule (T37). */
export const ARBZG_AUSNAHME_ROLLEN = Object.freeze(["chefin"]); export const ARBZG_AUSNAHME_RECHT = "sonder.arbzg_ausnahme";   // T37b : le juge est le DROIT du Rechte-Editor (standard = cette liste, rechteKatalog.js), le même que le serveur (20261112402180)

export const ARBZG_SCHREIB_TEXT = Object.freeze({
  verweigert: "ArbZG: Speichern verweigert",
  nur_gf: "Eine ArbZG-Ausnahme kann nur die Geschäftsführung setzen.", vier_tage: "Eine ArbZG-Ausnahme gilt höchstens 4 Tage am Stück auf derselben Baustelle.",   // HOTFIX GF : règle du propriétaire (13.11 17:11Z : par personne ET par Baustelle), le même texte que le serveur (20261113432650)
});
/** HOTFIX GF (règle du propriétaire 13.11) : une exception couvre au plus 4 jours DE SUITE par personne. `arbzgLaengsteFolge(["AAAA-MM-JJ", …])` = la plus longue suite de jours distincts consécutifs. */ export const ARBZG_AUSNAHME_MAX_TAGE = 4; export function arbzgLaengsteFolge(tage) { const t = [...new Set([...(tage || [])].map((x) => String(x).slice(0, 10)))].map((x) => Date.UTC(+x.slice(0, 4), +x.slice(5, 7) - 1, +x.slice(8, 10))).filter((x) => Number.isFinite(x)).sort((a, b) => a - b); let best = 0, lauf = 0; for (let i = 0; i < t.length; i++) { lauf = i && t[i] - t[i - 1] === 86400000 ? lauf + 1 : 1; best = Math.max(best, lauf); } return best; }
const REGELN = Object.freeze({ arbzg: Object.freeze({ torAktiv: true }) });
const text = (x) => String(x == null ? "" : x).trim();
/** HOTFIX GF : vrai si les jours `neu` (AAAA-MM-JJ) de la personne `ref`, avec ses exceptions enregistrées (chargées), font plus de 4 jours de suite. */ export const arbzgBaustelleNorm = (x) => text(x).replace(/\s+/g, " ").toLowerCase();   /* la norme du serveur (arbzg_ausnahme_baustelle_norm) */ export function arbzgAusnahmeFolgeZuLang(ref, neu = [], baustelle = "") { const r = text(ref); if (!r) return false; const p = `${r}|${arbzgBaustelleNorm(baustelle)}|`; const da = [...erfasstBs].filter((k) => k.startsWith(p)).map((k) => k.slice(p.length)); return arbzgLaengsteFolge([...da, ...neu]) > ARBZG_AUSNAHME_MAX_TAGE; }
/** Les personnes d'une semaine (noms tels qu'écrits), sans doublon de clé. */
function personen(...wochen) {
  const m = new Map();
  for (const w of wochen) {
    if (!w || !Array.isArray(w.blocks)) continue;
    for (const e of weekEinsaetze(w)) {
      if (!e || !e.name || !geplanteSchicht(e)) continue;
      const k = namensSchluessel(e.name);
      if (k && !m.has(k)) m.set(k, e.name);
    }
  }
  return [...m.values()];
}
/** HOTFIX GF : les constats `verstoesse` de la semaine `woche` (personne par son `maId`, jour daté), ajoutés aux exceptions enregistrées, font-ils plus de 4 jours de suite pour une personne ? (porte et écran, un seul juge) */ export function arbzgAusnahmeFolgeZuLangFuer(verstoesse, woche) { const jeRef = new Map(); for (const v of verstoesse || []) { const k = namensSchluessel(v && v.name); const refs = [...new Set(weekEinsaetze(woche).filter((e) => e && text(e.maId) && namensSchluessel(e.name) === k).map((e) => text(e.maId)))]; const d = tagDatum(woche, v && v.tag); const e = weekEinsaetze(woche).find((x) => x && namensSchluessel(x.name) === k && x.tag === (v && v.tag)); const bs = arbzgBaustelleNorm(e && e.baustelle); if (refs.length === 1 && d) { const g = `${refs[0]}\u0000${bs}`; jeRef.set(g, [...(jeRef.get(g) || []), d]); } } for (const [g, tage] of jeRef) { const [r, bs] = g.split("\u0000"); if (arbzgAusnahmeFolgeZuLang(r, tage, bs)) return true; } return false; }
const spur = (messung, tag, nach = null) => messung && messung.gemessen
  ? JSON.stringify(messung.nachtJeTag   // FAUTE-A2-plan-09 (EIN seulement) : glisser un service vers la nuit est un changement
    ? [messung.jeTag[tag] || 0, ruheLueckenAmTag(messung, tag).map((l) => l.minuten), tag === 6 ? nach : null, messung.nachtJeTag[tag] || 0]
    : [messung.jeTag[tag] || 0, ruheLueckenAmTag(messung, tag).map((l) => l.minuten), tag === 6 ? nach : null])
  : null;

// FAUTE-A2-plan-02/04 : la lecture de la porte écrite, la même que le serveur (arbzg.js `arbzgArbeitsMinuten`).
const REGEL = "porte";

/** FAUTE-A2-plan-03 (audit 13.11) — LES SEMAINES VOISINES d'une semaine, dans une
 *  liste de semaines (l'écran : `data.weeks` ; le dépôt : les bases lues) : celle
 *  dont le lundi est sept jours avant, et sept jours après. `null` quand elle n'est
 *  pas dans la liste — la porte du serveur juge alors seule ce bord-là. */
export function wochenNachbarn(wochen, woche) {
  const tagVon = (w) => { const d = w && w.monday ? new Date(w.monday) : null;
    return d && !Number.isNaN(d.getTime()) ? new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() : null; };
  const m = tagVon(woche);
  const aus = { vorwoche: null, nachwoche: null };
  if (m == null) return aus;
  for (const w of wochen || []) {
    if (!w || w === woche || !Array.isArray(w.blocks)) continue;
    const t = tagVon(w); if (t == null) continue;
    const tage = Math.round((t - m) / 86400000);
    if (tage === -7) aus.vorwoche = w; else if (tage === 7) aus.nachwoche = w;
  }
  return aus;
}

/** Le repos du dimanche de `woche` jusqu'au premier service de `nachwoche` (minutes), ou `null`. */
function ruheZurNachwoche(woche, nachwoche, name) {
  if (!woche || !nachwoche || !Array.isArray(nachwoche.blocks)) return null;
  const m = arbzgMessung(nachwoche, name, woche, { regel: REGEL });
  const l = m.gemessen && m.ruheLuecken.find((x) => x.vonVorwoche);
  return l ? l.minuten : null;
}

/**
 *  LE JUGEMENT D'UNE ÉCRITURE, PUR. Rend `{ verstoesse }` : une entrée par
 *  (personne, jour) que le geste change ET qui est refusée par la règle.
 *  Une infraction déjà présente dans `alt` et que le geste ne touche pas ne
 *  bloque pas l'écriture d'un autre Kasten.
 */
export function arbzgSchreibPruefung({ alt = null, neu = null, vorwoche = null, nachwoche = null, nacht = false } = {}) {   // FAUTE-A2-plan-03 : les semaines voisines (wochenNachbarn), facultatives ; FAUTE-A2-plan-09 : `nacht` = planung:arbzg_nacht (AUS par défaut)
  const verstoesse = [];
  if (!neu || !Array.isArray(neu.blocks)) return Object.freeze({ verstoesse });
  for (const name of personen(neu)) {
    const mo = nacht === true ? { regel: REGEL, nacht: true } : { regel: REGEL };
    const mNeu = arbzgMessung(neu, name, vorwoche, mo);
    const mAlt = alt && Array.isArray(alt.blocks) ? arbzgMessung(alt, name, vorwoche, mo) : null;
    const nachNeu = ruheZurNachwoche(neu, nachwoche, name);
    const nachAlt = mAlt ? ruheZurNachwoche(alt, nachwoche, name) : null;
    for (let tag = 0; tag < 7; tag++) {
      if (mAlt && spur(mAlt, tag, nachAlt) === spur(mNeu, tag, nachNeu)) continue;   // rien de changé pour elle ce jour-là
      const pruefung = nacht === true ? arbzgPruefung({ name, tag, woche: neu, einstellungen: REGELN, vorwoche, regel: REGEL, nacht: true }) : arbzgPruefung({ name, tag, woche: neu, einstellungen: REGELN, vorwoche, regel: REGEL });
      const regeln = pruefung.befunde.filter((b) => b.urteil === ARBZG_URTEIL.verweigert).map((b) => b.regel);
      // Le repos du dimanche soir vers le lundi de la semaine suivante (le serveur le lit : ±2 jours).
      if (tag === 6 && nachNeu != null && nachNeu < ARBZG_MINUTEN.ruhe && !regeln.includes("ruhe")) regeln.push("ruhe");
      if (!regeln.length) continue;
      verstoesse.push(Object.freeze({ name, tag, pruefung, regeln: Object.freeze(regeln) }));
    }
  }
  return Object.freeze({ verstoesse: Object.freeze(verstoesse) });
}
export const ARBZG_AUSNAHME_GF = "planung:arbzg_ausnahme_gf"; let erfasst = new Set(); let erfasstBs = new Set();   /* règle 17:11Z : « ref|baustelle normée|jour » */   // HOTFIX GF (13.11, ordre M4 …ld01) : les exceptions ENREGISTRÉES par la GF (public.arbzg_ausnahmen, lues par arbzg_ausnahmen_tage), clés « ref|AAAA-MM-JJ » ; interrupteur AUS par défaut
// ---- L'exception, posée avant le geste, consommée par lui -----------------
let vorgemerkt = [];
/** La GF pose une exception pour (name, tag) : `{ name, tag, grund, rechtsgrundlage }`. */
export function arbzgAusnahmeVormerken(a) { if (a && typeof a === "object") vorgemerkt.push({ ...a }); }
export function _arbzgAusnahmenLeeren() { vorgemerkt = []; }
const tagDatum = (woche, tag) => { const d = woche && woche.monday ? dayDate(woche.monday, tag) : null; return d && !Number.isNaN(d.getTime()) ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : ""; };   // HOTFIX GF : le jour local (Berlin), comme le plan
// FAUTE-A2-plan-07 : l'exception posée pour une semaine (`woche`) ne sert qu'à elle.
const passt = (a, v, wochenTag = null) => namensSchluessel(text(a.name)) === namensSchluessel(v.name) && Number(a.tag) === v.tag
  && (!text(a.woche) || wochenTag == null || text(a.woche) === text(wochenTag));
/** FAUTE-A2-plan-01 : l'écran demande si une exception est déjà posée pour ce constat. */
export function arbzgAusnahmeVorgemerkt(v, wochenTag = null) { return !!v && vorgemerkt.some((x) => passt(x, v, wochenTag)); }
/** HOTFIX GF : (personne, jour) couvert par une exception ENREGISTRÉE — la personne par son `maId` (app:stammdaten = mitarbeiter.source_key) dans la semaine ; sans `maId`, rien n'est couvert. */ export function arbzgAusnahmeErfasst(v, woche) { const d = v && woche ? tagDatum(woche, v.tag) : ""; if (!d || !erfasst.size) return false; const k = namensSchluessel(v.name); return weekEinsaetze(woche).some((e) => e && text(e.maId) && namensSchluessel(e.name) === k && erfasst.has(`${text(e.maId)}|${d}`)); } export async function arbzgAusnahmenLaden(woche, { lesen = null } = {}) { const von = tagDatum(woche, 0), bis = tagDatum(woche, 6); const neu = new Set(); if (von && bis) { const zeilen = lesen ? await lesen(von, bis) : await (async () => { const { supabase } = await import("../supabase.js"); const { data, error } = await supabase.rpc("arbzg_ausnahmen_tage_bs", { p_von: von, p_bis: bis }); if (error) throw error; return data; })(); const bsNeu = new Set(); for (const z of zeilen || []) if (z && text(z.ma_ref)) { neu.add(`${text(z.ma_ref)}|${String(z.datum).slice(0, 10)}`); bsNeu.add(`${text(z.ma_ref)}|${arbzgBaustelleNorm(z.baustelle)}|${String(z.datum).slice(0, 10)}`); } erfasstBs = bsNeu; } else erfasstBs = new Set(); erfasst = neu; return neu; }
/**
 *  LA PORTE, côté écriture. `null` = l'écriture passe ; sinon le motif du
 *  refus (une phrase). Les dépendances se passent pour les bancs ; par
 *  défaut elles se lisent dans l'app (interrupteur, journal).
 */
export async function arbzgSchreibTor({ tag: wochenTag = null, alt = null, neu = null, akteur = null,
  schalter = null, protokoll = null, recht = null, vorwoche = null, nachwoche = null, ausnahmenLesen = null, ausnahmeSchreiben = null, nachtSchalter = null } = {}) {   // T37b : `recht(name, drole)` pour les bancs ; par défaut hatRecht (rechte.js)   // HOTFIX GF : `ausnahmenLesen(von, bis)` pour les bancs
  const an = schalter ? schalter(ARBZG_STRENG) : (await import("./schalterKarte.js")).schalterAn(ARBZG_STRENG);
  if (!an) return null;   // AUS : l'app d'aujourd'hui, rien n'est jugé
  const nacht = nachtSchalter ? nachtSchalter() === true : (await import("./schalterKarte.js")).schalterAn(ARBZG_NACHT);
  const { verstoesse } = nacht ? arbzgSchreibPruefung({ alt, neu, vorwoche, nachwoche, nacht: true }) : arbzgSchreibPruefung({ alt, neu, vorwoche, nachwoche });
  if (!verstoesse.length) return null; const gf = schalter ? !!ausnahmenLesen && !!schalter(ARBZG_AUSNAHME_GF) : (await import("./schalterKarte.js")).schalterAn(ARBZG_AUSNAHME_GF);   /* un banc injecte schalter ET ausnahmenLesen ensemble : jamais de réseau */ if (gf) { try { await arbzgAusnahmenLaden(neu, { lesen: ausnahmenLesen }); } catch { erfasst = new Set(); } }   // HOTFIX GF : lecture impossible → aucune exception (la porte refuse comme avant)
  const rolle = text(akteur && akteur.drole);   // le CODE de la matrice (verlauf.js), pas le libellé
  const von = text(akteur && akteur.name);
  const genommen = []; const erfasstGenommen = [];
  const offen = [];
  for (const v of verstoesse) {
    if (gf && arbzgAusnahmeErfasst(v, neu)) { erfasstGenommen.push(v); continue; } const a = vorgemerkt.find((x) => passt(x, v, wochenTag));   // HOTFIX GF : l'exception enregistrée par la GF couvre l'écriture de qui écrit le plan
    if (!a) { offen.push(v); continue; }
    if (!(await darfAusnahme(recht, rolle))) return ARBZG_SCHREIB_TEXT.nur_gf;   // T37b : le droit sonder.arbzg_ausnahme, plus le drole écrit en dur
    const r = arbzgAusnahme({ pruefung: v.pruefung, von, grund: a.grund, rechtsgrundlage: a.rechtsgrundlage });
    if (!r.ok) return `${ARBZG_SCHREIB_TEXT.verweigert} — ${r.grund}`;
    genommen.push({ v, a, ausnahme: r.ausnahme });
  } if (gf && genommen.length && arbzgAusnahmeFolgeZuLangFuer(genommen.map((x) => x.v), neu)) return `${ARBZG_SCHREIB_TEXT.verweigert} — ${ARBZG_SCHREIB_TEXT.vier_tage}`;   // HOTFIX GF : au plus 4 jours de suite (enregistrés + ceux de ce geste), sinon rien n'est écrit ni enregistré
  if (offen.length) {
    const t = offen.map((v) => `${v.name} (Tag ${v.tag + 1}: ${v.regeln.join(", ")})`).join("; ");
    return `${ARBZG_SCHREIB_TEXT.verweigert} — ${t}`;
  }
  const log = protokoll || (await import("./verlauf.js")).logEreignis;
  for (const { v, a, ausnahme } of genommen) { const gespeichert = gf ? await ausnahmeSpeichern(v, neu, ausnahme, ausnahmeSchreiben) : null;   // HOTFIX GF : l'exception posée par la GF à l'écran est aussi ENREGISTRÉE (arbzg_ausnahme_setzen_ref), pour les écritures suivantes de tout Dispo
    await log({ aktion: "arbzg_ausnahme", akteur: von, rolle, domaene: "planung", ref: wochenTag,
      grund: ausnahme.grund, details: { name: v.name, tag: v.tag, regeln: ausnahme.regeln,
        rechtsgrundlage: ausnahme.rechtsgrundlage, ...(gespeichert == null ? {} : { gespeichert }) } });
    vorgemerkt = vorgemerkt.filter((x) => x !== a && !passt(x, v, wochenTag));
  } for (const v of erfasstGenommen) await log({ aktion: "arbzg_ausnahme", akteur: von, rolle, domaene: "planung", ref: wochenTag, grund: "Erfasste ArbZG-Ausnahme der Geschäftsführung", details: { name: v.name, tag: v.tag, regeln: v.regeln, quelle: "arbzg_ausnahmen" } });   // HOTFIX GF : la trace de chaque jour couvert
  return null;
}
/** HOTFIX GF : enregistre l'exception de (personne, jour) par le `maId` de la cellule ; `true` posée, `false` pas posée (sans `maId`, ou refus du serveur : l'écriture du geste reste couverte par l'exception de l'écran). */ async function ausnahmeSpeichern(v, woche, ausnahme, schreiben = null) { const d = tagDatum(woche, v.tag); const k = namensSchluessel(v.name); const refs = [...new Set(weekEinsaetze(woche).filter((e) => e && text(e.maId) && namensSchluessel(e.name) === k).map((e) => text(e.maId)))]; if (!d || refs.length !== 1) return false; const e = weekEinsaetze(woche).find((x) => x && namensSchluessel(x.name) === k && x.tag === v.tag); const baustelle = text(e && e.baustelle); try { if (schreiben) await schreiben({ ref: refs[0], datum: d, grund: ausnahme.grund, rechtsgrundlage: ausnahme.rechtsgrundlage, baustelle }); else { const { supabase } = await import("../supabase.js"); const { error } = await supabase.rpc("arbzg_ausnahme_setzen_ref_bs", { p_ma_ref: refs[0], p_datum: d, p_grund: ausnahme.grund, p_rechtsgrundlage: ausnahme.rechtsgrundlage, p_baustelle: baustelle }); if (error) throw error; } erfasst.add(`${refs[0]}|${d}`); erfasstBs.add(`${refs[0]}|${arbzgBaustelleNorm(baustelle)}|${d}`); return true; } catch { return false; } }
// T37b (12.11.2026) : l'exception se juge sur le DROIT `sonder.arbzg_ausnahme` (table vivante, sinon le
// standard du code = ["chefin"]), comme arbzg_ausnahme_setzen côté serveur (hat_recht, 20261112402180).
async function darfAusnahme(recht, rolle) {
  if (!rolle) return false;
  const pruefen = recht || (await import("./rechte.js")).hatRecht;
  return !!pruefen(ARBZG_AUSNAHME_RECHT, rolle);
}
