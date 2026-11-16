#!/usr/bin/env node
// ============================================================
//  r355 · EXT-30 (28.10.2026) — WAS TRÄGT DIE MEGABYTES VON `state:dokumente` ?
//
//  Reine Lese-Bank (Entscheid A, Koordinator #20 6479167889). Sie misst je
//  Feld der Fiche, wie viele Bytes der Katalog dort trägt, und zählt
//  `unterschriften[].bild` getrennt. Der Bericht nennt Feldnamen und Zahlen,
//  NIE einen Wert.
//
//  Zwei Wege, dieselben Zahlen (Bank r355-dokumente-anteile) :
//   · `dokumenteAnteile(roh)` : der Wert als JSON-Text (lokal, Fixture) ;
//   · `DOKUMENTE_ANTEILE_SQL` : nur SELECT, für den Deploy-Agenten (später,
//     nur lesend). `json` und nicht `jsonb` : `jsonb::text` schreibt den Text
//     neu (Leerzeichen) und die Bytes stimmten nicht mehr.
//
//  Aufruf lokal : node scripts/r355/dokumente-anteile.mjs <datei.json>
// ============================================================
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const bytes = (s) => Buffer.byteLength(s, "utf8");

/** Zusammensetzung je Feld ; `null`, wenn der Wert kein Katalog (Array) ist. */
export function dokumenteAnteile(roh) {
  if (typeof roh !== "string" || !roh) return null;
  let liste;
  try { liste = JSON.parse(roh); } catch { return null; }
  if (!Array.isArray(liste)) return null;
  const je = new Map();
  let bilder = 0, bilderBytes = 0;
  for (const d of liste) {
    if (!d || typeof d !== "object" || Array.isArray(d)) continue;
    for (const [feld, wert] of Object.entries(d)) {
      const b = bytes(JSON.stringify(wert) ?? "null");
      const alt = je.get(feld) || { n: 0, bytes: 0 };
      je.set(feld, { n: alt.n + 1, bytes: alt.bytes + b });
    }
    for (const u of Array.isArray(d.unterschriften) ? d.unterschriften : []) {
      if (u && typeof u.bild === "string") { bilder += 1; bilderBytes += bytes(JSON.stringify(u.bild)); }
    }
  }
  const felder = [...je].map(([feld, v]) => ({ feld, n: v.n, bytes: v.bytes }))
    .sort((a, b) => b.bytes - a.bytes || a.feld.localeCompare(b.feld));
  return { bytes: bytes(roh), fichen: liste.length, felder, bilder: { anzahl: bilder, bytes: bilderBytes } };
}

export const DOKUMENTE_ANTEILE_SQL = `
with fichen as (
  select d from public.app_state a,
       json_array_elements(case when json_typeof(a.value::json) = 'array' then a.value::json else '[]'::json end) d
   where a.key = 'state:dokumente')
select f.key feld, count(*)::int n, sum(octet_length(f.value::text))::bigint bytes
  from fichen, json_each(case when json_typeof(d) = 'object' then d else '{}'::json end) f
 group by 1
union all
select 'unterschriften[].bild', count(*)::int, coalesce(sum(octet_length((u -> 'bild')::text)), 0)::bigint
  from fichen,
       json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                then d -> 'unterschriften' else '[]'::json end) u
 where json_typeof(u) = 'object' and json_typeof(u -> 'bild') = 'string'
 order by 3 desc`;

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const datei = process.argv[2];
  if (!datei) { console.error("Aufruf : node scripts/r355/dokumente-anteile.mjs <datei.json>"); process.exit(2); }
  const a = dokumenteAnteile(readFileSync(datei, "utf8"));
  if (!a) { console.error("kein Katalog (Array) in der Datei"); process.exit(1); }
  console.log(JSON.stringify(a, null, 2));
}
