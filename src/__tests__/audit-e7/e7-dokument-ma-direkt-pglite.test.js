// ============================================================
//  AUDIT 05.11.2026 · LOT E7 — dokument_ma_setzen durch die direkte Tür
//  (migration 20261105060000_audit_e7_dokument_ma_direkt.sql ; Option A de
//  docs/BUSINESS-AUDIT-20261104-E6/dokument-ma-setzen-analyse.md).
//  PGlite, toutes les migrations, state:dokumente en taille Prod (≈ 3 Mo,
//  390 fiches), Nachzug EIN, e16_01 EIN, session MA restreinte (Anna, m-1).
//   (a) droits : fiche d'autrui → nicht_zugewiesen ; hors dokument_ma_setzen
//       (dokument_setzen, dokumente_fiches_direkt, UPDATE, marque forgée) →
//       rien d'écrit ; la garde MA juge toujours (entrée d'autrui écartée) ;
//       chemins non-MA (Dispo) inchangés AUS/AN ;
//   (b) résultat : mêmes gestes AUS puis AN (même monde, transaction annulée) :
//       réponses, texte après Nachzug, kv_zeilen, Spiegel, têtes, Form, Papierkorb,
//       Notifications — égaux à l'octet ;
//   (c) AUS = le chemin d'avant (weg « text », le texte réécrit) ;
//   (d) mesure ms + WAL AUS / AN (journalisée ; borne lâche).
//  Rouge sans la migration : E7_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { q, zufall, fichen, blobSetzen, median, karte, altFunktion, DK, DISPO } from "../perf-0311/_dok-schreiben.js";
import { weltB, als, wal, walDiff } from "../lot-b/_lotb.js";

const MIG = "20261105060000_audit_e7_dokument_ma_direkt.sql";
const OHNE = process.env.E7_OHNE === "1";
const MA = "00000000-0000-4000-8000-0000000e7a01";
const NACHZUG = { "lies_zeile.dokumente": "ein", "dokumente:blob": "nachzug" };
const block = (zellen) => ({ a: "Baustelle", rn: "", t: ["x", "x", "x", "x", "x", "x", "x"], d: [], p: zellen, m: [] });
const zelle = (name, maId) => ["SAKRA", name, "", "", maId];
const WOCHE44 = { tag: "KW44", monday: "2026-10-26T00:00:00.000Z",
  blocks: [block([[zelle("Anna Muster", "m-1"), null, null, null, null, null, null]]),
           block([[zelle("Bert Beispiel", "m-2"), null, null, null, null, null, null]])] };
const STAMM = { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }] };

let db, L, KETTE, EINZEL, FREMD;
afterAll(async () => { if (db) await db.close(); });

const version = async () => Number((await q(db, "select version from public.app_state where key = $1", [DK]))[0].version);
const schalter = (an) => karte(db, { lies: true, extra: an ? { ...NACHZUG, "dokumente:ma_direkt": "an" } : NACHZUG });
const versuch = async (fn) => { try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } };
// dans une transaction ouverte : un refus n'annule pas la suite (point de sauvegarde)
const versuchTx = async (fn) => {
  await db.exec("savepoint e7");
  try { const r = await fn(); await db.exec("release savepoint e7"); return r; }
  catch (e) { await db.exec("rollback to savepoint e7"); return { fehler: String(e.message || e), code: e.code || null }; }
};
const maRpc = (dok, v) => als(db, MA, () => versuch(async () =>
  (await q(db, "select public.dokument_ma_setzen($1, $2, $3) r", [DK, JSON.stringify(dok), v]))[0].r));
const zeile = async () => JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
const zeileFiche = async (id) => (await q(db, "select daten from public.kv_zeilen where schluessel = $1 and teil = '' and eintrag_id = $2", [DK, id]))[0]?.daten;

