// ============================================================
//  M9 · 01.12.2026 — HOTFIX « kraftstoff-mehrere-belege » : banc PGlite de la garde serveur
//  (20261201005000, clé kraftstoff:mehrere_belege_1201). Monde des droits de PRODUCTION (_welt.js), clés de prod :
//  kraftstoff.beleg_geldfelder_fest = ein (W-04), kraftstoff:geld_einsatzleitung_maske = an,
//  kraftstoff:beleg_teilannahme_1128 = an, kv_spiegel.fuelreq = an. Données inventées.
//   ① AUS : poser ou changer des Teile → 55000 ; le reste de l'écriture d'aujourd'hui passe.
//   ② AN, session Mitarbeiter (par SA part, app_state_eigen_schreiben) : il ajoute un Teil « eingereicht » ;
//      il ne prüft pas, ne change pas un Teil d'avant, ne touche ni belegBetrag ni verbuchtDifferenz (42501).
//   ③ AN, Kraftstoff-Manager : Prüfung d'un Teil (belegBetrag = Σ geprüft) ; un montant qui ne suit pas la Σ,
//      un Beleg geprüft avec un Teil en attente, un Teil retiré → check_violation (23514).
//   ④ le miroir kraftstoff_kv_eintraege porte `teile` tel quel (aller-retour) ; l'Einsatzleitung n'en lit aucun montant.
//   ⑤ la garde canonique T12 ; l'inverse refuse (55000) sous la clé et retire tout sans elle.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";

const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;
const SCHALTER = "kraftstoff:mehrere_belege_1201";
const T0 = "2026-11-30T09:00:00.000Z";
const TEIL1 = { id: "t-1", dateien: ["m-1"], dateienSha256: [], betrag: 30, ocrBetrag: 29.5, ocrTickets: [{ datei: "m-1", betrag: 29.5 }], ocrNichtGelesen: [],
  status: "eingereicht", betragGeprueft: null, geprueftAm: null, geprueftVon: null, createdAt: T0, clientRequestId: "k-1", ueberzogen: false, kmStand: null };
const TEIL2 = { ...TEIL1, id: "t-2", dateien: ["m-2"], betrag: 20, ocrBetrag: null, ocrTickets: [], clientRequestId: "k-2" };
const W = (beleg = {}) => ({
  anfragen: [{ id: "an-m", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 50, createdAt: "2026-11-30T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-m", anfrageId: "an-m", maId: MAID, betrag: 50, gesendetAm: "2026-11-30T08:00:00.000Z", createdAt: "2026-11-30T08:00:00.000Z" }],
  belege: [{ id: "b-m", transaktionId: "tx-m", dateiId: "m-1", dateien: ["m-1"], dateienSha256: [], belegBetrag: 0, betragGesendet: 50, betragAusgezahlt: 50,
    status: "eingereicht", createdAt: T0, verbuchtDifferenz: 0, ocrBetrag: 29.5, ocrStatus: "vorschlag", ocrTickets: [{ datei: "m-1", betrag: 29.5 }], baustellen: [],
    teile: [TEIL1], ...beleg }],
  bewegungen: [], konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});
