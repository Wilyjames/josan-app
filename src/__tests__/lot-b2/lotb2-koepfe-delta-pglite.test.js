// ============================================================
//  LOT B2 03.11.2026 — DIE KÖPFE SEIT EINEM ZUG (20261103171500).
//   ① Manifest : BEFUND / WAS / NICHT GEÄNDERT / ROLLBACK / REJOUABLE ; kein
//     delete auf app_state/kv_zeilen ; kein Recht an anon ; kein Recht auf die
//     abgeleiteten Tabellen.
//   ② 30 zufällige Gesten (dokument_setzen ersetzen/anhängen, die Tür, Dienst :
//     umstellen, umbenennen, mehrere ; Lösch-Geste ; nur Version) : nach JEDER
//     = dokumente_koepfe_stand_lesen Text-gleich dem alten Körper (171000) und
//     dem Neu-Rechnen ; die Tür ganz = alt ; der CLIENT (kopfStand.js, echter
//     Code, rpc auf PGlite) liest NUR das Delta seit seinem Zug und hält
//     dieselben Köpfe wie die ganze Lesung.
//   ③ Rechte : 16 Profile + 2 MA, 30 zufällige Gesten — ganz = alter Körper (oder beide NULL), Delta
//     nach einer Geste = ganz ; e16_01 EIN : die MA bekommt NULL (wie heute),
//     ihre Köpfe weiter über dokumente_ma_koepfe_lesen (ihre Fiches) ; anon
//     ohne execute ; die Tabellen bleiben zu ; Stand nicht je Fiche → ganz,
//     zug NULL.
//   ④ Zeit : alter Körper → neu, ganz und Delta ; Bytes.
//   ⑤ Client : Tür fehlt (alter Server) → die Tür von EXT-17 ; Delta, das nicht
//     passt → ganz.
//  ERFUNDENE DATEN.
// ============================================================
import process from "node:process";
import { describe, it, expect, afterAll, vi, beforeEach } from "vitest";

const S = vi.hoisted(() => ({ horcher: [], kopf: null, konto: "konto-a" }));
vi.mock("../../lib/storage.js", () => ({
  aufSchreiben: (fn) => { S.horcher.push(fn); return () => {}; },
  aufFicheGeschrieben: () => () => {},
  kontoAktuell: () => S.konto,
  sKopf: async (k) => (S.kopf ? S.kopf(k) : null),
}));

import { karte, q, zufall, fichen, blobSetzen, median, migText, altFunktion, DK, DISPO } from "../perf-0311/_dok-schreiben.js";
import { weltB, als, LOS_B2 } from "../lot-b/_lotb.js";
import { r32Base, PROFILE } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";
import { kopfStandLesen, _kopfStandVergessen, KOPF_SEIT_RPC } from "../../lib/dokument/kopfStand.js";

const F171000 = "20261103171000_lotb_dokumente_kopf_je_fiche.sql";
let db;
afterAll(async () => { if (db) await db.close(); });
beforeEach(() => { _kopfStandVergessen(); S.kopf = null; S.konto = "konto-a"; });

/** Der alte Körper (171000) unter *_alt : dokumente_koepfe_stand_lesen und seine dokumente_kopf_liste. */
async function alterKoerper(d) {
  await d.exec(altFunktion(F171000, "dokumente_kopf_liste", "dokumente_kopf_liste_alt"));
  await d.exec(altFunktion(F171000, "dokumente_koepfe_stand_lesen", "dokumente_koepfe_stand_lesen_alt")
    .replaceAll("public.dokumente_kopf_liste(", "public.dokumente_kopf_liste_alt("));
  await d.exec("grant execute on function public.dokumente_kopf_liste_alt(text, bigint, timestamptz, bigint, text) to authenticated");
  await d.exec("grant execute on function public.dokumente_koepfe_stand_lesen_alt() to authenticated");
}
const ohneTuer = (r) => (r == null ? r : { liste: r.liste, n: r.n, version: r.version, am: r.am });
/** Ein rpc wie supabase-js, auf PGlite, als `sub` ; zählt Aufrufe und Bytes. */
function pgRpc(d, sub, log) {
  return async (name, args = {}) => {
    const keys = Object.keys(args);
    const sql = `select public.${name}(${keys.map((k, i) => `${k} => $${i + 1}`).join(", ")})::text r`;
    try {
      const t = await als(d, sub, async () => (await q(d, sql, keys.map((k) => args[k])))[0].r);
      if (log) log.push({ name, args, bytes: t == null ? 0 : t.length });
      return { data: t == null ? null : JSON.parse(t), error: null, status: 200 };
    } catch (e) { return { data: null, error: { code: e.code, message: e.message }, status: 400 }; }
  };
}
const kopfDer = async (d) => {
  const r = (await q(d, "select version, updated_at from public.app_state where key = $1", [DK]))[0];
  return r ? { key: DK, da: true, v: Number(r.version), am: new Date(r.updated_at).toISOString() } : null;
};
const version = async (d) => Number((await q(d, "select version from public.app_state where key = $1", [DK]))[0].version);
const lokalGeschrieben = () => { for (const fn of S.horcher) fn(DK); };

