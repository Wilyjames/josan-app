// ============================================================
//  LOT « RÉPARATION DES DONNÉES » (06.11.2026) — LE CADRE COMMUN DES OUTILS
//  R1…R4. Les garanties d'octobre (woche-ersetzen.mjs), une fois pour toutes :
//
//   · TOUTE LECTURE EST UNE REQUÊTE NOMMÉE. `--abfragen` imprime le fichier
//     de requêtes (JSON { nom: sql }), toutes en LECTURE SEULE : le
//     coordinateur l'exécute par la voie read-only et rend { nom: lignes }.
//     `--lesen-aus=<fichier>` rejoue l'outil sur ce fichier (essai à blanc) ;
//     une requête absente du fichier est un REFUS, jamais un « vide ».
//   · L'ÉCRITURE EST VERROUILLÉE DANS LE CODE (REPARATUR_FREIGEGEBEN) ; avec
//     --lesen-aus elle est refusée en dur ; elle exige la preuve que le rôle
//     voit toute la base (sichtLesen) ; une PHOTO backup:daten-reparatur:… est
//     posée et relue avant la première écriture ; jamais de DELETE, jamais
//     d'upsert sans version : chaque écriture est la porte de l'app.
//   · `--pruefen=<ts>` relit après l'écriture, en lecture seule.
//   · Codes : 0 plan / écriture / 0 écart ; 1 le monde a bougé, un écart,
//     une écriture a échoué ; 2 arguments, accès, refus : rien n'est touché.
// ============================================================
import { readFileSync } from "node:fs";
import { refs, sql as sqlMonde } from "../v10/balayage/sql-mondes.mjs";
import { sichtLesen, appStateAnlegen } from "../dispo/woche-ersetzen.mjs";

export const REPARATUR_FREIGEGEBEN = false;
export const PHOTO_PREFIX = "backup:daten-reparatur:";
export const REF_NAME = { prod: "production", staging: "staging" };
export const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
export const jsonOderNull = (v) => { if (v == null) return null; if (typeof v === "object") return v; try { return JSON.parse(v); } catch { return null; } };

/** Une sortie qui s'arrête : le banc l'attrape, l'outil sort avec ce code. */
export class Ende extends Error { constructor(code, text) { super(text); this.code = code; } }
export const refus = (text, code = 2) => { throw new Ende(code, text); };

/** Une requête de LECTURE : un seul énoncé, select/with, aucun mot qui écrit
 *  hors des chaînes. Une porte qui écrit est refusée avant d'être envoyée. */
export function nurLesend(q) {
  //  La seule fonction de réglage admise : les claims d'un profil, pour lire
  //  par une porte de l'app (dokument_lesen…) avec ses droits.
  const ohne = String(q).replace(/set_config\('request\.jwt\.claims', '(?:[^']|'')*', true\)/g, "1")
    .replace(/'(?:[^']|'')*'/g, "''").trim();
  if (!/^(select|with)\b/i.test(ohne)) return false;
  if (/;\s*\S/.test(ohne)) return false;
  return !/\b(insert|update|delete|merge|truncate|drop|alter|create|grant|revoke|copy|call|do)\b/i.test(ohne)
    //  06.11 (relecture R6) : verlauf_anhaengen écrit — « anhaengen » est dans la liste ; et les autres portes qui écrivent par select.
    && !/(setzen|senden|schreiben|anlegen|anhaengen|ablegen|rueckfuellen|angleichen|entfernen|loeschen|zurueckziehen|nachziehen|upsert|set_config)"?\s*\(/i.test(ohne);   // tour 3 (m-8) : aussi l'identifiant entre guillemets, public."verlauf_anhaengen"(
}

export function argvLesen(argv) {
  const argOf = (nom) => { const a = argv.find((x) => x.startsWith(`--${nom}=`)); return a ? a.slice(nom.length + 3) : ""; };
  const hatFlag = (nom) => argv.includes(`--${nom}`);
  return { argOf, hatFlag };
}

