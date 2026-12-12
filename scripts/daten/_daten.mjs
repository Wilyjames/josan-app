// ============================================================
//  04.12.2026 · M3 — LE CADRE COMMUN DES DEUX OUTILS DE DONNÉES OFFENBACH
//  (offenbach-projekte-anlegen.mjs, kunde-infrago-fusion.mjs).
//
//  Le patron de sûreté est celui de scripts/dispo/woche-ersetzen-tabellen.mjs :
//  deux temps (sans --anwenden rien n'est écrit) ; --welt obligatoire, sans
//  défaut ; --akteur=<uuid> obligatoire pour écrire (profil actif, non test,
//  et de la Leitung : les gardes trg_18d/18e jugent CE profil) ; sauvegarde
//  fichier écrite puis RELUE (hors dépôt, sicherungZiel) ; photo
//  `backup:<werkzeug>:<ts>` en base, insérée puis relue ; écriture par les
//  PORTES de l'app (kv_zeilen_setzen, akten_zeilen_setzen,
//  plan_woche_schreiben_zeile), CAS par ligne (alt) et par semaine
//  (empreintes `gelesen`) ; trace au Verlauf éprouvée à blanc AVANT, écrite
//  et relue APRÈS (verlauf_anhaengen, _rahmen.mjs) ; retour par
//  --wiederherstellen=<ts> [--anwenden].
//
//  UNE TRANSACTION. Toutes les écritures d'un geste partent dans UN bloc DO,
//  sous les claims du profil nommé (rôle authenticated, sub = akteur) : la
//  première porte qui refuse (collision, garde) annule tout, rien n'est à
//  moitié écrit.
//
//  LECTURES : toujours `begin transaction read only; … ; rollback;`.
//  Aucun nom de personne n'est imprimé ni écrit dans un fichier du dépôt.
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { refs, sql as sqlMonde } from "../v10/balayage/sql-mondes.mjs";
import { verlaufAnhaengen, verlaufProbe, Ende, refus, lit, jsonOderNull, zeitstempel } from "../reparatur/_rahmen.mjs";
import { sicherungZiel } from "../lib/sicherungAblage.mjs";
import { secoursSchreiben } from "../lib/verlaufSecours.mjs";