describe("LOT B2 · die Köpfe seit einem Zug", { timeout: 1200000 }, () => {
  it("① Manifest", () => {
    const sql = migText(LOS_B2);
    for (const s of ["BEFUND", "WAS", "NICHT GEÄNDERT", "ROLLBACK", "REJOUABLE"]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/delete from public\.(app_state|kv_zeilen|papierkorb|ausgangsdokumente)\b/i);
    expect(code).not.toMatch(/grant [^;]* to [^;]*\banon\b/i);
    expect(code).not.toMatch(/grant [^;]* on (table )?public\.dokumente_kopf_(zeile|weg)/i);
    expect(code).not.toMatch(/create or replace function public\.dokumente_koepfe_stand_lesen\(/);
  });

  it("② 30 zufällige Gesten : alter Körper = neu ; der Client liest nur das Delta und hält dieselben Köpfe", async () => {
    db = await weltB();
    await alterKoerper(db);
    await karte(db, {});
    const rnd = zufall(20261103);
    const { fiche } = fichen(rnd);
    let modell = fichen(zufall(9)).liste(80);
    await blobSetzen(db, modell);
    const log = [];
    const rpc = pgRpc(db, DISPO, log);
    S.kopf = () => kopfDer(db);
    const erst = await kopfStandLesen({ rpc });
    expect(log.map((x) => [x.name, x.args.p_zug])).toEqual([[KOPF_SEIT_RPC, null]]);
    const ganzBytes = log[0].bytes;
    let naechste = 9000;
    const wege = {};
    let deltaBytes = 0, deltas = 0;
    void erst;
    for (let schritt = 0; schritt < 30; schritt++) {
      const v = await version(db);
      const r = rnd();
      let weg;
      if (r < 0.25) {
        weg = "setzen_ersetzen";
        const i = Math.floor(rnd() * modell.length);
        const neu = { ...modell[i], zustand: "Entwurf", notiz: "S" + schritt, zuErgaenzen: rnd() < 0.5 ? [] : modell[i].zuErgaenzen };
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.map((x, k) => (k === i ? neu : x));
      } else if (r < 0.37) {
        weg = "setzen_anhaengen";
        const neu = rnd() < 0.5 ? fiche(naechste++) : { ...fiche(naechste++), wurzel: modell[0].wurzel };
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = [...modell, neu];
      } else if (r < 0.5) {
        weg = "tuer";
        const idx = [...new Set(Array.from({ length: 1 + Math.floor(rnd() * 2) }, () => Math.floor(rnd() * modell.length)))];
        const aend = idx.map((i) => ({ teil: "", id: modell[i].id, alt: modell[i], neu: JSON.stringify({ ...modell[i], notiz: "T" + schritt }) }));
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [DK, JSON.stringify(aend)]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        for (const a of aend) modell[modell.findIndex((x) => x.id === a.id)] = JSON.parse(a.neu);
      } else if (r < 0.6) {
        weg = "dienst_umstellen";
        const i = 1 + Math.floor(rnd() * (modell.length - 1));
        modell = [modell[i], ...modell.slice(0, i), ...modell.slice(i + 1)];
        await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(modell), DK]);
      } else if (r < 0.7) {
        weg = "dienst_umbenennen";   // dieselbe Stelle, eine neue id (und ein neuer Titel)
        const i = Math.floor(rnd() * modell.length);
        modell = modell.map((x, k) => (k === i ? { ...x, id: "dok-neu-" + schritt, titel: "Umbenannt " + schritt } : x));
        await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(modell), DK]);
      } else if (r < 0.78) {
        weg = "dienst_mehrere";
        modell = modell.map((x, k) => (k % 17 === schritt % 17 ? { ...x, notiz: "D" + schritt } : x));
        await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(modell), DK]);
      } else if (r < 0.9) {
        weg = "entfernen";
        const i = Math.floor(rnd() * modell.length);
        const res = await als(db, DISPO, async () => (await q(db, "select public.dokumente_entfernen($1, $2, $3) r", [DK, [modell[i].id], v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        modell = modell.filter((_, k) => k !== i);
      } else {
        weg = "nur_version";
        await q(db, "update public.app_state set version = version + 1, updated_at = now() where key = $1", [DK]);
      }
      wege[weg] = (wege[weg] || 0) + 1;
      if (rnd() < 0.5) lokalGeschrieben();   // eine eigene Schreibung : die Antwort gilt nicht mehr, die Basis des Deltas bleibt
      // der alte Körper, das Neu-Rechnen, die neue Tür ganz
      const t = await als(db, DISPO, async () => (await q(db, `select public.dokumente_koepfe_stand_lesen()::text a, public.dokumente_koepfe_stand_lesen_alt()::text b,
          public.dokumente_koepfe_stand_rechnen()::text c, public.dokumente_koepfe_stand_seit(null)::text d`))[0]);
      expect(t.a, weg + "#" + schritt).toBe(t.b);
      expect(t.a, weg + "#" + schritt).toBe(t.c);
      const ganz = JSON.parse(t.d);
      expect(ganz.ganz).toBe(true);
      expect(Number.isInteger(ganz.zug)).toBe(true);
      expect(ohneTuer(ganz), weg).toEqual(JSON.parse(t.b));
      // der Client : nur das Delta seit seinem Zug
      const vorher = log.length;
      const k = await kopfStandLesen({ rpc });
      const neu = log.slice(vorher);
      expect(k, weg + "#" + schritt).toEqual(JSON.parse(t.b));
      expect(neu.length, weg).toBe(1);
      expect(neu[0].name).toBe(KOPF_SEIT_RPC);
      expect(neu[0].args.p_zug, weg + " : Delta, nicht ganz").not.toBe(null);
      deltaBytes += neu[0].bytes; deltas++;
    }
    const st = (await q(db, "select je_fiche from public.dokumente_kopf_stand where key = $1", [DK]))[0];
    expect(st.je_fiche).toBe(true);
    process.stdout.write(`[LOT-B2 delta] Wege ${JSON.stringify(wege)} ; ganz ${ganzBytes} B, Delta Ø ${Math.round(deltaBytes / deltas)} B\n`);
    for (const w of ["setzen_ersetzen", "setzen_anhaengen", "entfernen", "dienst_umbenennen"]) expect(wege[w], w).toBeGreaterThan(0);
    expect(deltaBytes / deltas).toBeLessThan(ganzBytes / 4);
  });

  it("②b Delta direkt : ändern, anhängen, entfernen, umbenennen — genau die betroffenen Fiches", async () => {
    const d = (zug) => als(db, DISPO, async () => JSON.parse((await q(db, "select public.dokumente_koepfe_stand_seit($1)::text r", [zug]))[0].r));
    const L = JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
    let z = (await d(null)).zug;
    // nichts geändert : leer, ohne Reihenfolge
    let r = await d(z);
    expect([r.ganz, r.neu, r.weg, r.ids, r.laenge]).toEqual([false, [], [], undefined, L.length]);
    // nur Version : leer
    await q(db, "update public.app_state set version = version + 1, updated_at = now() where key = $1", [DK]);
    r = await d(z);
    expect([r.neu, r.weg, r.ids]).toEqual([[], [], undefined]);
    // ändern : genau eine
    const geaendert = { ...L[3], notiz: "genau" };
    expect((await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(geaendert), await version(db)]))[0].r)).ok).toBe(true);
    r = await d(z);
    expect([r.neu.map((x) => x.id), r.weg, r.ids]).toEqual([[L[3].id], [], undefined]);
    expect(r.neu[0].kopf.notiz).toBe("genau");
    z = r.zug;
    // anhängen : eine, mit Reihenfolge
    const neu = fichen(zufall(77)).fiche(99001);
    expect((await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(neu), await version(db)]))[0].r)).ok).toBe(true);
    r = await d(z);
    expect([r.neu.map((x) => x.id), r.weg, r.ids.at(-1), r.laenge]).toEqual([[neu.id], [], neu.id, L.length + 1]);
    z = r.zug;
    // entfernen : weg, Reihenfolge, keine neuen Köpfe (die Stellen rücken, die Köpfe bleiben)
    expect((await als(db, DISPO, async () => (await q(db, "select public.dokumente_entfernen($1, $2, $3) r", [DK, [L[5].id], await version(db)]))[0].r)).ok).toBe(true);
    r = await d(z);
    expect([r.neu, r.weg, r.ids.includes(L[5].id), r.laenge]).toEqual([[], [L[5].id], false, L.length]);
    z = r.zug;
    // umbenennen (Dienst) : die alte id weg, die neue neu
    const cur = JSON.parse((await q(db, "select value from public.app_state where key = $1", [DK]))[0].value);
    const alt = cur[2].id;
    cur[2] = { ...cur[2], id: "dok-umbenannt" };
    await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(cur), DK]);
    r = await d(z);
    expect([r.neu.map((x) => x.id), r.weg, r.ids[2]]).toEqual([["dok-umbenannt"], [alt], "dok-umbenannt"]);
    // wieder angelegt : nicht mehr weg
    cur[2] = { ...cur[2], id: alt };
    await q(db, "update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2", [JSON.stringify(cur), DK]);
    r = await d(z);
    expect([r.neu.map((x) => x.id), r.weg]).toEqual([[alt], ["dok-umbenannt"]]);
    // ein Zug aus der Zukunft : ganz
    r = await d(r.zug + 1000);
    expect(r.ganz).toBe(true);
  });

  it("④ Zeit : alter Körper (171000) → neu ; ganz und Delta (295 Fiches, 2,2 Mo)", async () => {
    await karte(db, {});
    const L = fichen(zufall(4711)).liste(295);
    await blobSetzen(db, L);
    // ZUG5-ROT (04.11.2026) : sous charge (la suite tourne à côté, charge 5–6), la médiane de 9 passages
    // à la suite d'une seule requête suivait le bruit de la machine (Delta 5,8–8,6 ms, et neu_stand_lesen
    // au-dessus d'alt), sans changement du code. Les requêtes se mesurent donc EN ALTERNANCE, tour par tour
    // (le bruit les touche toutes pareil) : comparaisons sur les médianes ; seuils absolus sur le MEILLEUR
    // passage (la charge n'ajoute que du temps, jamais n'en retire : le minimum est le coût propre).
    const ARTEN = {
      alt_stand_lesen: ["select public.dokumente_koepfe_stand_lesen_alt()::text r", []],
      neu_stand_lesen: ["select public.dokumente_koepfe_stand_lesen()::text r", []],
      neu_ganz: ["select public.dokumente_koepfe_stand_seit(null)::text r", []],
      neu_delta: ["select public.dokumente_koepfe_stand_seit($1)::text r", null],
    };
    const z = await als(db, DISPO, async () => JSON.parse((await q(db, "select public.dokumente_koepfe_stand_seit(null)::text r"))[0].r).zug);
    expect((await als(db, DISPO, async () => (await q(db, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify({ ...L[7], notiz: "Z" }), await version(db)]))[0].r)).ok).toBe(true);
    ARTEN.neu_delta[1] = [z];
    const einmal = (sql, p) => als(db, DISPO, async () => { const t0 = performance.now(); await q(db, sql, p); return performance.now() - t0; });
    const t = Object.fromEntries(Object.keys(ARTEN).map((k) => [k, []]));
    for (let runde = 0; runde < 15; runde++) for (const [k, [sql, p]] of Object.entries(ARTEN)) t[k].push(await einmal(sql, p));
    const erg = Object.fromEntries(Object.entries(t).map(([k, l]) => [k, median(l)]));
    const best = Object.fromEntries(Object.entries(t).map(([k, l]) => [k, Math.min(...l)]));
    const rz = []; for (let i = 0; i < 3; i++) rz.push(await einmal("select public.dokumente_koepfe_stand_rechnen()::text r", []));
    erg.rechnen = median(rz);
    const b = await als(db, DISPO, async () => (await q(db, "select length(public.dokumente_koepfe_stand_seit(null)::text) g, length(public.dokumente_koepfe_stand_seit($1)::text) d", [z]))[0]);
    process.stdout.write("[LOT-B2 Zeit] " + JSON.stringify({ median: erg, best }, (k, v) => (typeof v === "number" ? Math.round(v * 10) / 10 : v)) + ` ; Bytes ganz ${b.g}, Delta ${b.d}\n`);
    expect(best.neu_ganz).toBeLessThan(30);
    expect(best.neu_delta).toBeLessThan(5);
    expect(erg.neu_delta, "le Delta coûte moins que le ganz (mêmes tours)").toBeLessThan(erg.neu_ganz);
    expect(erg.neu_ganz).toBeLessThan(erg.alt_stand_lesen);
    expect(erg.neu_stand_lesen).toBeLessThan(erg.alt_stand_lesen * 1.1 + 2);
    expect(b.d).toBeLessThan(b.g / 20);
  });

  it("⑤ Client : Tür fehlt (alter Server) → EXT-17 ; Delta, das nicht passt → ganz", async () => {
    // alter Server
    const log = [];
    const echt = pgRpc(db, DISPO, log);
    const alt = async (name, args) => (name === KOPF_SEIT_RPC ? { data: null, error: { code: "PGRST202" }, status: 404 } : echt(name, args));
    const a = await kopfStandLesen({ rpc: alt });
    const b = await als(db, DISPO, async () => JSON.parse((await q(db, "select public.dokumente_koepfe_stand_lesen()::text r"))[0].r));
    expect(a).toEqual(b);
    expect(log.map((x) => x.name)).toEqual(["dokumente_koepfe_stand_lesen"]);
    lokalGeschrieben();
    await kopfStandLesen({ rpc: alt });
    expect(log.map((x) => x.name)).toEqual(["dokumente_koepfe_stand_lesen", "dokumente_koepfe_stand_lesen"]);
    // ein Delta, das nicht passt (Länge falsch) → die ganze Lesung im selben Gang
    _kopfStandVergessen();
    const log2 = [];
    const e2 = pgRpc(db, DISPO, log2);
    await kopfStandLesen({ rpc: e2 });
    lokalGeschrieben();
    const kaputt = async (name, args) => {
      const r = await e2(name, args);
      if (r.data && r.data.ganz === false) r.data.laenge += 1;
      return r;
    };
    const c = await kopfStandLesen({ rpc: kaputt });
    expect(c).toEqual(b);
    expect(log2.map((x) => x.args.p_zug === null)).toEqual([true, false, true]);
  });
});