/** La porte d'un outil : lecture nommée (fichier ou base), écriture à part. */
export function porteOeffnen({ weltKurz, lesenAus, sqlTuer }) {
  if (lesenAus) {
    let d;
    try { d = JSON.parse(readFileSync(lesenAus, "utf8")); }
    catch (e) { refus(`REFUS : --lesen-aus ne se lit pas : ${lesenAus} (${e && e.message ? e.message : e})`); }
    return {
      datei: true,
      abfrage: async (name) => {
        if (!d || typeof d !== "object" || !Object.prototype.hasOwnProperty.call(d, name)) refus(`REFUS : la requête « ${name} » manque dans ${lesenAus} (une requête absente n'est pas un résultat vide). Rien n'est écrit.`);
        if (!Array.isArray(d[name])) refus(`REFUS : « ${name} » dans ${lesenAus} n'est pas une liste de lignes. Rien n'est écrit.`);
        return d[name];
      },
      schreiben: async () => refus("REFUS : essai à blanc, aucune écriture."),
      roh: null,
    };
  }
  const welt = REF_NAME[weltKurz];
  const sqlFn = sqlTuer || sqlMonde;
  if (!sqlTuer && !refs[welt]) refus(`REFUS : aucune référence pour « ${welt} » dans le .env du dépôt.`);
  return {
    datei: false, welt,
    abfrage: async (name, q) => {
      if (!nurLesend(q)) refus(`REFUS : la requête « ${name} » n'est pas une lecture. Rien n'est envoyé.`);
      let l;
      try { l = await sqlFn(welt, q); }
      catch (e) { refus(`REFUS : la lecture « ${name} » a échoué (${e && e.message ? e.message : e}). Rien n'est écrit.`); }
      if (!Array.isArray(l)) refus(`REFUS : la lecture « ${name} » est illisible. Rien n'est écrit.`);
      return l;
    },
    schreiben: async (q) => sqlFn(welt, q),
    roh: sqlFn,
  };
}

/** Le verrou, la preuve de visibilité, la photo relue : ce qui précède toute écriture. */
export async function sichtBeweisen(porte, { freigabe }) {
  if (porte.datei) refus("REFUS : --lesen-aus est un essai à blanc ; --anwenden y est interdit.");
  if (!(REPARATUR_FREIGEGEBEN || freigabe)) refus("REFUS : --anwenden est verrouillé dans le code jusqu'au signal du coordinateur (REPARATUR_FREIGEGEBEN = false).");
  const sicht = await sichtLesen(porte.roh, porte.welt);
  if (!sicht.beweis) refus(`REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la table app_state${sicht.fehler ? ` (${sicht.fehler})` : ""} ; une ligne cachée se lirait comme absente. Rien n'est écrit.`);
  console.log(`  visibilité : rôle ${sicht.rolle} voit toute la base (RLS contournée ou absente)`);
  porte.sichtBewiesen = true;
}
export async function vorDemSchreiben(porte, { hatFlag, freigabe }, photoKey, photo) {
  if (!porte.sichtBewiesen) await sichtBeweisen(porte, { freigabe });
  await appStateAnlegen(porte.roh, porte.welt, photoKey, JSON.stringify(photo));
  const r = await porte.roh(porte.welt, `select value from public.app_state where key = ${lit(photoKey)}`);
  const relu = jsonOderNull(Array.isArray(r) && r[0] ? r[0].value : null);
  if (!relu || JSON.stringify(relu) !== JSON.stringify(jsonOderNull(JSON.stringify(photo)))) refus(`REFUS : la photo ${photoKey} ne se relit pas. AUCUNE écriture.`, 1);
  console.log(`  photo ${photoKey} écrite ET relue`);
  void hatFlag;
}

