// ============================================================
//  K1-BAU-ZEILE-B · Zweig ZEILE-D (01.11.2026) — BLOB AUS JE GEPRÜFTER DOMÄNE.
//  Inhaber (wörtlich laut Auftrag) : « plus rien ds les block ».
//
//  Je Domäne der Freigabe-Liste (kv_blob_aus_hindernis, 20261101570200), Startwert aus der
//  Server-Spezifikation (zwei Einträge je Teil) : Wache setzt die Marke ; Tür schreibt eine
//  Zeile, der Blob bleibt EINGEFROREN ; Lesen aus den Zeilen = Stand ; ganzer Wert an der
//  Tür vorbei → Zeilen folgen, Blob eingefroren ; Rückweg stellt den Blob her.
//  Je gesperrter Domäne : Wache verweigert mit Grund ; ungeprüft : « nicht geprueft ».
//  state:azkeinstellungen : Spiegel-Parität 0 und KERN-Anmeldung. ERFUNDENE DATEN.
//  K1-BAU-ZEILE-D : nach ZEILE-C DELTA (R72 B1) wirkt ein ganzer Wert an der Tür vorbei als DELTA gegen den
//  eingefrorenen Blob — die Tür-Änderung bleibt stehen ; eine neue Wachen-Zeile sperrt auch eine freigegebene Domäne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { B, FK, TK, WK, admin, roh, alsKonto, schalter, aufbauen, abbauen } from "../umzug-u5/_u5-pglite.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const FREI = ["fuelwk", "auditmappen", "statistik_befunde", "statistik_entscheidungen", "ln_postfach", "projekte", "nachtraege",
  "finanzen", "baustelle_delete_audit", "anschlaege", "woerterbuch", "dokumentkatalog", "azkkorrektur", "azkeinstellungen",
  "fahrgemeinschaft_regeln", "lohnkonditionen", "unterkunft_entscheidung_regeln", "unterkunft_regeln", "sakrakanal",
  "baustellenfotos_papierkorb", "planungsfaelle", "sentinelle", "bareme", "lohnkonfig", "lohnexporte"];
const GESPERRT = ["fuelreq", "tankbelegzuordnung", "ln", "chat", "antraege", "sonstige_antraege", "dokumentregister", "lnanfragen",
  "buero", "lnklaerung", "nichtkonformitaeten", "statistik", "lohnklaerung", "admin_reset_audit", "notifstatus"];

const idFelder = (s) => (Array.isArray(s.id) ? s.id : [typeof s.id === "string" ? s.id : "id"]);
const eintrag = (s, n) => { const e = { x: n, text: "Probe " + n }; for (const f of idFelder(s)) e[f] = f + "-" + n; return e; };
const eid = (s, e) => idFelder(s).map((f) => String(e[f])).join("|");
function teilWert(s, a, b) {
  if (s.form === "liste") return [eintrag(s, a), eintrag(s, b)];
  if (s.form === "objekt") return { ["k-" + a]: { x: a }, ["k-" + b]: { x: b } };
  return { x: a };
}
function startwert(spec, a = 1, b = 2) {
  if (spec.length === 1 && !(spec[0].pfad || []).length) return teilWert(spec[0], a, b);
  const w = { rest: "ausserhalb der Spezifikation" };
  for (const s of spec) w[s.pfad[0]] = teilWert(s, a, b);
  return w;
}
/** Eine Änderung für die Tür : erster Eintrag des ersten Teils neu. */
function aenderung(spec, w) {
  const s = spec[0];
  const sub = (s.pfad || []).length ? w[s.pfad[0]] : w;
  if (s.form === "liste") { const alt = sub[0]; return { teil: s.teil || "", id: eid(s, alt), alt, neu: JSON.stringify({ ...alt, x: 99 }) }; }
  if (s.form === "objekt") return { teil: s.teil || "", id: "k-1", alt: sub["k-1"], neu: JSON.stringify({ x: 99 }) };
  return { teil: s.teil || "", id: "", alt: sub, neu: JSON.stringify({ x: 99 }) };
}
/** Was nach dem ganzen Wert in den Zeilen steht : der geschickte Wert, aber mit der Tür-Änderung (dieser Eintrag ist gleich dem Eingefrorenen = unberührt). */
function mitTuer(spec, w) {
  const v = JSON.parse(JSON.stringify(w));
  const s = spec[0];
  const hat = (s.pfad || []).length;
  const sub = hat ? v[s.pfad[0]] : v;
  if (s.form === "liste") sub[0] = { ...sub[0], x: 99 };
  else if (s.form === "objekt") sub["k-1"] = { x: 99 };
  else if (hat) v[s.pfad[0]] = { x: 99 };
  else return { x: 99 };
  return v;
}
const setzen = async (d) => (await admin("select public.kv_blob_aus_setzen($1) r", [d]))[0].r;
const lesenB = async (k) => (await alsKonto(B, () => roh("select * from public.kv_zeilen_lesen($1::text[])", [[k]])))[0];
const text = async (k) => (await admin("select value, version from public.app_state where key = $1", [k]))[0];