describe("LOT B2 ③ · Rechte : 16 Profile + MA", { timeout: 1200000 }, () => {
  let R;
  afterAll(async () => { if (R) await R.close(); });
  const ROLLEN = [...PROFILE, "dispo", "anna", "bert"];   // 15 Dispo-Profile + einsatzleiter = 16 ; MA anna (drole mitarbeiter), bert (ohne drole)
  const alsR = async (wer, fn) => {
    const rolle = wer === "anna" || wer === "bert" ? "mitarbeiter" : wer === "dispo" ? "einsatzleiter" : "disposition";
    await R.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], user_role: rolle, role: "authenticated" })]);
    await R.exec("set role authenticated");
    try { return await fn(); } finally {
      await R.exec("reset role");
      await R.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const lesen = (wer, zug = null) => alsR(wer, async () => (await q(R, `select public.dokumente_koepfe_stand_lesen_alt()::text a,
      public.dokumente_koepfe_stand_seit($1)::text s`, [zug]))[0]);
  const setzenR = async (L) => R.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1, updated_at = now()`, [DK, JSON.stringify(L)]);

  it("ganz = alter Körper, Delta nach Gesten = ganz ; MA bei e16_01 EIN : NULL ; anon ohne Recht ; Tabellen zu", async () => {
    R = await r32Base();
    await alterKoerper(R);
    const { liste } = fichen(zufall(3));
    let L = liste(60);
    await setzenR(L);
    const zuege = {};
    for (const wer of ROLLEN) {
      const r = await lesen(wer);
      const s = r.s == null ? null : JSON.parse(r.s);
      expect(ohneTuer(s), wer).toEqual(r.a == null ? null : JSON.parse(r.a));
      zuege[wer] = s ? s.zug : null;
    }
    expect(zuege.master, "master liest").not.toBe(null);
    // Gesten (Dienst) : ändern, anhängen, entfernen, umbenennen
    L = L.map((x, i) => (i === 4 ? { ...x, notiz: "R" } : x));
    L = [...L.slice(0, 10), ...L.slice(11), { ...L[0], id: "dok-r-neu" }];
    L[20] = { ...L[20], id: "dok-r-umbenannt" };
    await setzenR(L);
    for (const wer of ROLLEN) {
      const r = await lesen(wer, zuege[wer]);
      const voll = await lesen(wer);
      if (r.a == null) { expect([r.s, voll.s], wer).toEqual([null, null]); continue; }
      const s = JSON.parse(r.s);
      expect(s.ganz, wer).toBe(false);
      expect(s.neu.map((x) => x.id).sort(), wer).toEqual(["dok-r-neu", "dok-r-umbenannt", L[4].id].sort());
      expect(s.weg.length, wer).toBe(2);
      expect(ohneTuer(JSON.parse(voll.s)), wer).toEqual(JSON.parse(r.a));
    }
    // 30 zufällige Gesten (Dienst und dokument_setzen) : je Rolle Delta seit ihrem Zug, angewandt = ganz = alter Körper
    const halt = {};
    for (const wer of ROLLEN) {
      const s = JSON.parse((await lesen(wer)).s || "null");
      halt[wer] = s && { zug: s.zug, liste: s.liste };
    }
    process.stdout.write(`[LOT-B2 Rechte] lesen ganz : ${ROLLEN.filter((w) => halt[w]).length}/${ROLLEN.length} (${ROLLEN.filter((w) => !halt[w]).join(",") || "alle"} : NULL wie alt)\n`);
    const rnd = zufall(1717);
    const neuFiche = fichen(zufall(31)).fiche;
    let nx = 5000;
    for (let g = 0; g < 30; g++) {
      const r = rnd();
      if (r < 0.3) { const i = Math.floor(rnd() * L.length); L = L.map((x, k) => (k === i ? { ...x, notiz: "G" + g, zuErgaenzen: [] } : x)); }
      else if (r < 0.45) L = [...L, neuFiche(nx++)];
      else if (r < 0.6) { const i = Math.floor(rnd() * L.length); L = L.filter((_, k) => k !== i); }
      else if (r < 0.75) { const i = Math.floor(rnd() * L.length); L = L.map((x, k) => (k === i ? { ...x, id: "dok-g" + g } : x)); }
      else if (r < 0.85) { const i = 1 + Math.floor(rnd() * (L.length - 1)); L = [L[i], ...L.slice(0, i), ...L.slice(i + 1)]; }
      if (r < 0.92) await setzenR(L);
      else {
        const v = Number((await q(R, "select version from public.app_state where key = $1", [DK]))[0].version);
        const d = { ...L[g % L.length], notiz: "M" + g };
        const res = await alsR("master", async () => (await q(R, "select public.dokument_setzen($1, $2, $3) r", [DK, JSON.stringify(d), v]))[0].r);
        expect(res.ok, JSON.stringify(res)).toBe(true);
        L = L.map((x) => (x.id === d.id ? d : x));
      }
      for (const wer of ROLLEN) {
        const h = halt[wer];
        const r2 = await lesen(wer, h ? h.zug : null);
        if (r2.a == null) { expect(r2.s, wer).toBe(null); halt[wer] = null; continue; }
        const s = JSON.parse(r2.s);
        const alt = JSON.parse(r2.a);
        let liste;
        if (s.ganz) liste = s.liste;
        else {
          const m = new Map(h.liste.map((k) => [String(k.id), k]));
          for (const id of s.weg) m.delete(id);
          for (const e of s.neu) m.set(e.id, e.kopf);
          liste = (s.ids || h.liste.map((k) => String(k.id))).map((id) => m.get(id));
          expect(liste.length, wer).toBe(s.laenge);
        }
        expect(h == null || s.ganz === false, wer + " : Delta").toBe(true);
        expect({ liste, n: s.n, version: s.version, am: s.am }, wer + "#" + g).toEqual(alt);
        halt[wer] = { zug: s.zug, liste };
      }
    }
    // MA eingeschränkt (e16_01 EIN) : NULL wie der alte Körper ; ihre Köpfe über ma_koepfe_lesen
    await R.query("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
    const ma = await lesen("anna", zuege.anna);
    expect([ma.a, ma.s]).toEqual([null, null]);
    const ma0 = await lesen("anna");
    expect(ma0.s).toBe(null);
    const st = (await q(R, "select version, updated_at, octet_length(value) l from public.app_state where key = $1", [DK]))[0];
    const direkt = await alsR("anna", async () => (await q(R, "select public.dokumente_kopf_ausgabe($1, $2, $3, $4, null)::text r", [DK, st.version, st.updated_at, st.l]))[0].r);
    expect(direkt, "kein Weg an der Wache vorbei").toBe(null);
    const dm = await alsR("master", async () => (await q(R, "select public.dokumente_kopf_ausgabe($1, $2, $3, $4, null)::text r", [DK, st.version, st.updated_at, st.l]))[0].r);
    expect(dm, "master : derselbe Aufruf antwortet").not.toBe(null);
    const mk = await alsR("anna", async () => (await q(R, "select public.dokumente_ma_koepfe_lesen()::text r"))[0].r);
    void mk;   // ihre Fiches (Regel r3638, Bank r3638) — die Delta-Tür gibt ihr nichts darüber hinaus
    await R.query("update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01'");
    // Rechte
    const recht = (await q(R, `select has_function_privilege('anon', 'public.dokumente_koepfe_stand_seit(bigint)', 'execute') a,
        has_function_privilege('anon', 'public.dokumente_kopf_ausgabe(text, bigint, timestamptz, bigint, bigint)', 'execute') b,
        has_function_privilege('authenticated', 'public.dokumente_koepfe_stand_seit(bigint)', 'execute') e`))[0];
    expect(recht).toEqual({ a: false, b: false, e: true });
    // die abgeleiteten Tabellen : RLS ohne Policy — ein Client sieht keine Zeile (der Dienst schon)
    const dienst = (await q(R, "select (select count(*) from public.dokumente_kopf_zeile)::int z, (select count(*) from public.dokumente_kopf_weg)::int w"))[0];
    expect(dienst.z * dienst.w).toBeGreaterThan(0);
    const client = await alsR("master", async () => (await q(R, "select (select count(*) from public.dokumente_kopf_zeile)::int z, (select count(*) from public.dokumente_kopf_weg)::int w"))[0]);
    expect(client).toEqual({ z: 0, w: 0 });
  });

  it("Stand nicht je Fiche (ids doppelt) → ganz wie der alte Körper, zug NULL", async () => {
    const { liste } = fichen(zufall(5));
    const L = liste(20);
    L[7] = { ...L[7], id: L[3].id };
    await setzenR(L);
    expect((await q(R, "select je_fiche from public.dokumente_kopf_stand where key = $1", [DK]))[0].je_fiche).toBe(false);
    for (const wer of ["master", "lnb", "anna"]) {
      const r = await lesen(wer, 5);
      if (r.a == null) { expect(r.s, wer).toBe(null); continue; }
      const s = JSON.parse(r.s);
      expect([s.ganz, s.zug], wer).toEqual([true, null]);
      expect(ohneTuer(s), wer).toEqual(JSON.parse(r.a));
    }
  });
});