// les gestes d'Anna : ouvrir (umlauf), signer, Rückmeldung, entrée d'autrui (écartée par la garde), champ interdit (ignoré)
function gesten(liste) {
  const f = (id) => JSON.parse(JSON.stringify(liste.find((d) => d.id === id)));
  const g = [];
  KETTE.forEach((id, i) => {
    const d = f(id);
    d.umlauf = [...(d.umlauf || []), { id: "u-" + id, art: "app_geoeffnet", am: "2026-11-05T08:0" + i + ":00.000Z", von: "Anna Muster", maId: "m-1" }];
    g.push(d);
  });
  { const d = f(KETTE[0]); d.unterschriften = [...d.unterschriften, { zone: "sakra", name: "Anna Muster", maId: "m-1", zeit: "2026-11-05T09:00:00.000Z" }]; d.zustand = "unterschrieben"; g.push(d); }
  { const d = f(EINZEL); d.rueckmeldung = { von: "Anna Muster", am: "2026-11-05T09:10:00.000Z", text: "erledigt" }; g.push(d); }
  { const d = f(EINZEL); d.umlauf = [...(d.umlauf || []), { id: "u-fremd", art: "app_geoeffnet", am: "2026-11-05T09:20:00.000Z", von: "Bert Beispiel", maId: "m-2" }]; g.push(d); }
  { const d = f(KETTE[1]); d.felder = { ...d.felder, a: { wert: "von Anna umgeschrieben" } }; d.wurzel = "dok-fremd"; g.push(d); }
  return g;
}

const ohneUhr = (o) => JSON.parse(JSON.stringify(o, (k, v) => (/(_am|_at|^am|zeit|seit)$/.test(k) && typeof v === "string" && /^\d{4}-/.test(v) ? undefined : v)));
async function zustand() {
  // le Nachzug canonique (le texte = les lignes), puis tout ce qui suit une fiche
  await q(db, "update public.dokumente_blob_stand set veraltet = true where key = $1", [DK]);
  const nz = (await q(db, "select public.dokumente_blob_nachziehen() r"))[0].r;
  return {
    nachzug: ohneUhr(nz),
    text: (await q(db, "select md5(value) h, octet_length(value) l, version from public.app_state where key = $1", [DK]))[0],
    zeilen: (await q(db, "select md5(string_agg(eintrag_id || '|' || daten::text || '|' || version || '|' || coalesce(geaendert_von::text, '') || '|' || coalesce(geste::text, ''), ',' order by eintrag_id)) h from public.kv_zeilen where schluessel = $1", [DK]))[0].h,
    spiegel: (await q(db, "select md5(string_agg(x::text, ',' order by x->>'id')) h from (select to_jsonb(a) - 'updated_at' - 'created_at' - 'geaendert_am' x from public.ausgangsdokumente a) s"))[0].h,
    koepfe: (await q(db, "select md5(string_agg(id || '|' || pos || '|' || wurzel || '|' || kopf::text || '|' || pflicht, ',' order by pos)) h from public.dokumente_kopf_zeile where key = $1", [DK]))[0].h,
    form: (await q(db, "select form::text f, kv_version from public.kv_zeilen_form where schluessel = $1", [DK]))[0],
    stand: (await q(db, "select version, laenge, je_fiche, gueltig from public.dokumente_kopf_stand where key = $1", [DK]))[0],
    papierkorb: (await q(db, "select count(*)::int n from public.papierkorb"))[0].n,
    glocken: (await q(db, "select count(*)::int n from public.notifications"))[0].n,
    paritaet: (await q(db, "select public.dokumente_blob_paritaet() p"))[0].p,
  };
}