export { Ende, refus, lit, jsonOderNull, zeitstempel };
export const REF_NAME = { prod: "production", staging: "staging" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function argvLesen(argv) {
  const argOf = (nom) => { const a = argv.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
  const hatFlag = (nom) => argv.includes(`--${nom}`);
  return { argOf, hatFlag };
}

/** Le monde (obligatoire) et, pour écrire, le profil nommé — refusés avant toute connexion. */
export function eingangPruefen(argv) {
  const { argOf, hatFlag } = argvLesen(argv);
  const weltKurz = argOf("welt");
  if (!["prod", "staging"].includes(weltKurz)) refus("REFUS : --welt=prod ou --welt=staging, sans valeur par défaut.");
  const anwenden = hatFlag("anwenden");
  const akteur = argOf("akteur");
  if (anwenden && !UUID.test(akteur)) refus("REFUS : --akteur=<uuid> est obligatoire pour écrire (le profil de la Leitung qui porte l'écriture et sa trace). Rien n'est écrit.");
  return { weltKurz, welt: REF_NAME[weltKurz], anwenden, akteur: akteur ? akteur.toLowerCase() : "", zurueck: argOf("wiederherstellen"), argOf, hatFlag };
}

/** La porte d'un monde. `sqlFn(welt, texte)` rend les lignes du dernier énoncé qui en rend. */
export function porteOeffnen(welt, sqlFn = null) {
  const f = sqlFn || sqlMonde;
  if (!sqlFn && !refs[welt]) refus(`REFUS : aucune adresse pour « ${welt} » (.env ou environnement).`);
  const claims = (sub) => `select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(sub), role: "authenticated" }))}, true);`;
  return {
    welt,
    /** Une LECTURE, dans une transaction read only annulée. `sub` : lue avec les droits de ce profil. */
    lesen: async (q, { sub = null } = {}) => {
      let r;
      try { r = await f(welt, `begin transaction read only; ${sub ? claims(sub) : ""} ${q}; rollback;`); }
      catch (e) { refus(`REFUS : une lecture a échoué (${String(e && e.message ? e.message : e).slice(0, 300)}). Rien n'est écrit.`); }
      if (!Array.isArray(r)) refus("REFUS : une lecture est illisible. Rien n'est écrit.");
      return r;
    },
    /** Une écriture brute (bloc DO, photo, essai à blanc de la trace). */
    schreiben: async (q) => f(welt, q),
  };
}

/** Pour les aides de _rahmen.mjs (verlaufProbe / verlaufAnhaengen). */
export const rahmenPorte = (p) => ({ schreiben: (q) => p.schreiben(q), abfrage: async (_n, q) => p.lesen(q) });

/** Le profil nommé : actif, pas un compte de test, ET de la Leitung (sonder.vollzugriff). */
export async function akteurPruefen(p, id) {
  const r = await p.lesen(`select id::text as id, aktiv, coalesce(email, '') like '%@josan-test.invalid' as test from public.profiles where id = ${lit(id)}::uuid`);
  if (r.length !== 1) refus(`REFUS : aucun profil ${id}. Rien n'est écrit.`);
  if (r[0].aktiv !== true) refus(`REFUS : le profil ${id} n'est pas actif. Rien n'est écrit.`);
  if (r[0].test === true) refus(`REFUS : le profil ${id} est un compte de test. Rien n'est écrit.`);
  const l = await p.lesen("select coalesce(public.hat_recht('sonder.vollzugriff'), false) as leitung", { sub: id });
  if (!l[0] || l[0].leitung !== true) refus(`REFUS : le profil ${id} n'est pas de la Leitung (sonder.vollzugriff) ; les gardes du serveur refuseraient. Rien n'est écrit.`);
  console.log(`  écriture portée par le profil ${id} (actif, Leitung)`);
  return id;
}

/** Une clé KV : { value (lu), text, version } ou null. */
export async function kvLesen(p, key) {
  const r = await p.lesen(`select value, version from public.app_state where key = ${lit(key)}`);
  if (!r.length) return null;
  const text = typeof r[0].value === "string" ? r[0].value : JSON.stringify(r[0].value);
  return { value: jsonOderNull(text), text, version: Number(r[0].version) };
}

/** La sauvegarde FICHIER (hors dépôt), écrite puis relue. */
export function sicherungSchreiben(name, inhalt) {
  const ziel = sicherungZiel(name);
  mkdirSync(dirname(ziel), { recursive: true });
  const text = JSON.stringify(inhalt);
  writeFileSync(ziel, text, "utf8");
  if (readFileSync(ziel, "utf8") !== text) refus(`REFUS : la sauvegarde ${ziel} ne se relit pas à l'identique. Rien n'est écrit.`, 1);
  return ziel;
}

/** La photo en base : insérée (jamais écrasée), puis relue à l'identique. */
export async function photoSchreiben(p, key, photo) {
  const text = JSON.stringify(photo);
  await p.schreiben(`insert into public.app_state (key, value, version, updated_at) values (${lit(key)}, ${lit(text)}, 1, now())`);
  const relu = await kvLesen(p, key);
  if (!relu || JSON.stringify(relu.value) !== JSON.stringify(jsonOderNull(text))) refus(`REFUS : la photo ${key} ne se relit pas. AUCUNE écriture.`, 1);
  console.log(`  photo ${key} écrite ET relue`);
}

export async function photoLesen(p, key) {
  const k = await kvLesen(p, key);
  if (!k || !k.value || typeof k.value !== "object") refus(`REFUS : la photo ${key} n'est pas dans ce monde.`);
  return k.value;
}

// ---------- le bloc DO : toutes les écritures d'un geste, en une transaction ----------
const MARKE = "$offb$";
/** Une porte de lignes (kv_zeilen_setzen ou akten_zeilen_setzen) ; refus = exception (tout est annulé). */
export function tuerAufruf(tuer, key, aenderungen, entfernen = null, label = key) {
  if (!["kv_zeilen_setzen", "akten_zeilen_setzen"].includes(tuer)) throw new Error(`porte inconnue ${tuer}`);
  const arg = tuer === "kv_zeilen_setzen"
    ? `${lit(key)}, ${lit(JSON.stringify(aenderungen))}::jsonb, ${entfernen ? `${lit(JSON.stringify(entfernen))}::jsonb` : "null"}`
    : `${lit(key)}, ${lit(JSON.stringify(aenderungen))}::jsonb`;
  return `r := public.${tuer}(${arg});
  if coalesce((r ->> 'ok')::boolean, false) is not true then
    raise exception 'OFFB_REFUS % : %', ${lit(label)}, left(r::text, 400);
  end if;`;
}
/** Une semaine par la porte de l'app (tables + copie KV dans la même transaction), CAS = les empreintes lues. */
export function wocheAufruf(tag, kompakt, gelesen, kvVersion) {
  const key = `plan:week:${tag}`;
  const kvCas = kvVersion == null ? "" : `if (select version from public.app_state where key = ${lit(key)}) is distinct from ${Number(kvVersion)} then
    raise exception 'OFFB_REFUS % : la copie KV a bougé depuis la lecture', ${lit(key)};
  end if;`;
  return `${kvCas}
  r := public.plan_woche_schreiben_zeile(${lit(tag)}, ${lit(JSON.stringify(kompakt))}::jsonb, ${gelesen == null ? "null" : `${lit(JSON.stringify(gelesen))}::jsonb`});
  if coalesce((r ->> 'ok')::boolean, false) is not true or coalesce(r ->> 'kv', '') <> 'server' then
    raise exception 'OFFB_REFUS % : %', ${lit(key)}, left((r - 'woche')::text, 400);
  end if;`;
}
export function doBlock(akteur, aufrufe) {
  const body = `declare r jsonb;
begin
  perform set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(akteur), role: "authenticated" }))}, true);
  ${aufrufe.join("\n  ")}
end`;
  if (body.includes(MARKE)) throw new Error("une valeur contient le délimiteur du bloc");
  return `do ${MARKE}\n${body}\n${MARKE}`;
}
export async function doAusfuehren(p, sqlText) {
  try { await p.schreiben(sqlText); }
  catch (e) {
    const m = String(e && e.message ? e.message : e);
    refus(`REFUS du serveur — la transaction entière est annulée, RIEN n'est écrit : ${m.slice(0, 600)}`, 1);
  }
}

// ---------- la trace ----------
export function spurBauen({ werkzeug, domaene, aktion, ref, details, grund, jetzt = new Date() }) {
  return { id: `${werkzeug}-${jetzt.getTime()}-${Math.random().toString(36).slice(2, 10)}`, ts: jetzt.toISOString(), domaene, aktion,
    akteur: "Werkzeug", rolle: `Werkzeug · ${werkzeug}`, ref, details, grund, demo: false };
}
export async function spurProbe(p, akteur, spur) {
  const vp = await verlaufProbe(rahmenPorte(p), akteur, [spur]);
  if (!vp.ok) refus(`REFUS : la trace serait refusée par la porte du Verlauf (essai à blanc annulé) : ${vp.fehler}\n  Rien n'est écrit.`);
  console.log("  essai à blanc de la trace (verlauf_anhaengen, annulé) : acceptée");
}
/** La trace APRÈS : rend null, ou le message d'échec (le fichier de secours la garde). */
export async function spurSchreiben(p, akteur, spur, { weltKurz, ts, werkzeug, photoKey }) {
  try { await verlaufAnhaengen(rahmenPorte(p), akteur, spur, { schonGetan: `L'écriture EST faite. Photo ${photoKey}.` }); return null; }
  catch (e) {
    const fehler = e && e.message ? e.message : String(e);
    try { secoursSchreiben({ weltKurz, ts, werkzeug, akteur, photo: photoKey, fehler, spuren: [spur] }); }
    catch (x) { console.error(`ÉCHEC : le fichier de secours n'a pas pu être écrit (${x && x.message ? x.message : x}).`); }
    return fehler;
  }
}

/** Lance un outil : imprime l'argv, traduit `Ende` en code de sortie. */
export async function laufen(fn, argv, opts) {
  console.log(`argv : ${argv.join(" ")}`);
  try { await fn(argv, opts || {}); return 0; }
  catch (e) {
    if (e instanceof Ende) { (e.code === 0 ? console.log : console.error)(e.message); return e.code; }
    console.error(`ÉCHEC : ${e && e.message ? e.message : e}`); return 1;
  }
}
