// ============================================================
//  HOTFIX 30.11.2026 · B6bis-2 ③ — AUCUN LECTEUR DE state:wa NE CASSE SUR LA VALEUR { am, s: [sid] }.
//  Depuis B6bis (β), state:wa porte, à côté des clés « <tag>_<nom> » → heure (texte), des clés
//  « <tag>#<maId> » → { am, s: [sid] } (planSenden.js waMaIdKey). Ce banc fait passer une carte qui porte les
//  deux par les lecteurs recensés (table complète : b6bis-wa-leser-garde.test.js) : chacun ignore « # » et rend
//  EXACTEMENT ce qu'il rendait sans elles, ou lit l'objet correctement. Une maId qui porterait « _ » ou une
//  majuscule (« MA_X7 ») y est aussi : c'est elle qui cassait format.js schluesselKarteNormalisieren (corrigé ici,
//  rouge sur 71ac4810df).
//  Monde de la matrice RLS (toutes les migrations) pour les lecteurs SQL. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { schluesselKarteNormalisieren } from "../../lib/format.js";
import { karteUmhaengen } from "../../lib/bugs947/umbenennen.js";
import { unbestaetigteZeilen } from "../../modules/bestaetigung/rueck.js";
import { waSicht, waMaIdGesendet, waMaIdWoche, letzterVersand, versandWort } from "../../modules/einsatzsteuerung/planSenden.js";
import { offeneEmpfaenger } from "../../modules/einsatzsteuerung/planStille.js";

const TAG = "09.11-15.11.26";
const AM = "2026-11-03T16:00:00.000Z";
const NAMEN = { [`${TAG}_probe ein`]: AM, [`${TAG}_probe zwei`]: "2026-11-03T16:00:01.000Z", "02.11-08.11.26_probe ein": "2026-10-30T10:00:00.000Z" };
const RAUTEN = {
  [`${TAG}#pk-1`]: { am: "2026-11-03T17:00:00.000Z", s: ["s46-0-1", "s46-0-3"] },   // plus récente que les clés par nom : aucun lecteur par nom ne doit la prendre
  [`${TAG}#MA_X7`]: { am: AM, s: ["s46-1-5"] },
};
const WA = { ...NAMEN, ...RAUTEN };