/** Les gestes dans une transaction annulée : réponses, mesures, état. */
async function lauf(an, { dispoDazwischen = true, vorher = null } = {}) {
  await db.exec("begin");
  try {
    if (vorher) await vorher();
    await schalter(an);
    const antworten = [], ms = [], walB = [], wege = new Set();
    const G = gesten(await zeile());
    for (let i = 0; i < G.length; i++) {
      if (dispoDazwischen && i === 3) {
        // la Dispo écrit entre-temps (le texte redevient « veraltet », comme en Prod entre deux Nachzüge)
        const d = (await zeile()).find((x) => x.id === "dok-5");
        const r = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify({ ...d, notiz: "dispo" }), await version()]))[0].r);
        expect(r.ok, JSON.stringify(r).slice(0, 200)).toBe(true);
      }
      const v = await version();
      const a = await wal(db);
      const t0 = performance.now();
      const r = await maRpc(G[i], v);
      ms.push(performance.now() - t0);
      walB.push(await walDiff(db, a));
      wege.add(r && r.weg ? r.weg : "text");
      antworten.push(r && r.ok !== undefined ? { ok: r.ok, version: r.version === undefined ? undefined : Number(r.version), grund: r.grund } : r);
    }
    const z = await zustand();
    return { antworten, ms, wal: walB, wege: [...wege], zustand: z };
  } finally {
    await db.exec("rollback");
  }
}

let aus, an, alt;
// les corps d'avant E7 (20261103171100), remis sous leur nom dans la transaction du lauf
const LOTB = "20261103171100_lotb_dokumente_blob_nachzug.sql";
const alteKoerper = async () => {
  for (const n of ["dokumente_direkt_bereit", "dokumente_fiches_direkt", "dokument_ma_setzen"]) await db.exec(altFunktion(LOTB, n, n));
};
beforeAll(async () => {
  db = await weltB({ ohne: OHNE ? [MIG] : [] });
  await q(db, "insert into auth.users (id, email) values ($1, 'anna@e7.test')", [MA]);
  await q(db, "insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@e7.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  for (const [k, v] of [["plan:week:KW44", WOCHE44], ["app:stammdaten", STAMM]])
    await q(db, "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await q(db, "update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
  await karte(db, { lies: true, extra: NACHZUG });
  // 390 fiches de Prod ; aucune à Anna sauf : une chaîne (même wurzel, ≥ 3 fiches) et une fiche seule (KW44|0) ; une à Bert (KW44|1)
  const roh = fichen(zufall(20261105)).liste(390).map((d) => ({ ...d, zeitraum: { tage: [d.zeitraum.kw % 7] } }));
  const zahl = {};
  for (const d of roh) zahl[d.wurzel] = (zahl[d.wurzel] || 0) + 1;
  const w = Object.keys(zahl).find((k) => zahl[k] >= 3);
  L = roh.map((d) => (d.wurzel === w || d.id === "dok-7" ? { ...d, baustelle: "KW44|0", zeitraum: { tage: [0] } }
    : d.id === "dok-9" ? { ...d, baustelle: "KW44|1", zeitraum: { tage: [0] } } : d));
  KETTE = L.filter((d) => d.wurzel === w).map((d) => d.id);
  EINZEL = "dok-7"; FREMD = "dok-9";
  await blobSetzen(db, L, { lies: true });
  // le texte en retard sur les lignes (la Dispo vient d'écrire par la porte directe) — l'état normal de Prod
  const d0 = L.find((d) => d.id === "dok-3");
  const r0 = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify({ ...d0, notiz: "start" }), await version()]))[0].r);
  expect(r0.weg).toBe("zeile");
  await lauf(false); await lauf(true);   // à chaud
  aus = await lauf(false);
  an = await lauf(true);
  alt = await lauf(true, { vorher: alteKoerper });   // les corps d'avant, même l'interrupteur AN : le chemin d'avant
}, 1_500_000);

