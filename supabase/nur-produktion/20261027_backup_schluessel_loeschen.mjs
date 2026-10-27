// =============================================================================
// supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs — les backup:* du KV
// =============================================================================
// UNE CORRECTION DE DONNÉES, PAS UNE MIGRATION. Décision du Inhaber (27.10.2026,
// « effacer la sauvegarde »), transmise par la coordination.
//
// MESURÉ EN PRODUCTION (lecture seule, 27.10) : 27 clés backup:*, 5,3 Mo,
// 12 préfixes (admin_reset 1,7 Mo, kw41-loeschen, verlauf-reset, woche-ersetzen…),
// la plus récente du 24.10 ; aucune des deux marques ; aucun bucket Storage.
//
// CE QUI EST EFFACÉ : les INSTANTANÉS — toute clé `backup:*` sauf les MARQUES
// que l'application lit comme un signal (src/lib/backup.js) :
//   backup:wiederherstellung_abbruch  (WIEDERHERSTELLUNG_ABBRUCH_KEY)
//   backup:rueckweg_verloren          (RUECKWEG_VERLOREN_KEY)
// Le banc vérifie que cette liste est celle du code.
//
// L'ORDRE, ET AUCUN RACCOURCI :
//  ① trockenlauf : nombre et taille par préfixe, marques listées (gardées) ;
//  ② export COMPLET des instantanés (key, value, version, updated_at, md5)
//     en JSON gzip, empreinte sha256 ;
//  ③ dépôt dans le bucket PRIVÉ `sicherung-privat` (public = false, aucune
//     policy : service_role seul), créé s'il manque ;
//  ④ le dépôt est RELU et comparé : sha256 des octets, puis chaque ligne
//     (md5) contre la base — un écart arrête tout ;
//  ⑤ l'effacement : UN bloc SQL atomique, qui recalcule l'ensemble et
//     n'efface que si les clés ET leurs md5 sont exactement celles de
//     l'export (une sauvegarde écrite entre-temps arrête tout) ; une ligne de
//     journal (nombre, octets, chemin, sha256).
// RETOUR : `--rollback --ja --datei <chemin> --sha256 <empreinte>` relit l'export du bucket,
// vérifie son sha256, et réinsère chaque clé absente (une clé recréée depuis
// n'est pas écrasée, elle est comptée).
//
//   node supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs --ref <ref>          trockenlauf
//   node supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs --ref <ref> --ja     export, relecture, effacement
//   node supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs --ref <ref> --rollback --ja --datei <chemin> --sha256 <empreinte>
// La clé service_role est demandée à l'API de gestion au moment du dépôt,
// gardée en mémoire, jamais imprimée ni écrite. Le jeton non plus.
// =============================================================================
import process from "node:process";
import { gzipSync, gunzipSync } from "node:zlib";
import { createHash } from "node:crypto";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";

export const MARKEN = Object.freeze(["backup:wiederherstellung_abbruch", "backup:rueckweg_verloren"]);
export const BUCKET = "sicherung-privat";
export const GRUND = "Inhaber 27.10.2026 : effacer la sauvegarde (backup:* du KV), export privé vérifié avant";

const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
const arr = (xs) => `array[${xs.map(lit).join(", ")}]::text[]`;
const sha256 = (buf) => createHash("sha256").update(buf).digest("hex");

const AUSWAHL = `a.key like 'backup:%' and a.key <> all (${arr(MARKEN)})`;

export function trockenSql() {
  return `select regexp_replace(a.key, '^(backup:[^:]+).*$', '\\1') as praefix, count(*)::int as n,
                 coalesce(sum(length(a.value)), 0)::bigint as bytes, max(a.updated_at) as neueste,
                 bool_or(a.key = any (${arr(MARKEN)})) as ist_marke
            from public.app_state a where a.key like 'backup:%' group by 1 order by 3 desc`;
}

/** L'export : chaque instantané avec son md5, dans l'ordre des clés. */
export function exportSql() {
  return `select a.key, a.value, a.version, a.updated_at, md5(coalesce(a.value, '')) as md5
            from public.app_state a where ${AUSWAHL} order by a.key`;
}

/** Le fichier d'export (octets gzip) et son empreinte. */
export function exportBauen(zeilen, { ref, am = new Date().toISOString() } = {}) {
  const inhalt = { art: "josan app_state backup:* export", ref, erstellt_am: am, anzahl: zeilen.length,
    marken_ausgenommen: MARKEN, zeilen };
  const bytes = gzipSync(Buffer.from(JSON.stringify(inhalt), "utf8"), { level: 9 });
  return { bytes, sha256: sha256(bytes), anzahl: zeilen.length };
}