/** --pruefen : la preuve de visibilité, puis la photo de l'écriture. */
export async function photoFuerPruefen(porte, photoKey) {
  if (porte.datei) refus("REFUS : --pruefen relit la base ; --lesen-aus y est interdit.");
  const sicht = await sichtLesen(porte.roh, porte.welt);
  if (!sicht.beweis) refus(`REFUS : le rôle ${sicht.rolle} ne prouve pas qu'il voit toute la base. Rien n'est comparé.`);
  const r = await porte.abfrage("photo", `select value, version from public.app_state where key = ${lit(photoKey)}`);
  const p = jsonOderNull(r[0] ? r[0].value : null);
  if (!p) refus(`REFUS : ${photoKey} est absente. Rien n'est comparé.`);
  return p;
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

export const zeitstempel = () => new Date().toISOString().replace(/[:.]/g, "-");

// ------------------------------------------------------------
//  06.11.2026 (coordinateur) — LE PROFIL QUI PORTE UNE ÉCRITURE DE
//  RÉPARATION EST NOMMÉ, JAMAIS CHOISI. Avant : « le premier profil
//  disposition/master actif », ce qui pouvait être un compte de test que
//  le propriétaire va désactiver. Maintenant --akteur=<uuid> est obligatoire ; refus
//  s'il manque, si le profil n'existe pas ou n'est pas actif, ou si c'est un
//  compte de test (@josan-test.invalid).
// ------------------------------------------------------------
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function akteurArg(argOf) {
  const a = argOf("akteur");
  if (!a) refus("REFUS : --akteur=<uuid> est obligatoire pour écrire (le profil de le propriétaire, donné au lancement). Rien n'est lu ni écrit.");
  if (!UUID.test(a)) refus(`REFUS : --akteur=${a} n'est pas un uuid. Rien n'est lu ni écrit.`);
  return a.toLowerCase();
}
//  06.11 (le propriétaire) : « utiliser n'importe quel profil, il y a les profils test
//  également ». Un compte de test est admis SEULEMENT avec --testkonto-erlaubt,
//  et c'est dit ; sans le drapeau, la règle du coordinateur tient.
export async function akteurPruefen(porte, id, { testErlaubt = false } = {}) {
  const r = await porte.abfrage("akteur", `select id::text as id, aktiv, email from public.profiles where id = ${lit(id)}::uuid`);
  if (r.length !== 1) refus(`REFUS : aucun profil ${id}. Rien n'est écrit.`);
  if (r[0].aktiv !== true) refus(`REFUS : le profil ${id} n'est pas actif. Rien n'est écrit.`);
  const test = /@josan-test\.invalid$/i.test(String(r[0].email || "").trim());
  if (test && testErlaubt) { console.log(`  ⚠ le profil ${id} est un compte de test (@josan-test.invalid), admis par --testkonto-erlaubt (décision de le propriétaire, 06.11)`); return id; }
  if (test) refus(`REFUS : le profil ${id} est un compte de test (@josan-test.invalid) ; une réparation ne le porte pas sans --testkonto-erlaubt. Rien n'est écrit.`);
  console.log(`  écriture portée par le profil ${id} (actif)`);
  return id;
}

/** 06.11 (coordinateur) : la commande de relecture imprimée après une écriture
 *  doit se JOUER telle quelle — avec --akteur (et --testkonto-erlaubt s'il a
 *  servi) quand --pruefen les exige. */
export function relecture(skript, weltKurz, ts, { akteur = null, testkonto = false } = {}) {
  return `node scripts/reparatur/${skript} --welt=${weltKurz} --pruefen=${ts}${akteur ? ` --akteur=${akteur}` : ""}${akteur && testkonto ? " --testkonto-erlaubt" : ""}`;
}

/** Les droits d'un profil pour une porte de l'app (auth.uid()), dans la même requête. */
export const claimsVon = (id) => `with c as materialized (select set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(id), role: "authenticated" }))}, true) as x)`;

// ------------------------------------------------------------
//  06.11 (relecture adverse du coordinateur, MAJEUR) — LA TRACE AU VERLAUF
//  PASSE PAR LA PORTE DE L'APP. En prod et au staging, read_from.verlauf =
//  tables : le Verlauf se lit dans event_log. Réécrire le texte de
//  state:eventlog (fenêtre vive de 500, pleine en prod) jetait ce qui
//  déborde et restait invisible à l'app. verlauf_anhaengen écrit event_log,
//  au nom du profil --akteur, idempotente par l'id. La trace est RELUE ; si
//  elle manque, l'outil sort en ÉCHEC (rc 1), en disant ce qui EST fait.
// ------------------------------------------------------------
//  06.11 (relecture R6, « A ») : LA TRACE ÉPROUVÉE AVANT TOUTE ÉCRITURE. Les
//  entrées passent par verlauf_anhaengen, au nom de l'akteur, dans un bloc
//  ANNULÉ (exception finale) : la porte juge id, aktion, longueurs, profil
//  actif — rien ne reste. Rend { ok } | { ok: false, fehler }.
export const VERLAUF_PROBE_OK = "VERLAUF_PROBE_OK_ANNULE";
export function verlaufProbeSql(akteurId, eintraege) {
  const liste = (eintraege || []).map((e) => ({ demo: false, ...e }));
  const body = `begin
  perform set_config('request.jwt.claims', ${lit(JSON.stringify({ sub: String(akteurId), role: "authenticated" }))}, true);
  perform public.verlauf_anhaengen(${lit(JSON.stringify(liste))}::jsonb);
  raise exception '${VERLAUF_PROBE_OK}';
end`;
  if (body.includes("$verlauf_probe$")) throw new Error("une trace contient le délimiteur de l'essai à blanc");
  return `do $verlauf_probe$\n${body}\n$verlauf_probe$`;
}
export async function verlaufProbe(porte, akteurId, eintraege) {
  //  Une par une : la porte borne l'appel entier (512 Kio), et l'entrée fautive est nommée.
  for (const e of eintraege || []) {
    let q;
    try { q = verlaufProbeSql(akteurId, [e]); } catch (x) { return { ok: false, aktion: e.aktion, fehler: x.message }; }
    let fertig = false;
    try { await porte.schreiben(q); fertig = true; }
    catch (x) {
      const m = x && x.message ? x.message : String(x);
      if (!m.includes(VERLAUF_PROBE_OK)) return { ok: false, aktion: e.aktion, fehler: m.slice(0, 300) };
    }
    if (fertig) return { ok: false, aktion: e.aktion, fehler: "l'essai à blanc de la trace s'est terminé sans son exception d'annulation" };
  }
  return { ok: true };
}

/** Une porte minimale pour verlaufAnhaengen, depuis une fonction SQL (welt, q) des outils hors cadre (scripts/dispo). */
export const verlaufPorte = (sqlFn, welt) => ({ schreiben: (q) => sqlFn(welt, q), abfrage: async (_name, q) => sqlFn(welt, q) });
export async function verlaufAnhaengen(porte, akteurId, eintrag, { schonGetan = "" } = {}) {
  const e = { demo: false, ...eintrag };
  const fehl = (warum) => refus(`ÉCHEC : la trace « ${e.aktion} » au Verlauf manque (${warum}).${schonGetan ? ` ${schonGetan}` : ""}`, 1);
  let r;
  try { r = await porte.schreiben(`${claimsVon(akteurId)} select public.verlauf_anhaengen(${lit(JSON.stringify([e]))}::jsonb) as r from c`); }
  catch (x) { fehl(`verlauf_anhaengen : ${String(x && x.message ? x.message : x).slice(0, 200)}`); }
  const d = jsonOderNull(r && r[0] ? r[0].r : null) || {};
  if (Number(d.neu || 0) + Number(d.bereits || 0) < 1) fehl(`verlauf_anhaengen rend ${JSON.stringify(d)}`);
  const z = await porte.abfrage("verlauf:relu", `select 1 from public.event_log where idempotenz_key = ${lit(`verlauf:${e.id}`)}`);
  if (z.length !== 1) fehl("la ligne event_log ne se relit pas");
  console.log(`  · trace « ${e.aktion} » au Verlauf (event_log, verlauf_anhaengen, relue)`);
  return d;
}