describe("LOT E7 · dokument_ma_setzen direkt · (a) droits", { timeout: 600_000 }, () => {
  it("le monde : ≈ 3 Mo, chaîne d'Anna ≥ 3 fiches, MA restreinte, porte directe prête pour la Dispo", async () => {
    expect(Number((await q(db, "select octet_length(value) l from public.app_state where key = $1", [DK]))[0].l)).toBeGreaterThan(2500000);
    expect(KETTE.length).toBeGreaterThanOrEqual(3);
    expect(await als(db, MA, async () => (await q(db, "select public.dokumente_ma_eingeschraenkt() b"))[0].b)).toBe(true);
    expect((await q(db, "select public.dokumente_direkt_bereit($1) b", [DK]))[0].b).toBe(true);
  });

  for (const an_ of [false, true]) {
    it(`${an_ ? "AN" : "AUS"} : fiche d'autrui → nicht_zugewiesen ; rien n'est écrit`, async () => {
      await schalter(an_);
      const v = await version();
      const d = (await zeile()).find((x) => x.id === FREMD);
      const vorher = await zeileFiche(FREMD);
      const r = await maRpc({ ...d, umlauf: [{ id: "u-x", art: "app_geoeffnet", am: "2026-11-05T10:00:00.000Z", von: "Anna Muster", maId: "m-1" }] }, v);
      expect(r).toEqual({ ok: false, grund: "nicht_zugewiesen" });
      expect(await version()).toBe(v);
      expect(await zeileFiche(FREMD)).toEqual(vorher);
      // une fiche neuve (id inconnue) non plus
      const neu = await maRpc({ ...d, id: "dok-neu-anna" }, v);
      expect(neu).toEqual({ ok: false, grund: "nicht_zugewiesen" });
      await schalter(false);
    });

    it(`${an_ ? "AN" : "AUS"} : hors dokument_ma_setzen la MA n'écrit rien (dokument_setzen, la porte directe, UPDATE, marque forgée)`, async () => {
      await schalter(an_);
      const v = await version();
      const d = (await zeile()).find((x) => x.id === EINZEL);
      const dok = JSON.stringify({ ...d, umlauf: [{ id: "u-y", art: "app_geoeffnet", am: "2026-11-05T10:00:00.000Z", von: "Anna Muster", maId: "m-1" }] });
      const vorher = await zeileFiche(EINZEL);
      const r1 = await als(db, MA, () => versuch(async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, dok, v]))[0].r));
      const r2 = await als(db, MA, () => versuch(async () => (await q(db, "select public.dokumente_fiches_direkt($1, $2, $3, $4) r", [DK, [EINZEL], [dok], v]))[0].r));
      const r3 = await als(db, MA, () => versuch(async () => (await q(db, "update public.app_state set version = version + 1 where key = $1 returning version", [DK])).length));
      // la marque de la porte, posée à la main dans la même transaction (impossible par PostgREST : une RPC = une transaction)
      await db.exec("begin");
      const r4 = await als(db, MA, () => versuchTx(async () => {
        await q(db, "select set_config('josan.dokument_ma_tuer', txid_current()::text || '|' || $1 || '|' || $2, true)", [DK, EINZEL]);
        return (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, dok, v]))[0].r;
      }));
      const r5 = await als(db, MA, () => versuchTx(async () => (await q(db, "select public.dokumente_fiches_direkt($1, $2, $3, $4) r", [DK, [EINZEL], [dok], v]))[0].r));
      await db.exec("rollback");
      for (const r of [r1, r2, r4, r5]) expect(r && r.ok === true, JSON.stringify(r)).toBe(false);
      expect(r3 === 0 || (r3 && r3.fehler), JSON.stringify(r3)).toBeTruthy();
      expect(await version()).toBe(v);
      expect(await zeileFiche(EINZEL)).toEqual(vorher);
      await schalter(false);
    });
  }

  it("AN : la garde MA juge toujours — l'entrée d'autrui est écartée, le champ interdit et la wurzel restent", () => {
    const G = an.antworten;
    expect(G.every((r) => r && r.ok === true), JSON.stringify(G)).toBe(true);
  });

  it("AN : chemins non-MA inchangés — la Dispo écrit par la même porte, même réponse et même état qu'AUS", async () => {
    const dispo = async (an_) => {
      await db.exec("begin");
      try {
        await schalter(an_);
        const d = (await zeile()).find((x) => x.id === KETTE[0]);
        const r = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify({ ...d, notiz: "dispo-e7" }), await version()]))[0].r);
        return { r: { ok: r.ok, version: Number(r.version), weg: r.weg }, z: await zustand() };
      } finally { await db.exec("rollback"); }
    };
    const a = await dispo(false), b = await dispo(true);
    expect(a.r.weg).toBe("zeile");
    expect(b).toEqual(a);
  });
});