const FEHLT = () => ({ ...W(), belege: [{ id: "b-m", transaktionId: "tx-m", dateiId: null, belegBetrag: null, betragGesendet: 50, betragAusgezahlt: 50,
  ocrBetrag: null, ocrStatus: null, status: "fehlt", erinnerungsStufe: 1, createdAt: T0, verbuchtDifferenz: 0 }], anfragen: [{ ...W().anfragen[0], status: "angenommen" }] });

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const versuch = async (wer, fn) => { try { return { ok: await als(db, wer, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; } };
async function readFrom(k, w) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (w == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [k, w]);
}
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
const lesen = async () => { const r = (await q("select value, version from public.app_state where key = $1", [FK]))[0]; return { value: JSON.parse(r.value), version: Number(r.version) }; };
const casAls = (wer, wert) => versuch(wer, async () => {
  const vor = await lesen();
  const n = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(wert), vor.version + 1, vor.version]);
  if (!n.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
  return true;
});
/** le Mitarbeiter écrit par SA part (le chemin réel du client) */
const maSchreibt = (fn) => versuch("ma", async () => {
  const vor = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r;
  const alt = JSON.parse(vor.value);
  await q("select public.app_state_eigen_schreiben($1, $2, $3)", [FK, JSON.stringify(fn(alt)), Number(vor.version)]);
  return true;
});
const mitBeleg = (S, f) => ({ ...S, belege: S.belege.map((b) => (b.id === "b-m" ? f(b) : b)) });

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.app_config (key, value) values ('kv_spiegel', '{\"fuelreq\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  await readFrom("kraftstoff.beleg_geldfelder_fest", "ein");
  await readFrom("kraftstoff:geld_einsatzleitung_maske", "an");
  await readFrom("kraftstoff:beleg_teilannahme_1128", "an");
  await readFrom(SCHALTER, "an");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS — la garde refuse toute pose de Teile (55000), le reste passe", () => {
  it("Kraftstoff-Manager et Mitarbeiter : un Teil de plus → 55000 ; une écriture sans Teile → passe", async () => {
    await readFrom(SCHALTER, null);
    try {
      await stand(W());
      expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, teile: [...b.teile, TEIL2] })))).fehler).toBe("55000");
      expect((await maSchreibt((S) => mitBeleg(S, (b) => ({ ...b, teile: [...b.teile, TEIL2], dateien: [...b.dateien, "m-2"] })))).fehler).toBe("55000");
      const S = (await lesen()).value;
      expect((await casAls("kraftstoff", { ...S, chats: [{ id: "c-1", transaktionId: "tx-m", von: "dispo", text: "Probe", createdAt: T0 }] })).ok).toBe(true);
      // un Beleg d'aujourd'hui (sans Teile) : le dépôt du Mitarbeiter comme avant
      await stand(FEHLT());
      expect((await maSchreibt((S2) => mitBeleg(S2, (b) => ({ ...b, dateiId: "m-1", dateien: ["m-1"], belegBetrag: 50, status: "eingereicht", verbuchtDifferenz: 0 })))).ok).toBe(true);
    } finally { await readFrom(SCHALTER, "an"); }
  });
});

describe("② AN — session Mitarbeiter : il ajoute, il ne décide pas", () => {
  it("1er dépôt (Beleg « fehlt ») avec teile[1], belegBetrag 0, verbuchtDifferenz 0 → passe ; avec un montant au Beleg → 42501", async () => {
    await stand(FEHLT());
    const neu = (betrag) => (S) => mitBeleg(S, (b) => ({ ...b, dateiId: "m-1", dateien: ["m-1"], belegBetrag: betrag, status: "eingereicht", verbuchtDifferenz: 0, teile: [TEIL1] }));
    expect((await maSchreibt(neu(30))).fehler).toBe("42501");
    expect((await maSchreibt(neu(0))).ok).toBe(true);
    expect((await lesen()).value.belege[0].teile).toEqual([TEIL1]);
  });
  it("un 2e Teil « eingereicht » → passe", async () => {
    await stand(W());
    expect((await maSchreibt((S) => mitBeleg(S, (b) => ({ ...b, dateien: [...b.dateien, "m-2"], teile: [...b.teile, TEIL2] })))).ok).toBe(true);
    expect((await lesen()).value.belege[0].teile.map((t) => t.id)).toEqual(["t-1", "t-2"]);
  });
  it("Teil neuf déjà geprüft, Teil d'avant changé, belegBetrag ou statut touchés → 42501, rien n'est écrit", async () => {
    await stand(W());
    const vor = JSON.stringify((await lesen()).value);
    for (const f of [
      (b) => ({ ...b, teile: [...b.teile, { ...TEIL2, status: "geprueft", betragGeprueft: 20 }] }),
      (b) => ({ ...b, teile: [...b.teile, { ...TEIL2, geprueftAm: T0 }] }),
      (b) => ({ ...b, teile: [{ ...TEIL1, betrag: 300 }] }),
      (b) => ({ ...b, belegBetrag: 50 }),
      (b) => ({ ...b, status: "geprueft" }),
    ]) expect((await maSchreibt((S) => mitBeleg(S, f))).fehler).toBe("42501");
    expect(JSON.stringify((await lesen()).value)).toBe(vor);
  });
});

