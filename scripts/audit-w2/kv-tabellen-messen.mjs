// =============================================================================
// scripts/audit-w2/kv-tabellen-messen.mjs — S01/S02/S04 (audit Welle 2, 26.10.2026)
// =============================================================================
// MESURE SEULE, LECTURE SEULE. Compare, sur la Production (défaut ; --staging),
// ce que porte le KV (app_state) et ce que portent les tables, domaine par
// domaine, avec les règles de conversion DU CLIENT (src/data/repositories/
// stammdatenTabellen.js, src/lib/woche.js). Rien n'est écrit, importé,
// supprimé ni réactivé : la sortie est une liste d'écarts par cas.
//
//   node scripts/audit-w2/kv-tabellen-messen.mjs [--json datei]
//
// Domaines mesurés :
//   · read_from : le drapeau de chaque domaine (app_config.read_from) ;
//   · stammdaten : app:stammdaten (fiches + austritte) ↔ mitarbeiter
//     (source_key = id de fiche), champ par champ sur MA_SPALTEN ;
//   · lohnsaetze : state:lohnsaetze (grundlohn/funktion/zusatz) ↔ lohnsaetze ;
//   · planung : plan:week:<tag> (jours occupés, règle du backfill) ↔
//     plan_wochen/plan_bloecke/schichten (une Schicht par jour occupé).
// Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import { writeFile } from "node:fs/promises";
import { MA_SPALTEN, passtZurSpalte, ficheAusZeile, lohnsaetzeTeilen, lohnsatzZeileBauen, funktionszusatzZeileBauen } from "../../src/data/repositories/stammdatenTabellen.js";
import { unpackWeek } from "../../src/lib/woche.js";

// Production par défaut (décision du Inhaber, 26.10 : « tout ce qui est
// Supabase se mesure directement sur la production ») ; --staging pour le jumeau.
const REF = process.argv.includes("--staging") ? "sbiwnyrmfroabvnbjslj" : "uvtruhrykxkvjutbzkup";

async function sql(query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${t.slice(0, 200)}`);
  return JSON.parse(t);
}
const kvLesen = async (key) => {
  const [z] = await sql(`select value from public.app_state where key = '${key.replace(/'/g, "''")}'`);
  if (!z || z.value == null) return null;
  try { return JSON.parse(z.value); } catch { return { _unlesbar: true }; }
};
const stabil = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));

const bericht = { gemessen_am: new Date().toISOString(), ref: REF, faelle: {} };

// --- read_from ---------------------------------------------------------------
const [rf] = await sql(`select value from public.app_config where key = 'read_from'`);
bericht.read_from = rf ? rf.value : null;

// --- Stammdaten --------------------------------------------------------------
{
  const sd = (await kvLesen("app:stammdaten")) || {};
  const fichen = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const austritte = sd.austritte && typeof sd.austritte === "object" ? sd.austritte : {};
  const zeilen = await sql(`select * from public.mitarbeiter`);
  const nachKey = new Map(zeilen.filter((z) => z.source_key).map((z) => [String(z.source_key), z]));
  const ohneZeile = [], feldAbweichung = [], zeileOhneFiche = [], doppelteNamen = [];
  const gesehen = new Set();
  for (const f of fichen) {
    if (!f || f.id == null || typeof f.name !== "string" || !f.name.trim()) continue;
    const id = String(f.id); gesehen.add(id);
    const z = nachKey.get(id);
    if (!z) { ohneZeile.push({ id, name: f.name }); continue; }
    const ausZeile = ficheAusZeile(z) || {};
    const felder = [];
    for (const feld of Object.keys(MA_SPALTEN)) {
      const blob = f[feld];
      if (blob === undefined) { if (ausZeile[feld] !== undefined) felder.push({ feld, kv: "(absent)", tabelle: ausZeile[feld] }); continue; }
      if (!passtZurSpalte(feld, blob)) continue; // reste dans `weitere` : comparé ci-dessous
      if (stabil(blob) !== stabil(ausZeile[feld])) felder.push({ feld, kv: blob, tabelle: ausZeile[feld] ?? null });
    }
    for (const [k, v] of Object.entries(f)) {
      if (k === "id" || (k in MA_SPALTEN && passtZurSpalte(k, v))) continue;
      if (stabil(v) !== stabil(ausZeile[k])) felder.push({ feld: k, kv: v, tabelle: ausZeile[k] ?? null, ueber: "weitere" });
    }
    if (felder.length) feldAbweichung.push({ id, name: f.name, felder: felder.map((x) => x.feld), detail: felder });
  }
  for (const [ref, z] of nachKey) {
    if (gesehen.has(ref)) continue;
    zeileOhneFiche.push({ source_key: ref, name: z.name, aktiv: z.aktiv, austritt: z.austritt,
      im_austrittsregister: Object.prototype.hasOwnProperty.call(austritte, ref), deleted_at: z.deleted_at ?? null });
  }
  const namen = new Map();
  for (const z of zeilen) if (!z.deleted_at && z.aktiv) {
    const n = String(z.name || "").trim().toLowerCase(); namen.set(n, (namen.get(n) || 0) + 1);
  }
  for (const [n, c] of namen) if (c > 1) doppelteNamen.push({ name: n, aktive_zeilen: c });
  bericht.faelle.stammdaten = {
    read_from: bericht.read_from?.verwaltung, fichen_im_kv: fichen.length, austritte_im_kv: Object.keys(austritte).length,
    zeilen_in_tabelle: zeilen.length, zeilen_ohne_source_key: zeilen.filter((z) => !z.source_key).length,
    fiche_ohne_zeile: ohneZeile, feld_abweichungen: feldAbweichung, zeile_ohne_fiche: zeileOhneFiche,
    aktive_namensdubletten: doppelteNamen,
  };
}