describe("LOT E7 · (b) résultat : parité à l'octet AUS / AN", () => {
  it("les réponses de la porte (ok, version, grund)", () => {
    expect(an.antworten).toEqual(aus.antworten);
  });
  it("le texte après Nachzug, kv_zeilen, Spiegel, têtes, Form, Kopf-Stand, Papierkorb, Notifications", () => {
    expect(an.zustand).toEqual(aus.zustand);
    expect(an.zustand.paritaet.text_gleich_zeilen).toBe(true);
  });
  it("la garde MA a fait la même chose sur la Probe que sur la ligne : entrée d'autrui absente, champ interdit ignoré", async () => {
    // rejoué en AN, puis lu avant annulation
    await db.exec("begin");
    try {
      await schalter(true);
      for (const g of gesten(await zeile())) await maRpc(g, await version());
      const e = await zeileFiche(EINZEL);
      const k1 = await zeileFiche(KETTE[1]);
      expect((e.umlauf || []).map((u) => u.id)).not.toContain("u-fremd");
      expect(e.rueckmeldung && e.rueckmeldung.text).toBe("erledigt");
      expect(k1.felder.a.wert).not.toBe("von Anna umgeschrieben");
      expect(k1.wurzel).not.toBe("dok-fremd");
      expect((k1.umlauf || []).map((u) => u.id)).toContain("u-" + KETTE[1]);
    } finally { await db.exec("rollback"); }
  });
});

describe("LOT E7 · (c) AUS = le chemin d'avant", () => {
  it("AUS : weg « text » (le texte réécrit) ; AN : weg « zeile »", () => {
    expect(aus.wege).toEqual(["text"]);
    expect(an.wege).toEqual(["zeile"]);
  });
  it("AUS = les corps d'avant E7 (20261103171100) : mêmes réponses, même chemin, même état à l'octet", () => {
    expect(alt.wege).toEqual(["text"]);
    expect(aus.antworten).toEqual(alt.antworten);
    expect(aus.zustand).toEqual(alt.zustand);
  });
  it("AUS : le corps de dokument_ma_setzen appelle dokument_setzen sans marque (interrupteur lu, défaut AUS)", async () => {
    const rf = (await q(db, "select value from public.app_config where key = 'read_from'"))[0].value;
    expect(rf["dokumente:ma_direkt"]).toBeUndefined();
    const src = (await q(db, "select prosrc from pg_proc where proname = 'dokument_ma_setzen'"))[0].prosrc;
    expect(src).toContain("if not public.dokumente_ma_direkt_an() then\n    return public.dokument_setzen(p_key, p_dok, p_version);");
  });
});

describe("LOT E7 · (d) mesure", () => {
  it("ms et WAL par geste MA, AUS / AN (journalisé ; borne lâche)", () => {
    const m = (x) => ({ ms: Math.round(median(x.ms)), wal: Math.round(median(x.wal)) });
    const erg = { gesten: aus.ms.length, aus: m(aus), an: m(an) };
    process.stdout.write("[E7 dokument_ma_setzen] " + JSON.stringify(erg) + "\n");
    expect(erg.an.wal).toBeLessThan(erg.aus.wal);
    expect(erg.an.ms).toBeLessThan(erg.aus.ms);
  });
});