describe("③ AN — Kraftstoff-Manager : la Prüfung d'un Teil, l'invariant belegBetrag = Σ geprüft", () => {
  for (const wer of ["kraftstoff", "chefin", "master"]) {
    it(`${wer} : Teil geprüft à 28 → belegBetrag 28 passe ; aucun euro au compte`, async () => {
      await stand(W());
      const S = mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 28, teile: [{ ...TEIL1, status: "geprueft", betragGeprueft: 28, geprueftAm: T0, geprueftVon: "Probe KM" }] }));
      expect((await casAls(wer, S)).ok).toBe(true);
      expect((await lesen()).value.bewegungen).toEqual([]);
    });
  }
  it("belegBetrag qui ne suit pas la Σ, Beleg geprüft avec un Teil en attente, Teil retiré → 23514", async () => {
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"] }));
    const S = (await lesen()).value;
    const geprueft1 = { ...TEIL1, status: "geprueft", betragGeprueft: 30, geprueftAm: T0, geprueftVon: "Probe KM" };
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 50, teile: [geprueft1, TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 30, status: "geprueft", teile: [geprueft1, TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, teile: [TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 30, teile: [geprueft1, TEIL2] })))).ok).toBe(true);
  });
  it("une Teilannahme (Beleg geprüft au montant accepté, Teil en attente) sur un Beleg à Teile est refusée par la garde", async () => {
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"] }));
    const S = (await lesen()).value;
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, status: "geprueft", belegBetrag: 30, dateien: ["m-1"], verbuchtDifferenz: -20 })))).fehler).toBe("23514");
  });
  it("la clôture (Prüfung existante, Σ geprüft) passe, avec son écriture de compte", async () => {
    const g1 = { ...TEIL1, status: "geprueft", betragGeprueft: 30, geprueftAm: T0, geprueftVon: "Probe KM" };
    const g2 = { ...TEIL2, status: "geprueft", betragGeprueft: 15, geprueftAm: T0, geprueftVon: "Probe KM" };
    await stand(W({ teile: [g1, g2], dateien: ["m-1", "m-2"], belegBetrag: 45 }));
    const S = (await lesen()).value;
    const zu = { ...mitBeleg(S, (b) => ({ ...b, status: "geprueft", geprueftAm: T0, geprueftVon: "Probe KM", verbuchtDifferenz: -5 })),
      anfragen: S.anfragen.map((a) => ({ ...a, status: "abgeschlossen" })),
      bewegungen: [{ id: "bw-z", maId: MAID, betrag: -5, grund: "korrektur", refId: "b-m", notiz: "Prüfung: Beleg 45,00 €", createdAt: T0 }] };
    expect((await casAls("kraftstoff", zu)).ok).toBe(true);
  });
});