// --- Lohnsätze ---------------------------------------------------------------
{
  const ls = (await kvLesen("state:lohnsaetze")) || {};
  const { satz } = lohnsaetzeTeilen(ls);
  const vergleiche = async (kvZeilen, tabelle, wertSpalte, kvWert) => {
    const tab = await sql(`select distinct on (source_key) source_key, ${wertSpalte} as wert, gueltig_ab
      from public.${tabelle} order by source_key, gueltig_ab desc`);
    const nachKey = new Map(tab.map((t) => [t.source_key, t]));
    const kvKeys = new Set();
    const ohneZeile = [], wertAnders = [];
    for (const z of kvZeilen) {
      const row = tabelle === "lohn_stundensaetze" ? lohnsatzZeileBauen(z) : funktionszusatzZeileBauen(z);
      kvKeys.add(row.source_key);
      const t = nachKey.get(row.source_key);
      if (!t) ohneZeile.push(row.source_key);
      else if (Number(t.wert) !== Number(kvWert(z))) wertAnders.push({ source_key: row.source_key, kv: kvWert(z), tabelle: Number(t.wert) });
    }
    const zeileOhneKv = tab.filter((t) => !kvKeys.has(t.source_key)).map((t) => t.source_key);
    return { kv: kvZeilen.length, tabelle: tab.length, kv_ohne_zeile: ohneZeile, wert_abweichend: wertAnders, zeile_ohne_kv: zeileOhneKv };
  };
  bericht.faelle.lohnsaetze = {
    read_from: bericht.read_from?.lohn,
    stundensaetze: await vergleiche(satz.loehne || [], "lohn_stundensaetze", "satz", (z) => z.satz),
    funktionszusaetze: await vergleiche(satz.funktionsZusaetze || [], "lohn_funktionszusaetze", "zusatz", (z) => z.zusatz),
  };
}

