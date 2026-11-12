// 14.10.2026, le propriétaire : « la fonction 310 (SAT) doit être complètement
// supprimée de l'app, et la définition de SAS adaptée » (SAS =
// Schaltantragsteller). Ce script lit les deux magasins qui portent la
// fonction (KV app:stammdaten / state:verwaltung / state:lohnsaetze, et la
// table `mitarbeiter`), montre ce qu'il changerait, et n'écrit QUE avec
// --anwenden (CAS sur la version KV, égalité sur l'ancienne valeur en table).
//   node f310-entfernen.mjs <racine> <production|staging> [--anwenden]
import { pathToFileURL } from "node:url";
import path from "node:path";
import fs from "node:fs";

const REPO = process.argv[2]; const WELT = process.argv[3]; const ANWENDEN = process.argv.includes("--anwenden");
if (!["production", "staging"].includes(WELT)) throw new Error("monde ?");
const { sql } = await import(pathToFileURL(path.join(REPO, "scripts/v10/balayage/sql-mondes.mjs")).href);
const OUT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const dollar = (s) => "$f310$" + s + "$f310$";
const ist310 = (f) => /^310\b/.test(String(f || "").trim()) || /^SAT$/i.test(String(f || "").trim());
const ist300 = (f) => /^300\b/.test(String(f || "").trim());
/** 310 SAT → 300 SAS, sans doublon, à la même place. */
function funktionenOhne310(liste) {
  if (!Array.isArray(liste) || !liste.some(ist310)) return null;
  const out = [];
  for (const f of liste) {
    if (ist310(f)) { if (!liste.some(ist300) && !out.some(ist300)) out.push("300 SAS"); continue; }
    out.push(f);
  }
  return out;
}
const bericht = { welt: WELT, anwenden: ANWENDEN, zeit: new Date().toISOString(), kv: {}, tabelle: {} };
const kvLesen = async (k) => { const r = await sql(WELT, `select value, version from public.app_state where key='${k}'`); return r.length ? { v: JSON.parse(r[0].value), version: r[0].version, roh: r[0].value } : null; };
async function kvSchreiben(k, alt, neu) {
  const json = JSON.stringify(neu);
  bericht.kv[k] = { ...(bericht.kv[k] || {}), version_vorher: alt.version, laenge_vorher: alt.roh.length, laenge_nachher: json.length };
  fs.writeFileSync(path.join(OUT, `f310-vorher-${WELT}-${k.replace(/[^a-z0-9]/gi, "_")}.json`), alt.roh);
  if (!ANWENDEN) return;
  const u = await sql(WELT, `update public.app_state set value = ${dollar(json)}, version = version + 1, updated_at = now() where key = '${k}' and version = ${alt.version} returning version`);
  bericht.kv[k].version_nachher = u[0] ? u[0].version : "CAS REFUSÉ";
  if (!u[0]) throw new Error("CAS refusé sur " + k);
}

