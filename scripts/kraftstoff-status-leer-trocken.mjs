#!/usr/bin/env node
// =============================================================================
// AUDIT 05.11.2026 · LOT E7 · AUD-BACK-G6-013 — TROCKEN (lecture seule) :
// combien de lignes de public.kraftstoff_kv_eintraege ont un statut VIDE ou
// HORS LISTE, là où le modèle en porte un. Rien n'est écrit, nulle part :
// le script ne fait que COMPTER (aucune ligne existante n'est réécrite — ce
// sera, s'il le faut, une décision du propriétaire).
//
// Les familles (quelle, teil) et leur liste fermée (lue dans le code :
// src/modules/kraftstoff/repository.js, logic.js#ZUORDNUNG_STATUS) :
//   state:fuelreq / anfragen        : eingereicht, angenommen, abgelehnt, ausgezahlt, beleg_erhalten, abgeschlossen (logic.js#KRAFTSTOFF_STATUS)
//   state:fuelreq / belege          : fehlt, eingereicht, geprueft
//   state:fuelreq / rueckzahlungen  : offen, erledigt
//   state:fuelreq / lohnabzuege     : vorgeschlagen, bestaetigt, abgelehnt, storniert
//   state:tankbelegzuordnung / ''   : vorschlag, freigegeben
// Les autres collections (transaktionen, bewegungen, konten, chats,
// belegverluste, verbrauchRegeln) n'ont PAS de statut dans le modèle : leurs
// lignes sont comptées à part (« ohne_statusmodell »), jamais comme fautes.
//
// USAGE
//   node scripts/kraftstoff-status-leer-trocken.mjs
//       → imprime le SQL à coller dans l'éditeur SQL Supabase / psql ; il
//         s'ouvre par « begin transaction read only; » et se ferme par « rollback; ».
//   node scripts/kraftstoff-status-leer-trocken.mjs --zeilen export.json
//       → compte depuis un export JSON des lignes ([{ quelle, teil, eintrag_id,
//         status }], p. ex. « select quelle, teil, eintrag_id, status from
//         public.kraftstoff_kv_eintraege » exporté en JSON) ; rien n'est lu en base.
// SORTIE : par (quelle, teil) : lignes, statut_leer, statut_ungueltig,
//          valeurs hors liste ; total des fautes.
// =============================================================================
import fs from "node:fs";
import process from "node:process";
import { fileURLToPath } from "node:url";

export const STATUS_LISTEN = Object.freeze({
  "state:fuelreq|anfragen": ["eingereicht", "angenommen", "abgelehnt", "ausgezahlt", "beleg_erhalten", "abgeschlossen"],
  "state:fuelreq|belege": ["fehlt", "eingereicht", "geprueft"],
  "state:fuelreq|rueckzahlungen": ["offen", "erledigt"],
  "state:fuelreq|lohnabzuege": ["vorgeschlagen", "bestaetigt", "abgelehnt", "storniert"],
  "state:tankbelegzuordnung|": ["vorschlag", "freigegeben"],
});

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

/** Le SQL de comptage (lecture seule, une seule requête SELECT). */
export function trockenSql() {
  const werte = Object.entries(STATUS_LISTEN)
    .map(([k, l]) => { const [quelle, teil] = k.split("|"); return `(${lit(quelle)}, ${lit(teil)}, array[${l.map(lit).join(", ")}]::text[])`; })
    .join(",\n         ");
  return `begin transaction read only;
-- AUD-BACK-G6-013 (LOT E7) : statut vide / hors liste dans kraftstoff_kv_eintraege — COMPTE seulement
with liste(quelle, teil, erlaubt) as (
  values ${werte}
)
select e.quelle, e.teil,
       count(*)::int as zeilen,
       count(*) filter (where l.erlaubt is not null and nullif(btrim(coalesce(e.status, '')), '') is null)::int as statut_leer,
       count(*) filter (where l.erlaubt is not null and nullif(btrim(coalesce(e.status, '')), '') is not null
                          and not (e.status = any (l.erlaubt)))::int as statut_ungueltig,
       (l.erlaubt is null) as ohne_statusmodell,
       coalesce(array_agg(distinct e.status) filter (where l.erlaubt is not null and nullif(btrim(coalesce(e.status, '')), '') is not null
                          and not (e.status = any (l.erlaubt))), '{}') as werte_ausserhalb
  from public.kraftstoff_kv_eintraege e
  left join liste l on l.quelle = e.quelle and l.teil = e.teil
 group by e.quelle, e.teil, l.erlaubt
 order by e.quelle, e.teil;
rollback;
`;
}

/** Le même comptage, en JS, sur des lignes exportées. */
export function zaehlen(zeilen) {
  const out = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) {
    const k = `${z.quelle}|${z.teil ?? ""}`;
    const erlaubt = STATUS_LISTEN[k] || null;
    const o = out.get(k) || { quelle: z.quelle, teil: z.teil ?? "", zeilen: 0, statut_leer: 0, statut_ungueltig: 0, ohne_statusmodell: !erlaubt, werte_ausserhalb: [] };
    o.zeilen += 1;
    const s = String(z.status ?? "").trim();
    if (erlaubt) {
      if (!s) o.statut_leer += 1;
      else if (!erlaubt.includes(z.status)) { o.statut_ungueltig += 1; if (!o.werte_ausserhalb.includes(z.status)) o.werte_ausserhalb.push(z.status); }
    }
    out.set(k, o);
  }
  const familien = [...out.values()].sort((a, b) => (a.quelle + "|" + a.teil).localeCompare(b.quelle + "|" + b.teil));
  return { familien, fehler: familien.reduce((s, f) => s + f.statut_leer + f.statut_ungueltig, 0) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) {
  const i = process.argv.indexOf("--zeilen");
  if (i > 0) {
    const r = zaehlen(JSON.parse(fs.readFileSync(process.argv[i + 1], "utf8")));
    process.stdout.write(JSON.stringify(r, null, 1) + "\n");
  } else {
    process.stdout.write(trockenSql());
  }
}
