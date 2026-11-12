// =============================================================================
// M2 · 12.11.2026 — CHASSE AUX FUITES KV (type « permis »), MESURE SEULE, sans correctif.
// Monde : toutes les migrations + droits de PRODUCTION (audit-droits/_welt.js, méthode de
// M2.chef-serveur-2). Valeurs INVENTÉES (_faelle.js) : « zora-z » est un TIERS, « anna-a »
// est le MA du monde. Pour chacun des 17 comptes (15 profils dispo + ma + ma2) et chaque clé,
// on lit par TOUS les chemins ouverts au rôle authenticated :
//   direkt  = select value from app_state (ligne entière, RLS app_state_lesbar)
//   eigen   = app_state_eigen_lesen(key)            (projection eigen / dispo)
//   viele   = app_state_eigen_viele_lesen([key])
//   praefix = app_state_praefix_lesen(key, 5)
//   kvtab   = kv_tabellen_lesen([key])
//   spiegel = chaque table/vue publique où un témoin a été recopié (tables miroirs, TOUTES allumées)
// et on note les témoins trouvés. Le tableau mesuré est figé dans fuites-kv-1112.erwartet.json :
// le rapport RAPPORT-m2-fuites-kv-1112.md en est la lecture. Écrire FK_AUS=<fichier> pour
// recopier la mesure.
// =============================================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { weltAufbauen, als, KONTEN } from "../audit-droits/_welt.js";
import { MIG } from "../bugs947/l15/_pglite-dekor.js";
import { WERTE, zeugen } from "./_faelle.js";

const ERWARTET = path.join(path.dirname(new URL(import.meta.url).pathname), "fuites-kv-1112.erwartet.json");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const versuch = async (f) => { try { return await f(); } catch (e) { return { fehler: String(e.code || e.message || e).slice(0, 40) }; } };
const text = (rows) => (rows && rows.fehler ? null : JSON.stringify(rows));
const lese = (rows) => (rows && rows.fehler ? `refus:${rows.fehler}` : zeugen(text(rows)));

const messung = {};
let spiegel = {};
let spiegelFehler = [];
// Les tables et vues publiques où un témoin a été recopié (hors app_state lui-même).
async function spiegelSuchen() {
  const aus = {};
  const rel = await q(`select c.relname n from pg_class c join pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and c.relkind in ('r','v','m','p') and c.relname <> 'app_state' order by 1`);
  for (const { n } of rel) {
    const r = await versuch(() => q(`select t::text x from public."${n}" t where t::text ~ '(FK[A-Z]+[ZA]|987[0-9]{2}\\.(17|71)|19(11|13|22|24)-11-11)'`));
    if (r && !r.fehler && r.length) aus[n] = zeugen(text(r));
  }
  return aus;
}
// Une partition mensuelle (event_log_2026_11) porte le mois du jour : le tableau figé la nomme
// « event_log_JJJJ_MM » pour rester le même d'un mois à l'autre.
const stabil = (n) => n.replace(/_\d{4}_\d{2}$/, "_JJJJ_MM");
const stabilMap = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [stabil(k), v]));
const einsetzen = {};

// DROITS PAR COLONNE DE LA PROD (correction 12.11, contrôle prod de M2) : le décor commun
// (supabaseTischrechte) rend le SELECT de TOUTE table à authenticated après les migrations,
// ce qui efface les droits par colonne qu'elles posent (20260718400000 §11 : public.mitarbeiter
// n'expose que id, name, tel, email, start_adresse, geo, …). On les repose ici, tels que la
// DERNIÈRE migration qui les écrit, avant toute lecture.
function spaltenRechte() {
  const letzte = {};
  for (const f of fs.readdirSync(MIG).filter((x) => x.endsWith(".sql")).sort()) {
    const t = fs.readFileSync(path.join(MIG, f), "utf8");
    for (const m of t.matchAll(/grant\s+select\s*\(([^)]*)\)\s*on\s+(?:table\s+)?public\.(\w+)\s+to\s+([^;]*);/gi)) {
      if (/\bauthenticated\b/.test(m[3])) letzte[m[2]] = m[1].split(",").map((c) => c.trim()).filter(Boolean);
    }
  }
  return letzte;
}
// Une table ou vue lue sous le compte courant : seulement les colonnes que ce compte peut lire.
async function spaltenLesen(n) {
  const cols = (await q(`select a.attname c from pg_attribute a where a.attrelid = ('public.' || quote_ident($1))::regclass
    and a.attnum > 0 and not a.attisdropped and has_column_privilege(a.attrelid, a.attnum, 'SELECT') order by a.attnum`, [n])).map((r) => r.c);
  if (!cols.length) return { fehler: "42501" };
  return q(`select json_build_object(${cols.map((c) => `'${c}', t."${c}"`).join(", ")})::text x from public."${n}" t`);
}