// ① app:stammdaten
const sd = await kvLesen("app:stammdaten");
{
  const v = JSON.parse(JSON.stringify(sd.v));
  const fkt = Array.isArray(v.funktionen) ? v.funktionen : [];
  const weg = fkt.filter((f) => String(f.code) === "310");
  v.funktionen = fkt.filter((f) => String(f.code) !== "310");
  let ma = 0;
  for (const m of v.mitarbeiter || []) { const n = funktionenOhne310(m.funktionen); if (n) { m.funktionen = n; ma++; } }
  let komb = 0;
  for (const k of v.kombinationen || []) if (String(k.erste) === "300" && /Selbstsicherung/.test(k.name || "")) { k.name = k.name.replace("Sakra Selbstsicherung", "Schaltantragsteller"); komb++; }
  bericht.kv["app:stammdaten"] = { funktion_310_entfernt: weg, mitarbeiter_umgeschrieben: ma, kombinationen_umbenannt: komb };
  await kvSchreiben("app:stammdaten", sd, v);
}
// ② state:verwaltung
const vw = await kvLesen("state:verwaltung");
{
  const v = JSON.parse(JSON.stringify(vw.v));
  let ma = 0;
  for (const [id, l] of Object.entries(v.maFunktionen || {})) { const n = funktionenOhne310(l); if (n) { v.maFunktionen[id] = n; ma++; } }
  const typen = Array.isArray(v.dokumentTypen) ? v.dokumentTypen : [];
  const weg = typen.filter((t) => (t.voraussetzungFuerFunktionen || []).map(String).includes("310") || /\b310\b|\bSAT\b/.test(t.name || ""));
  v.dokumentTypen = typen.filter((t) => !weg.includes(t)).map((t) => /Sakra Selbstsicherung/.test(t.name || "") ? { ...t, name: t.name.replace("Sakra Selbstsicherung", "Schaltantragsteller") } : t);
  // le propriétaire, 14.10.2026 : « la 310 doit complètement disparaître de tout » —
  // le type de Prüfungsschein 310 est RETIRÉ (pas de Papierkorb) ; aucun
  // document ne le référence (mesuré). Le fichier f310-vorher-*.json du
  // scratchpad garde l'état d'avant.
  const korb = Array.isArray(v.dokumentTypenPapierkorb) ? v.dokumentTypenPapierkorb : [];
  const korbWeg = korb.filter((t) => t && (/\b310\b|\bSAT\b/.test(t.name || "") || (t.voraussetzungFuerFunktionen || []).map(String).includes("310")));
  v.dokumentTypenPapierkorb = korb.filter((t) => !korbWeg.includes(t));
  const umbenannt = v.dokumentTypen.filter((t, i) => t !== typen.filter((x) => !weg.includes(x))[i]).map((t) => t.name);
  const docs = []; for (const [maId, liste] of Object.entries(v.maDokumente || {})) for (const d of (Array.isArray(liste) ? liste : [])) if (weg.some((t) => t.id === d.typId)) docs.push({ maId, id: d.id });
  if (docs.length) throw new Error("des documents référencent encore le type 310 : " + JSON.stringify(docs));
  bericht.kv["state:verwaltung"] = { maFunktionen_umgeschrieben: ma, dokumentTypen_entfernt: weg.map((t) => t.name), papierkorb_entfernt: korbWeg.map((t) => t.name), dokumentTypen_umbenannt: umbenannt, maDokumente_dieser_typen: docs };
  await kvSchreiben("state:verwaltung", vw, v);
}
// ②bis state:notifv2 : les textes « Funktionen bestätigt » qui listent « 310 SAT »
const nv = await kvLesen("state:notifv2");
if (nv && Array.isArray(nv.v)) {
  const v = JSON.parse(JSON.stringify(nv.v));
  let n = 0;
  for (const a of v) if (a && typeof a.text === "string" && /310 SAT/.test(a.text)) { a.text = a.text.split(/,\s*/).filter((t) => !/^310\b/.test(t.trim())).join(", "); n++; }
  bericht.kv["state:notifv2"] = { texte_umgeschrieben: n };
  if (n) await kvSchreiben("state:notifv2", nv, v); else bericht.kv["state:notifv2"].unveraendert = true;
}
// ③ state:lohnsaetze : die Zusatz-Schluessel "310" je Mitarbeiter
const lo = await kvLesen("state:lohnsaetze");
if (lo) {
  const v = JSON.parse(JSON.stringify(lo.v));
  let n = 0;
  for (const e of Object.values(v.loehne || {})) if (e && e.zusaetze && Object.prototype.hasOwnProperty.call(e.zusaetze, "310")) { delete e.zusaetze["310"]; n++; }
  if (v.funktionsZusaetze && Object.prototype.hasOwnProperty.call(v.funktionsZusaetze, "310")) { delete v.funktionsZusaetze["310"]; n++; }
  bericht.kv["state:lohnsaetze"] = { zusatz_310_entfernt: n };
  if (n) await kvSchreiben("state:lohnsaetze", lo, v); else bericht.kv["state:lohnsaetze"].unveraendert = true;
}
// ④ Tabelle mitarbeiter.funktionen (text[])
{
  const zeilen = await sql(WELT, "select id, name, funktionen from public.mitarbeiter where array_to_string(funktionen, ',') like '%310%'");
  const plan = zeilen.map((z) => ({ id: z.id, name: z.name, vorher: z.funktionen, nachher: funktionenOhne310(z.funktionen) })).filter((z) => z.nachher);
  bericht.tabelle.mitarbeiter = { zeilen: plan.length, namen: plan.map((z) => z.name) };
  fs.writeFileSync(path.join(OUT, `f310-vorher-${WELT}-tabelle-mitarbeiter.json`), JSON.stringify(zeilen, null, 1));
  if (ANWENDEN) {
    let ok = 0;
    for (const z of plan) {
      const arr = "array[" + z.nachher.map((f) => dollar(f)).join(",") + "]::text[]";
      const alt = "array[" + z.vorher.map((f) => dollar(f)).join(",") + "]::text[]";
      const u = await sql(WELT, `update public.mitarbeiter set funktionen = ${arr}, updated_at = now() where id = '${z.id}' and funktionen = ${alt} returning id`);
      if (u[0]) ok++;
    }
    bericht.tabelle.mitarbeiter.geschrieben = ok;
  }
  const dt = await sql(WELT, "select id, name from public.dokument_typen where name ilike '%310%' or name ilike '%SAT %' or voraussetzung_fuer_funktionen::text like '%310%'");
  bericht.tabelle.dokument_typen_310 = dt;
}
// ⑤ Nachher
if (ANWENDEN) {
  const n = await sql(WELT, `select (select count(*) from public.mitarbeiter where array_to_string(funktionen, ',') like '%310%') as tabelle_310,
    (select count(*) from public.app_state where key in ('app:stammdaten','state:verwaltung','state:lohnsaetze') and (value like '%310 SAT%' or value like '%"310"%')) as kv_310`);
  bericht.nachher = n[0];
}
fs.writeFileSync(path.join(OUT, `f310-bericht-${WELT}${ANWENDEN ? "-angewendet" : "-trocken"}.json`), JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