/** La relecture : les octets relus = ceux déposés, et chaque ligne = la base. */
export function exportPruefen(bytes, erwartetSha, zeilenDb) {
  if (sha256(bytes) !== erwartetSha) throw new Error("Export : sha256 relu ≠ sha256 déposé");
  const inhalt = JSON.parse(gunzipSync(bytes).toString("utf8"));
  const db = new Map(zeilenDb.map((z) => [z.key, z.md5]));
  if (inhalt.zeilen.length !== zeilenDb.length) throw new Error(`Export : ${inhalt.zeilen.length} lignes relues, ${zeilenDb.length} en base`);
  for (const z of inhalt.zeilen) {
    const md5 = createHash("md5").update(z.value == null ? "" : z.value, "utf8").digest("hex");
    if (md5 !== z.md5 || db.get(z.key) !== md5) throw new Error(`Export : la ligne ${z.key} ne se relit pas à l'identique`);
  }
  return inhalt;
}

/** L'effacement : un bloc, atomique ; il n'efface QUE l'ensemble exporté. */
export function loeschenSql(zeilen, { pfad, sha, akteur = "Deploy-Agent (Release 2, backup:*)" }) {
  const paare = zeilen.map((z) => `(${lit(z.key)}, ${lit(z.md5)})`).join(",\n      ");
  return `do $bk$
declare v_ist int; v_gleich int; v_n int; v_bytes bigint;
begin
  create temp table _bk_export (key text primary key, md5 text) on commit drop;
  ${zeilen.length ? `insert into _bk_export values\n      ${paare};` : ""}
  select count(*) into v_ist from public.app_state a where ${AUSWAHL};
  select count(*) into v_gleich from public.app_state a join _bk_export e on e.key = a.key
   where md5(coalesce(a.value, '')) = e.md5;
  if v_ist <> ${zeilen.length} or v_gleich <> ${zeilen.length} then
    raise exception 'backup:* : la base (% clés, % identiques à l''export) n''est plus l''export (${zeilen.length}) — rien n''est effacé', v_ist, v_gleich;
  end if;
  select coalesce(sum(length(a.value)), 0) into v_bytes from public.app_state a join _bk_export e on e.key = a.key;
  delete from public.app_state a using _bk_export e where a.key = e.key and md5(coalesce(a.value, '')) = e.md5;
  get diagnostics v_n = row_count;
  if v_n <> ${zeilen.length} then raise exception 'backup:* : % clés effacées au lieu de ${zeilen.length}', v_n; end if;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'sicherung.backup_schluessel_geloescht', 'sicherung', 'backup_schluessel_geloescht', ${lit(akteur)}, ${lit(GRUND)},
          jsonb_build_object('anzahl', v_n, 'bytes', v_bytes, 'bucket', ${lit(BUCKET)}, 'pfad', ${lit(pfad)}, 'sha256', ${lit(sha)},
                             'marken_behalten', ${arr(MARKEN)}, 'skript', 'supabase/nur-produktion/20261027_backup_schluessel_loeschen.mjs'),
          false, 'backup_schluessel_loeschen');
  raise notice 'backup:* : % clé(s) effacée(s), % octets ; export %/%', v_n, v_bytes, ${lit(BUCKET)}, ${lit(pfad)};
end $bk$;`;
}

/** Le retour : chaque clé de l'export réinsérée si elle manque. */
export function rueckwegSql(inhalt, { pfad }) {
  const werte = inhalt.zeilen.map((z) =>
    `(${lit(z.key)}, ${z.value == null ? "null" : lit(z.value)}, ${z.version == null ? "null" : Number(z.version)}, ${lit(z.updated_at)}::timestamptz)`);
  return `do $bkr$
declare v_n int;
begin
  ${werte.length ? `insert into public.app_state (key, value, version, updated_at) values\n    ${werte.join(",\n    ")}\n  on conflict (key) do nothing;` : ""}
  get diagnostics v_n = row_count;
  insert into public.event_log (am, typ, domaene, aktion, akteur_name, grund, payload, demo, quelle_key)
  values (now(), 'sicherung.backup_schluessel_zurueck', 'sicherung', 'backup_schluessel_zurueck', 'Deploy-Agent',
          'backup:* : retour depuis l''export', jsonb_build_object('wieder', v_n, 'im_export', ${werte.length}, 'pfad', ${lit(pfad)}),
          false, 'backup_schluessel_loeschen');
  raise notice 'backup:* : % clé(s) réinsérée(s) sur %', v_n, ${werte.length};
end $bkr$;`;
}

export const BUCKET_SQL = `insert into storage.buckets (id, name, public) values (${lit(BUCKET)}, ${lit(BUCKET)}, false)
  on conflict (id) do nothing;
select id, public from storage.buckets where id = ${lit(BUCKET)};`;