// --- Planung -----------------------------------------------------------------
{
  const index = (await kvLesen("plan:index")) || [];
  const tags = Array.isArray(index) ? index : Object.keys(index || {});
  const tabellen = await sql(`
    select w.tag, w.version, count(distinct b.id) bloecke, count(s.id) filter (where s.belegt) schichten, count(s.id) schichten_alle,
           coalesce(string_agg(b.block_index || ':' || s.wochentag, ',' order by b.block_index, s.wochentag) filter (where s.belegt), '') belegt
      from public.plan_wochen w
      left join public.plan_bloecke b on b.woche_id = w.id
      left join public.schichten s on s.block_id = b.id
     where w.deleted_at is null group by w.tag, w.version`);
  const tabNachTag = new Map(tabellen.map((t) => [t.tag, t]));
  const kvKeys = (await sql(`select substr(key, 11) tag from public.app_state where key like 'plan:week:%'`)).map((r) => r.tag);
  const wochen = [];
  const persLeer = (pd) => !(pd && (pd.funktion || pd.gemeldet || pd.abgerechnet || pd.auto));
  for (const tag of [...new Set([...tags, ...kvKeys, ...tabNachTag.keys()])].sort()) {
    const roh = await kvLesen("plan:week:" + tag);
    const w = roh ? unpackWeek(roh) : null;
    const belegt = [];
    if (w && Array.isArray(w.blocks)) {
      w.blocks.forEach((b, bi) => {
        for (let d = 0; d < 7; d++) {
          const D = (b.days || [])[d] || {};
          const titel = (b.titles || [])[d] || "";
          const pers = (b.pers || []).map((p) => (p.perDay || [])[d]);
          const mat = (b.mat || []).filter((m) => m.tag === d);
          if (D.uhrzeit || D.kunde || D.anr || titel || pers.some((pd) => !persLeer(pd)) || mat.length) belegt.push(`${bi}:${d}`);
        }
      });
    }
    const t = tabNachTag.get(tag);
    const tb = t && t.belegt ? t.belegt.split(",").filter((x) => !x.endsWith(":")) : [];
    const nurKv = belegt.filter((x) => !tb.includes(x)), nurTab = tb.filter((x) => !belegt.includes(x));
    wochen.push({ tag, im_index: tags.includes(tag), kv: !!w, tabelle: !!t, kv_bloecke: w?.blocks?.length ?? null,
      tabellen_bloecke: t ? Number(t.bloecke) : null, kv_tage_belegt: belegt.length, tabellen_schichten: t ? Number(t.schichten) : null,
      nur_im_kv: nurKv, nur_in_tabellen: nurTab, gleich: !!w && !!t && !nurKv.length && !nurTab.length && Number(t.bloecke) === w.blocks.length });
  }
  bericht.faelle.planung = { read_from: bericht.read_from?.planung, wochen,
    abweichend: wochen.filter((w) => !w.gleich).map((w) => w.tag) };
}

// Données personnelles (noms, adresses, valeurs de fiche) : retirées de la
// sortie par défaut — seules les clés techniques et les NOMS de champs
// restent. --mit-werten les garde, pour un fichier qui ne quitte pas le poste.
if (!process.argv.includes("--mit-werten")) {
  const s = bericht.faelle.stammdaten;
  s.fiche_ohne_zeile = s.fiche_ohne_zeile.map(({ id }) => ({ id }));
  s.feld_abweichungen = s.feld_abweichungen.map(({ id, felder }) => ({ id, felder }));
  s.zeile_ohne_fiche = s.zeile_ohne_fiche.map(({ name, ...r }) => ({ ...r, platzhalter: /^neuer mitarbeiter$/i.test(String(name || "").trim()) }));
  s.aktive_namensdubletten = s.aktive_namensdubletten.map(({ name, aktive_zeilen }) => ({ platzhalter: /^neuer mitarbeiter$/i.test(name), aktive_zeilen }));
  for (const t of Object.values(bericht.faelle.lohnsaetze)) if (t && t.wert_abweichend) t.wert_abweichend = t.wert_abweichend.map(({ source_key }) => ({ source_key }));
}
const ausgabe = process.argv.includes("--json") ? process.argv[process.argv.indexOf("--json") + 1] : null;
if (ausgabe) await writeFile(ausgabe, JSON.stringify(bericht, null, 1) + "\n");
const s = bericht.faelle.stammdaten, p = bericht.faelle.planung;
console.log(`read_from : ${JSON.stringify(bericht.read_from)}`);
console.log(`stammdaten : ${s.fichen_im_kv} fiches KV, ${s.zeilen_in_tabelle} lignes ; sans ligne ${s.fiche_ohne_zeile.length}, champs divergents ${s.feld_abweichungen.length}, lignes sans fiche ${s.zeile_ohne_fiche.length}, doublons actifs ${s.aktive_namensdubletten.length}`);
for (const [k, v] of Object.entries(bericht.faelle.lohnsaetze)) if (v && typeof v === "object")
  console.log(`lohnsaetze.${k} : KV ${v.kv}, table ${v.tabelle} ; sans ligne ${v.kv_ohne_zeile.length}, valeur divergente ${v.wert_abweichend.length}, ligne sans KV ${v.zeile_ohne_kv.length}`);
console.log(`planung : ${p.wochen.length} semaines, divergentes : ${p.abweichend.join(", ") || "aucune"}`);