describe("M2 · fuites KV · mesure sur PGlite avec les droits de prod", () => {
  beforeAll(async () => {
    db = await weltAufbauen();
    for (const [tab, cols] of Object.entries(spaltenRechte())) {
      await q(`revoke select on public."${tab}" from authenticated`);
      await q(`grant select (${cols.map((c) => `"${c}"`).join(", ")}) on public."${tab}" to authenticated`);
    }
    // MIROIRS ALLUMÉS : l'état des interrupteurs kv_spiegel de la prod n'est pas dans le dépôt ;
    // on mesure le pire cas, tous les domaines « an » AVANT d'écrire (le miroir ne recopie que
    // ce qui change). direkt et eigen ne dépendent pas des miroirs.
    await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{}'::jsonb) on conflict (key) do nothing`);
    await q(`update public.app_config set value = (select jsonb_object_agg(domaene, 'an') from public.kv_spiegel_quellen) where key = 'kv_spiegel'`);
    for (const [key, wert] of Object.entries(WERTE)) {
      const r = await versuch(() => q(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]));
      einsetzen[key] = r && r.fehler ? `refus:${r.fehler}` : "ok";
    }
    spiegel = await spiegelSuchen();
    spiegelFehler = (await q(`select domaene, sqlstate, left(meldung, 90) m from public.kv_spiegel_fehler order by 1, 2, 3`).catch(() => [])).map((x) => `${x.domaene}:${x.sqlstate}:${x.m}`);
    for (const wer of Object.keys(KONTEN)) {
      const m = (messung[wer] = { kv: {}, spiegel: {} });
      await als(db, wer, async () => {
        for (const key of Object.keys(WERTE)) {
          m.kv[key] = {
            direkt: lese(await versuch(() => q(`select value::text v from public.app_state where key = $1`, [key]))),
            eigen: lese(await versuch(() => q(`select public.app_state_eigen_lesen($1)::text r`, [key]))),
            viele: lese(await versuch(() => q(`select public.app_state_eigen_viele_lesen(array[$1])::text r`, [key]))),
            praefix: lese(await versuch(() => q(`select t::text r from public.app_state_praefix_lesen($1, 5) t`, [key]))),
            kvtab: lese(await versuch(() => q(`select public.kv_tabellen_lesen(array[$1])::text r`, [key]))),
          };
        }
        for (const n of Object.keys(spiegel)) {
          m.spiegel[n] = lese(await versuch(() => spaltenLesen(n)));
        }
      });
    }
    for (const wer of Object.keys(messung)) messung[wer].spiegel = stabilMap(messung[wer].spiegel);
    const alles = { einsetzen, spiegel: stabilMap(spiegel), spiegelFehler, messung };
    if (process.env.FK_AUS) fs.writeFileSync(process.env.FK_AUS, JSON.stringify(alles, null, 1) + "\n");
  }, 900000);

  it("① chaque valeur inventée entre dans app_state (superutilisateur)", () => {
    expect(Object.entries(einsetzen).filter(([, v]) => v !== "ok")).toEqual([]);
  });

  it("② témoin de chef-serveur-2 : unterkunft lit le numéro de permis du tiers par la projection dispo, le MA ne le lit pas", () => {
    expect(messung.unterkunft.kv["state:fuhrpark"].eigen).toContain("FPNR·Z");
    expect(messung.unterkunft.kv["state:fuhrpark"].direkt).toEqual([]);
    expect(messung.ma.kv["state:fuhrpark"].eigen).not.toContain("FPNR·Z");
    expect(messung.ma.kv["state:fuhrpark"].eigen).toContain("FPNR·A");
  });

  it("③ le tableau mesuré est exactement celui du rapport (fuites-kv-1112.erwartet.json)", () => {
    const erwartet = JSON.parse(fs.readFileSync(ERWARTET, "utf8"));
    expect({ einsetzen, spiegel: stabilMap(spiegel), spiegelFehler, messung }).toEqual(erwartet);
  });
});