// ------------------------------------------------------------------ réseau
async function sql(ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 400)}`);
  return JSON.parse(t);
}

async function serviceSchluessel(ref) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys?reveal=true`, {
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}` }, signal: AbortSignal.timeout(60_000) });
  if (!r.ok) throw new Error(`API-Keys ${r.status}`);
  const k = (await r.json()).find((x) => x.name === "service_role" || x.id === "service_role");
  if (!k || !k.api_key) throw new Error("service_role introuvable");
  return k.api_key;
}

export function speicherFuer(ref, schluessel) {
  const basis = `https://${ref}.supabase.co/storage/v1/object/${BUCKET}`;
  const kopf = { Authorization: `Bearer ${schluessel}`, apikey: schluessel };
  return {
    async hochladen(pfad, bytes) {
      const r = await fetch(`${basis}/${pfad}`, { method: "POST", headers: { ...kopf, "Content-Type": "application/gzip", "x-upsert": "false" },
        body: bytes, signal: AbortSignal.timeout(300_000) });
      if (!r.ok) throw new Error(`Storage hochladen ${r.status} : ${(await r.text()).slice(0, 200)}`);
    },
    async lesen(pfad) {
      const r = await fetch(`${basis}/${pfad}`, { headers: kopf, signal: AbortSignal.timeout(300_000) });
      if (!r.ok) throw new Error(`Storage lesen ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    },
  };
}

/** Le chemin complet ②→⑤, sur des dépendances injectables (le banc les joue). */
export async function exportierenUndLoeschen({ ref, abfrage, speicher, am = new Date().toISOString() }) {
  const zeilen = await abfrage(exportSql());
  const { bytes, sha256: sha } = exportBauen(zeilen, { ref, am });
  const pfad = `app_state-backup/${am.replace(/[:.]/g, "-")}_${sha.slice(0, 12)}.json.gz`;
  await abfrage(BUCKET_SQL);
  await speicher.hochladen(pfad, bytes);
  const relu = await speicher.lesen(pfad);
  exportPruefen(relu, sha, await abfrage(exportSql()));
  await abfrage(loeschenSql(zeilen, { pfad, sha }));
  return { pfad, sha256: sha, anzahl: zeilen.length, bytes: bytes.length };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) {
    console.error("--ref <référence du projet> obligatoire (staging ou production, en toutes lettres).");
    process.exit(2);
  }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt."); process.exit(2); }
  const abfrage = (q) => sql(ref, q);
  if (argv.includes("--rollback")) {
    const pfad = opt("--datei");
    const sha = opt("--sha256");
    if (!pfad || !argv.includes("--ja")) { console.error("--rollback exige --datei <chemin> --sha256 <empreinte> --ja"); process.exit(2); }
    const speicher = speicherFuer(ref, await serviceSchluessel(ref));
    const bytes = await speicher.lesen(pfad);
    if (!sha || sha256(bytes) !== sha) { console.error("Abbruch : sha256 de l'export ≠ attendu."); process.exit(3); }
    const inhalt = JSON.parse(gunzipSync(bytes).toString("utf8"));
    await abfrage(rueckwegSql(inhalt, { pfad }));
    console.log(`Rückweg : ${inhalt.zeilen.length} Schlüssel im Export, fehlende wieder eingefügt.`);
    return;
  }
  const gruppen = await abfrage(trockenSql());
  console.log(`Trockenlauf ${ref === PRODUKTION ? "PRODUKTION" : "STAGING"} :`);
  let n = 0, b = 0;
  for (const g of gruppen) {
    console.log(`  ${g.praefix.padEnd(34)} ${String(g.n).padStart(3)} Schlüssel  ${String(g.bytes).padStart(9)} Bytes  neueste ${String(g.neueste).slice(0, 10)}${g.ist_marke ? "  (MARKE, bleibt)" : ""}`);
    if (!g.ist_marke) { n += g.n; b += Number(g.bytes); }
  }
  const marken = (await abfrage(`select key from public.app_state where key = any (${arr(MARKEN)})`)).map((z) => z.key);
  console.log(`  zu löschen : ${n} Schlüssel, ${b} Bytes · Marken (bleiben) : ${marken.length ? marken.join(", ") : "keine vorhanden"}`);
  if (!argv.includes("--ja")) { console.log("Nichts geschrieben (ohne --ja)."); return; }
  const speicher = speicherFuer(ref, await serviceSchluessel(ref));
  const r = await exportierenUndLoeschen({ ref, abfrage, speicher });
  console.log(`Gelöscht : ${r.anzahl} Schlüssel. Export ${BUCKET}/${r.pfad} (${r.bytes} Bytes gzip), sha256 ${r.sha256}`);
  console.log(`Rückweg : --ref ${ref} --rollback --ja --datei ${r.pfad} --sha256 ${r.sha256}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