describe("④ miroir et masque", () => {
  it("kraftstoff_kv_eintraege porte `teile` tel quel (aller-retour jsonb)", async () => {
    await stand(W());
    const S0 = (await lesen()).value;   // le miroir suit l'écriture réelle (sous les gardes) : le 2e Teil posé par le manager
    expect((await casAls("kraftstoff", mitBeleg(S0, (b) => ({ ...b, dateien: ["m-1", "m-2"], teile: [TEIL1, TEIL2] })))).ok).toBe(true);
    const rows = await als(db, "kraftstoff", async () => q("select eintrag_id, daten from public.kraftstoff_kv_eintraege where quelle = $1 and teil = 'belege'", [FK]));
    const r = rows.find((x) => x.eintrag_id === "b-m");
    expect(r.daten.teile).toEqual([TEIL1, TEIL2]);
    const pfade = await als(db, "kraftstoff", async () => q("select (x->>'status') s, (x->>'id') i from public.kraftstoff_kv_eintraege e, jsonb_array_elements(e.daten->'teile') x where e.quelle = $1 and e.eintrag_id = 'b-m'", [FK]));
    expect(pfade).toEqual([{ s: "eingereicht", i: "t-1" }, { s: "eingereicht", i: "t-2" }]);
  });
  it("l'Einsatzleitung lit les Teile sans aucun montant (betrag, betragGeprueft, ocrBetrag, tickets)", async () => {
    await stand(W({ teile: [{ ...TEIL1, status: "geprueft", betragGeprueft: 30 }, TEIL2], belegBetrag: 30, dateien: ["m-1", "m-2"] }));
    const S = await als(db, "einsatzleiter", async () => JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r.value));
    const t = S.belege.find((b) => b.id === "b-m").teile;
    expect(t.map((x) => x.status)).toEqual(["geprueft", "eingereicht"]);
    for (const x of t) for (const k of ["betrag", "betragGeprueft", "ocrBetrag"]) expect([k, x[k]]).toEqual([k, undefined]);
    expect(t[0].ocrTickets.every((x) => x.betrag === undefined)).toBe(true);
  });
});

describe("⑤ garde canonique et inverse", () => {
  it("kraftstoff_mehrere_belege_an() suit la clé ; la migration porte la garde canonique T12", async () => {
    expect((await q("select public.kraftstoff_mehrere_belege_an() a"))[0].a).toBe(true);
    await readFrom(SCHALTER, "aus");
    expect((await q("select public.kraftstoff_mehrere_belege_an() a"))[0].a).toBe(false);
    await readFrom(SCHALTER, "an");
    const src = fs.readFileSync("supabase/migrations/20261201005000_kraftstoff_mehrere_belege.sql", "utf8");
    expect(src).toContain("coalesce((select value->>'kraftstoff:mehrere_belege_1201' from public.app_config where key='read_from'),'') = 'an'");
    expect((await q("select prosecdef d, proconfig c from pg_proc where proname in ('kraftstoff_mehrere_belege_an', 'kraftstoff_beleg_teile_pruefen') order by proname"))
      .map((r) => [r.d, r.c])).toEqual([[true, ['search_path=""']], [true, ['search_path=""']]]);
  });
  it("l'inverse refuse (55000) sous la clé ; sans elle, retire trigger, fonctions et chemins du masque", async () => {
    const inv = fs.readFileSync("supabase/rollback/20261201005000_kraftstoff_mehrere_belege_inverse.sql", "utf8");
    await expect(db.exec(inv)).rejects.toMatchObject({ code: "55000" });
    await db.exec("begin");
    try {
      await readFrom(SCHALTER, null);
      await db.exec(inv);
      const r = (await q(`select to_regprocedure('public.kraftstoff_beleg_teile_pruefen()') is null a, to_regprocedure('public.kraftstoff_mehrere_belege_an()') is null b,
        not exists (select 1 from pg_trigger where tgname = 'trg_13_fuelreq_beleg_teile') c,
        not (select spec #> '{einsatzleitung_ohne,0,pfade}' from public.app_state_eigen_spec where grundschluessel = 'state:fuelreq')::text like '%teile%' d`))[0];
      expect(r).toEqual({ a: true, b: true, c: true, d: true });
      expect((await q("select count(*)::int n from pg_trigger where tgname = 'probe_trg_13_fuelreq_beleg_teile'"))[0].n, "la sonde perd son jumeau").toBe(0);
    } finally { await db.exec("rollback"); }
    expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_13_fuelreq_beleg_teile'"))[0].n).toBe(1);
  });
});