let DOM = {};
beforeAll(async () => {
  await aufbauen({ [WK]: { "2026-W43": { km: 1 } }, [FK]: { anfragen: [], chats: [] }, [TK]: { "be-1": { baustelle: "b-1" } } });
  // Bank-Welt : Gerät B darf alles lesen und schreiben (die Rechte selbst prüft diese Bank nicht ; Rechte-Bänke : zeile-b/zeile-c)
  await admin(`insert into public.role_permissions (rolle, permission) select r, p.permission from unnest(enum_range(null::public.rolle)) r
    cross join (select distinct permission from public.role_permissions) p on conflict do nothing`);
  for (const z of await admin("select domaene, muster, spec from public.kv_zeilen_domaenen", [])) DOM[z.domaene] = z;
}, 300000);
afterAll(abbauen);

describe("ZEILE-D · Blob aus je geprüfter Domäne", { timeout: 600000 }, () => {
  it("Gesperrte Domänen : die Wache verweigert mit Grund ; eine ungeprüfte : « nicht geprueft »", async () => {
    for (const d of GESPERRT) {
      expect(DOM[d], d + " angemeldet").toBeTruthy();
      await schalter({ ["schreib_zeile." + d]: "ein", ["lies_zeile." + d]: "ein", [d + ":blob"]: "aus" });
      const r = await setzen(d);
      expect(r, d).toMatchObject({ ok: false, grund: "hindernis" });
      expect(r.hindernis.length, d).toBeGreaterThan(10);
    }
    const ungeprueft = Object.keys(DOM).find((d) => !FREI.includes(d) && !GESPERRT.includes(d));
    await schalter({ ["schreib_zeile." + ungeprueft]: "ein", ["lies_zeile." + ungeprueft]: "ein", [ungeprueft + ":blob"]: "aus" });
    expect((await setzen(ungeprueft)).hindernis, ungeprueft).toMatch(/nicht geprueft/);
  });

  it("Wachen-Tabellen live : eine neue Wache (Teilrecht, Listen-Wache, Feldprojektion, MA-Schreibregel) sperrt auch eine freigegebene Domäne", async () => {
    const d = "woerterbuch", key = "state:woerterbuch";
    await admin(`insert into public.app_state (key, value, version) values ($1, '[]', 1) on conflict (key) do nothing`, [key]);
    expect((await admin("select public.kv_blob_aus_hindernis($1) h", [d]))[0].h, "ohne Wache frei").toBeNull();
    const proben = [
      ["insert into public.app_state_teilrecht (grundschluessel, bereich, regel) values ($1, 'zd_probe', '{}'::jsonb)", "delete from public.app_state_teilrecht where grundschluessel = $1 and bereich = 'zd_probe'", /app_state_teilrecht/],
      ["insert into public.app_state_listen_wache (grundschluessel, teil, form) values ($1, 'zd_probe', 'liste')", "delete from public.app_state_listen_wache where grundschluessel = $1 and teil = 'zd_probe'", /Listen-Wache/],
      ["insert into public.app_state_feldprojektion (grundschluessel, form, leer) values ($1, '{}'::jsonb, '{}'::jsonb)", "delete from public.app_state_feldprojektion where grundschluessel = $1", /Feldprojektion/],
      ["insert into public.app_state_ma_schreibregel (muster, regel) values ('state:woerter*', '{\"form\":\"ganz\"}'::jsonb)", "delete from public.app_state_ma_schreibregel where muster = 'state:woerter*'", /MA-Schreibregel/],
    ];
    for (const [rein, raus, grund] of proben) {
      await admin(rein, rein.includes("$1") ? [key] : []);
      expect((await admin("select public.kv_blob_aus_hindernis($1) h", [d]))[0].h).toMatch(grund);
      await admin(raus, raus.includes("$1") ? [key] : []);
    }
    expect((await admin("select public.kv_blob_aus_hindernis($1) h", [d]))[0].h, "nach dem Entfernen wieder frei").toBeNull();
    // R72 N2 bleibt (aus 20261101570150) : W4-Lesung dual/tables sperrt
    await schalter({ ["kvs:" + d]: "dual" });
    expect((await admin("select public.kv_blob_aus_hindernis($1) h", [d]))[0].h).toMatch(/kvs:woerterbuch/);
    await schalter({ ["kvs:" + d]: "kv" });
  });

  it("state:azkeinstellungen : KERN-Anmeldung, W4-Spiegel mit Parität 0, Zeilen-Parität 0", async () => {
    expect(DOM.azkeinstellungen).toMatchObject({ muster: "^state:azkeinstellungen$" });
    const w = [{ id: "e-1", ziel: "standard", name: "Soll", ab: "2026-11", werte: { soll: 39 } }, { id: "e-2", ziel: "ma-7", name: "Start", ab: "2026-11", werte: { saldo: 2 } }];
    await admin(`insert into public.app_config (key, value) values ('kv_spiegel', '{"azkeinstellungen":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await schalter({ "schreib_zeile.azkeinstellungen": "ein" });
    await admin(`insert into public.app_state (key, value, version) values ('state:azkeinstellungen', $1, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify(w)]);
    expect((await admin("select public.kvs_azkeinstellungen_paritaet() p", []))[0].p).toMatchObject({ abweichend: 0 });
    expect((await admin("select count(*)::int n from public.lohn_kv_eintraege where quelle = 'state:azkeinstellungen'", []))[0].n).toBe(2);
    await admin("select public.kv_zeilen_rueckfuellen('azkeinstellungen', true)", []);
    expect((await admin("select public.kv_zeilen_paritaet('azkeinstellungen') p", []))[0].p).toMatchObject({ kv_eintraege: 2, gleich: 2, abweichend: 0, fehlen_in_zeilen: 0 });
    expect((await admin("select count(*)::int n from public.kv_lese_quellen where domaene = 'azkeinstellungen'", []))[0].n).toBe(1);
  });

  for (const d of FREI) {
    it("Blob aus · " + d + " : Wache, Tür, eingefroren, Lesen aus den Zeilen, ganzer Wert, Rückweg", async () => {
      const z = DOM[d];
      expect(z, d + " angemeldet").toBeTruthy();
      const key = z.muster.replace(/^\^/, "").replace(/\$$/, "").replace(/\\/g, "");
      const spec = z.spec;
      const w0 = startwert(spec);
      await admin(`insert into public.app_state (key, value, version) values ($1, $2, 1)
        on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()`, [key, JSON.stringify(w0)]);
      await schalter({ ["schreib_zeile." + d]: "ein", ["lies_zeile." + d]: "ein", [d + ":blob"]: "aus" });
      await admin("delete from public.kv_zeilen where schluessel = $1", [key]);
      await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
      const r = await setzen(d);
      expect(r, d + " : " + JSON.stringify(r)).toMatchObject({ ok: true });
      const eingefroren = await text(key);
      // Tür (Gerät B) : eine Zeile
      const a = aenderung(spec, w0);
      const t = await alsKonto(B, async () => (await roh("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify([a])]))[0].r);
      expect(t, d).toMatchObject({ ok: true });
      const nach = await text(key);
      expect(nach.value, d + " : Blob eingefroren").toBe(eingefroren.value);
      expect(Number(nach.version), d).toBe(Number(eingefroren.version) + 1);
      const l = await lesenB(key);
      expect(l.quelle, d).toBe("zeilen");
      const stand = JSON.parse(l.value);
      expect(JSON.stringify(stand), d + " : die Änderung steht in den Zeilen").toContain('"x":99');
      // ganzer Wert an der Tür vorbei (REST mit CAS)
      // (alter Client : Eintrag 1 unverändert wie gelesen, Eintrag 2 entfernt, Eintrag 4 neu)
      const ganz = startwert(spec, 1, 4);
      const n = await alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1 and version = $3 returning version", [key, JSON.stringify(ganz), nach.version])).length);
      expect(n, d).toBe(1);
      expect((await text(key)).value, d).toBe(eingefroren.value);
      const l2 = await lesenB(key);
      expect(l2.quelle, d).toBe("zeilen");
      expect(JSON.parse(l2.value), d + " : Zeilen folgen dem ganzen Wert als Delta, die Tür-Änderung bleibt").toEqual(mitTuer(spec, ganz));
      // Rückweg
      expect((await admin("select public.kv_blob_aus_zurueck($1) r", [d]))[0].r, d).toMatchObject({ ok: true });
      expect(JSON.parse((await text(key)).value), d + " : Blob aus den Zeilen hergestellt").toEqual(mitTuer(spec, ganz));
      expect((await admin("select count(*)::int n from public.kv_blob_aus where domaene = $1", [d]))[0].n).toBe(0);
    });
  }
});