describe("③ lecteurs client (fonctions pures)", () => {
  it("format.js schluesselKarteNormalisieren (App.jsx:1137, chargement de state:wa) : les clés « # » restent telles quelles, même une maId à « _ » et majuscule", () => {
    const n = schluesselKarteNormalisieren({ ...WA, [`${TAG}_Probe  EIN`]: AM });
    for (const k of Object.keys(RAUTEN)) expect(n[k], k).toEqual(RAUTEN[k]);
    expect(Object.keys(n).sort()).toEqual(Object.keys(WA).sort());
    expect(schluesselKarteNormalisieren(WA), "rien à normaliser : la même carte (identité)").toBe(WA);
    // la relecture par maId (waMaIdGesendet / waMaIdWoche) retrouve la clé après le chargement
    expect(waMaIdWoche(n, TAG, "MA_X7")).toBe(AM);
    const block = { days: Array(7).fill(null).map((_, d) => ({ sid: `s46-1-${d}` })), pers: [{ perDay: Array(7).fill(null).map(() => ({ gemeldet: "Probe X", maId: "MA_X7" })) }] };
    expect(waMaIdGesendet(n, { tag: TAG }, block, 5, 0, "Probe X")).toBe(AM);
  });
  it("bugs947/umbenennen.js karteUmhaengen (App.jsx:3050, renommage) : les clés « # » ne se renomment pas, ne se perdent pas", () => {
    const r = karteUmhaengen(WA, "Probe Ein", "Probe Neu");
    expect(r.zahl).toBe(2);
    for (const k of Object.keys(RAUTEN)) expect(r.karte[k]).toBe(RAUTEN[k]);
    expect(karteUmhaengen(WA, "pk-1", "pk-9").zahl, "une maId n'est pas un nom").toBe(0);
  });
  it("planSenden.js letzterVersand / versandWort (« gesendet am » de la ligne Plan senden) : la clé « # » plus récente ne compte pas", () => {
    expect(letzterVersand({ tag: TAG }, WA)).toBe(letzterVersand({ tag: TAG }, NAMEN));
    expect(letzterVersand({ tag: TAG }, WA)).toBe("2026-11-03T16:00:01.000Z");
    expect(versandWort(letzterVersand({ tag: TAG }, WA))).toBe("Di., 03.11., 17:00");
  });
  it("planSenden.js waSicht : la clé « # » passe telle quelle (objet), les listes « ohne: » comme avant", () => {
    const v = waSicht(WA, { [`${TAG}_probe ein`]: "b0:t1:p0" });
    for (const k of Object.keys(RAUTEN)) expect(v[k]).toBe(RAUTEN[k]);
    expect(v[`ohne:${TAG}_probe ein`]).toBe("b0:t1:p0");
  });
  it("rueck.js unbestaetigteZeilen (Unbestätigt-Board, Diagnose, Cockpit) et planStille.js offeneEmpfaenger : par le nom, identiques avec et sans « # »", () => {
    const week = { tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [{ titles: Array(7).fill("B"), addr: "", days: Array(7).fill(null).map((_, d) => ({ sid: `s46-0-${d}`, uhrzeit: d === 1 ? "07:00-15:00" : "" })),
      pers: [{ perDay: Array(7).fill(null).map((_, d) => (d === 1 ? { funktion: "SAS", gemeldet: "Probe Ein", abgerechnet: "", auto: "", maId: "pk-1" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }], mat: [] }] };
    const jetzt = new Date("2026-11-04T11:00:00.000Z");
    const z1 = unbestaetigteZeilen(week, new Map(), { waState: WA, jetzt }), z0 = unbestaetigteZeilen(week, new Map(), { waState: NAMEN, jetzt });
    expect(z1).toEqual(z0);
    expect(offeneEmpfaenger([{ name: "Probe Ein" }, { name: "Probe Drei" }], WA, TAG)).toEqual(offeneEmpfaenger([{ name: "Probe Ein" }, { name: "Probe Drei" }], NAMEN, TAG));
  });
});

describe("③ lecteurs serveur (PGlite, toutes les migrations)", () => {
  let db;
  const setze = (key, value) => db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
    on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);
  beforeAll(async () => { db = await weltAufbauen(); }, 600000);
  afterAll(async () => { await db?.close(); });

  it("bestaetigung_offen (latest 20261128230000 : p_wa ->> wk, kv_ts ; jsonb_each_text des « ohne: ») : même résultat avec et sans « # », aucune exception", async () => {
    const r = async (wa) => (await db.query("select count(*)::int n, coalesce(jsonb_agg(to_jsonb(o) order by o.wk, o.name), '[]'::jsonb) j from public.bestaetigung_offen(now(), $1::jsonb, '{}'::jsonb, '{}'::jsonb) o", [JSON.stringify(wa)])).rows[0];
    expect(await r({ ...WA, [`ohne:${TAG}_probe ein`]: "b0:t1:p0" })).toEqual(await r({ ...NAMEN, [`ohne:${TAG}_probe ein`]: "b0:t1:p0" }));
  });
  it("bestaetigung_erinnern et bestaetigung_einsatzplanung_erinnern (cron) : state:wa avec ses clés « # » ne lève pas", async () => {
    await setze("state:wa", WA); await setze("state:conf2", {}); await setze("state:conf", {});
    await expect(db.query("select public.bestaetigung_erinnern(now()) r")).resolves.toBeTruthy();
    await expect(db.query("select public.bestaetigung_einsatzplanung_erinnern(now()) r")).resolves.toBeTruthy();
  });
  it("r33_umbenennen_karte (mitarbeiter_umbenennen, forme « tag », dernier « _ ») : les clés « # » ne bougent pas", async () => {
    const r = (await db.query("select public.r33_umbenennen_karte($1::jsonb, 'tag', 'probe ein', 'Probe Neu') r", [JSON.stringify(WA)])).rows[0].r;
    expect(r.zahl).toBe(2);
    for (const k of Object.keys(RAUTEN)) expect(r.karte[k]).toEqual(RAUTEN[k]);
  });
  it("schicht_sicht_fuer_ma / B6 / wkarte : la clé par nom (->> + timestamptz) n'est jamais une clé « # » — app_state_b6_woche_sichtbar et la part du MA lisent l'objet (960000, 960100)", async () => {
    const fn = (await db.query("select pg_get_functiondef('public.schicht_sicht_fuer_ma'::regproc) d")).rows[0].d;
    expect(fn).toMatch(/v_wa \? \(v_tag \|\| '_' \|\| v_nk\)/);
    expect(fn).toMatch(/nullif\(v_wa ->> \(v_tag \|\| '_' \|\| v_nk\), ''\)::timestamp/);
  });
  it("kv_tabellen_lesen sous read_from[\"kvs:wa\"] = \"tables\" (valeur de PROD, src/__tests__/hf13-karte-1117/prod-karte-hf1124d.json) : le miroir kvs_wa (dernière déf. 20261027010700) ne place pas la clé « # » sans « _ » et la note dans kv_spiegel_fehler — la lecture Dispo RETOMBE sur le KV (abweichung « spiegel_fehler ») et GARDE les clés « # » ; la recomposition par tables seule les perdrait (filtre du miroir : ① en attente) ; la part du MA passe par app_state_eigen_lesen (quelle « eigen »), hors de ce chemin", async () => {
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await db.query(`insert into public.app_config (key, value) values ('read_from', '{"kvs:wa": "tables"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
    try {
      await db.exec("delete from public.kv_spiegel_fehler where domaene = 'wa'");
      await setze("state:wa", {});
      await db.query("update public.app_state set value = $1, version = coalesce(version, 0) + 1 where key = 'state:wa'", [JSON.stringify(WA)]);
      // l'erreur de miroir : la clé « <tag>#pk-1 » (sans « _ ») ne se place pas, elle est notée (empreinte md5, 12 signes)
      const fehler = (await db.query("select eintrag from public.kv_spiegel_fehler where domaene = 'wa'")).rows.map((x) => x.eintrag);
      const pk1 = (await db.query("select left(md5($1), 12) e", [`${TAG}#pk-1`])).rows[0].e;
      expect(fehler, "le miroir note la clé « # » qu'il ne place pas").toContain(pk1);
      const lies = async (konto) => {
        await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
        await db.exec("set role authenticated");
        try { return (await db.query("select value, quelle, abweichung from public.kv_tabellen_lesen(array['state:wa'])")).rows[0]; }
        finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
      };
      const dispo = await lies(KONTEN.einsatzleiter);
      expect(dispo.quelle, "erreur de miroir : la lecture Dispo retombe sur le KV").toBe("kv");
      expect(dispo.abweichung).toBe("spiegel_fehler");
      const v = JSON.parse(dispo.value);
      expect(Object.keys(v).sort(), "les clés « # » sont GARDÉES à la lecture Dispo (la KV entière)").toEqual(Object.keys(WA).sort());
      for (const k of Object.keys(RAUTEN)) expect(v[k], k).toEqual(RAUTEN[k]);
      for (const k of Object.keys(NAMEN)) expect(v[k], k).toBe(NAMEN[k]);
    } finally {
      await db.query("update public.app_config set value = value - 'kvs:wa' where key = 'read_from'");
      await db.query("update public.app_config set value = value - 'wa' where key = 'kv_spiegel'");
    }
  });
});
