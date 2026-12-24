// ============================================================
//  M9 · 01.12.2026 — HOTFIX « kraftstoff-mehrere-belege » : banc PGlite de la garde serveur
//  (20261201005000 + 20261201005010, clé kraftstoff:mehrere_belege_1201). Monde des droits de PRODUCTION (_welt.js),
//  clés de prod : kraftstoff.beleg_geldfelder_fest = ein (W-04), kraftstoff:geld_einsatzleitung_maske = an,
//  kraftstoff:beleg_teilannahme_1128 = an, kv_spiegel.fuelreq = an. Données inventées.
//   ① AUS : un Teil NEUF → 55000 ; un Teil déjà posé reste décidable (Prüfung, Ablehnung) ; le reste passe.
//   ② AN, session Mitarbeiter (par SA part, app_state_eigen_schreiben) : il ajoute un Teil « eingereicht », belegBetrag
//      suit la Σ (comme un Nachreichen, W-04 / L-D3) ; il ne prüft pas, ne change ni ne retire un Teil, ni le statut (42501).
//   ③ AN, Kraftstoff-Manager : Prüfung, correction, refus d'un Teil (belegBetrag = Σ de ce qui compte) ; un montant qui
//      ne suit pas la Σ, un Beleg geprüft avec un Teil en attente, un Teil retiré sans trace → check_violation (23514) ;
//      ersetzen (ersetzteTeile) et Ablehnung du Beleg entier (ablehnungen[*].teile) passent.
//   ④ le miroir kraftstoff_kv_eintraege porte `teile` tel quel (aller-retour) ; l'Einsatzleitung n'en lit aucun montant.
//   ⑤ la garde canonique T12 ; les inverses refusent (55000) sous la clé ; 005010 rend le corps de 005000.
//   ⑥ COÛT (revue M3) : 5000 Belege sans Teile, surcoût du trigger < 50 ms, ≤ l'écriture nue, linéaire 500 → 5000 (rapport < 40) ;
//     les mêmes critères DOIVENT échouer sur 005000 (quadratique, rejoué ici).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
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
  belege: [{ id: "b-m", transaktionId: "tx-m", dateiId: "m-1", dateien: ["m-1"], dateienSha256: [], belegBetrag: 30, betragGesendet: 50, betragAusgezahlt: 50,
    status: "eingereicht", createdAt: T0, verbuchtDifferenz: -20, ocrBetrag: 29.5, ocrStatus: "vorschlag", ocrTickets: [{ datei: "m-1", betrag: 29.5 }], baustellen: [],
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

describe("① AUS — aucun Teil neuf (55000) ; un Teil déjà posé reste décidable ; le reste passe", () => {
  it("Kraftstoff-Manager et Mitarbeiter : un Teil de plus → 55000 ; une écriture sans Teile → passe", async () => {
    await readFrom(SCHALTER, null);
    try {
      await stand(W());
      expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 50, teile: [...b.teile, TEIL2] })))).fehler).toBe("55000");
      expect((await maSchreibt((S) => mitBeleg(S, (b) => ({ ...b, belegBetrag: 50, teile: [...b.teile, TEIL2], dateien: [...b.dateien, "m-2"] })))).fehler).toBe("55000");
      const S = (await lesen()).value;
      expect((await casAls("kraftstoff", { ...S, chats: [{ id: "c-1", transaktionId: "tx-m", von: "dispo", text: "Probe", createdAt: T0 }] })).ok).toBe(true);
      // un Beleg d'aujourd'hui (sans Teile) : le dépôt du Mitarbeiter comme avant
      await stand(FEHLT());
      expect((await maSchreibt((S2) => mitBeleg(S2, (b) => ({ ...b, dateiId: "m-1", dateien: ["m-1"], belegBetrag: 50, status: "eingereicht", verbuchtDifferenz: 0 })))).ok).toBe(true);
    } finally { await readFrom(SCHALTER, "an"); }
  });
  it("le Kraftstoff-Manager prüft puis refuse un Teil déjà posé, et clôt : le Beleg n'est jamais gelé", async () => {
    await readFrom(SCHALTER, null);
    try {
      await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"], belegBetrag: 50 }));
      const g1 = { ...TEIL1, status: "geprueft", betragGeprueft: 30, geprueftAm: T0, geprueftVon: "Probe KM" };
      const a2 = { ...TEIL2, status: "abgelehnt", ablehnung: { grund: "Unleserlich", kommentar: "Probe Probe Probe", am: T0, von: "Probe KM" } };
      expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 50, teile: [g1, TEIL2] })))).ok).toBe(true);
      expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 30, verbuchtDifferenz: -20, teile: [g1, a2] })))).ok).toBe(true);
      expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, status: "geprueft", geprueftAm: T0, geprueftVon: "Probe KM" })))).ok).toBe(true);
    } finally { await readFrom(SCHALTER, "an"); }
  });
});

describe("② AN — session Mitarbeiter : il ajoute, il ne décide pas", () => {
  it("1er dépôt (Beleg « fehlt ») avec teile[1], belegBetrag = sa saisie → passe ; un montant qui n'est pas la Σ → 23514", async () => {
    await stand(FEHLT());
    const neu = (betrag) => (S) => mitBeleg(S, (b) => ({ ...b, dateiId: "m-1", dateien: ["m-1"], belegBetrag: betrag, status: "eingereicht", verbuchtDifferenz: 0, teile: [TEIL1] }));
    expect((await maSchreibt(neu(45))).fehler).toBe("23514");
    expect((await maSchreibt(neu(30))).ok).toBe(true);
    expect((await lesen()).value.belege[0].teile).toEqual([TEIL1]);
  });
  it("un 2e Teil « eingereicht », belegBetrag = Σ et la Gutschrift d'un Nachreichen → passe ; sans suivre la Σ → 23514", async () => {
    await stand(W({ belegBetrag: 30, verbuchtDifferenz: -20 }));
    expect((await maSchreibt((S) => mitBeleg(S, (b) => ({ ...b, dateien: [...b.dateien, "m-2"], teile: [...b.teile, TEIL2] })))).fehler).toBe("23514");
    expect((await maSchreibt((S) => ({ ...mitBeleg(S, (b) => ({ ...b, belegBetrag: 50, verbuchtDifferenz: 0, dateien: [...b.dateien, "m-2"], teile: [...b.teile, TEIL2] })),
      bewegungen: [...S.bewegungen, { id: "bw-n", maId: MAID, betrag: 20, grund: "korrektur", refId: "b-m", notiz: "Beleg nachgereicht: 50,00 €", createdAt: T0 }] }))).ok).toBe(true);
    expect((await lesen()).value.belege[0].teile.map((t) => t.id)).toEqual(["t-1", "t-2"]);
  });
  it("Teil neuf déjà geprüft, Teil d'avant changé ou retiré, statut touché → refusé, rien n'est écrit", async () => {
    await stand(W({ belegBetrag: 30 }));
    const vor = JSON.stringify((await lesen()).value);
    for (const f of [
      (b) => ({ ...b, belegBetrag: 50, teile: [...b.teile, { ...TEIL2, status: "geprueft", betragGeprueft: 20 }] }),
      (b) => ({ ...b, belegBetrag: 50, teile: [...b.teile, { ...TEIL2, geprueftAm: T0 }] }),
      (b) => ({ ...b, belegBetrag: 300, teile: [{ ...TEIL1, betrag: 300 }] }),
      (b) => ({ ...b, status: "geprueft" }),
    ]) expect((await maSchreibt((S) => mitBeleg(S, f))).fehler).toBe("42501");
    expect((await maSchreibt((S) => mitBeleg(S, (b) => ({ ...b, belegBetrag: 20, teile: [TEIL2], ersetzteTeile: [TEIL1] })))).fehler).toBe("42501");
    expect(JSON.stringify((await lesen()).value)).toBe(vor);
  });
});

describe("③ AN — Kraftstoff-Manager : Prüfung, correction, refus d'un Teil ; l'invariant belegBetrag = Σ de ce qui compte", () => {
  const g1 = { ...TEIL1, status: "geprueft", betragGeprueft: 28, geprueftAm: T0, geprueftVon: "Probe KM" };
  for (const wer of ["kraftstoff", "chefin", "master"]) {
    it(`${wer} : Teil geprüft à 28 → belegBetrag 28 passe ; puis corrigé (abgelehnt, belegBetrag 0) passe`, async () => {
      await stand(W({ belegBetrag: 30, verbuchtDifferenz: -20 }));
      const S = mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 28, verbuchtDifferenz: -22, teile: [g1] }));
      expect((await casAls(wer, { ...S, bewegungen: [{ id: "bw-1", maId: MAID, betrag: -2, grund: "korrektur", refId: "b-m", notiz: "Teilbeleg geprüft", createdAt: T0 }] })).ok).toBe(true);
      const a1 = { ...TEIL1, status: "abgelehnt", betragGeprueft: null, ablehnung: { grund: "Unleserlich", kommentar: "Probe Probe Probe", am: T0, von: "Probe KM" },
        entscheidungen: [{ status: "geprueft", betragGeprueft: 28 }] };
      expect((await casAls(wer, mitBeleg((await lesen()).value, (b) => ({ ...b, belegBetrag: 0, verbuchtDifferenz: -50, teile: [a1] })))).ok).toBe(true);
    });
  }
  it("belegBetrag qui ne suit pas la Σ, Beleg geprüft avec un Teil en attente, Teil retiré sans trace → 23514", async () => {
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"], belegBetrag: 50 }));
    const S = (await lesen()).value;
    const geprueft1 = { ...TEIL1, status: "geprueft", betragGeprueft: 30, geprueftAm: T0, geprueftVon: "Probe KM" };
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 30, teile: [geprueft1, TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 50, status: "geprueft", teile: [geprueft1, TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 20, teile: [TEIL2] })))).fehler).toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => { const r = { ...b }; delete r.teile; return r; }))).fehler, "clé AN : tous les Teile effacés sans trace (plus aucun \"teile\" dans l'état)").toBe("23514");
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, belegBetrag: 50, teile: [geprueft1, TEIL2] })))).ok).toBe(true);
  });
  it("ersetzen (Teile d'avant dans ersetzteTeile, une pièce neuve) et Ablehnung du Beleg entier (ablehnungen[*].teile) passent", async () => {
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"], belegBetrag: 50 }));
    const neu = { ...TEIL1, id: "t-n", dateien: ["m-9"], betrag: 50, clientRequestId: null };
    expect((await casAls("kraftstoff", mitBeleg((await lesen()).value, (b) => ({ ...b, dateien: ["m-9"], dateiId: "m-9", teile: [neu], ersetzteTeile: [TEIL1, TEIL2] })))).ok).toBe(true);
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"], belegBetrag: 50, verbuchtDifferenz: 0 }));
    await readFrom("kraftstoff:beleg_ablehnen", "an");
    const ergebnis = await versuch("kraftstoff", async () => {
      const prot = (await q("select public.kraftstoff_beleg_ablehnen_protokollieren('b-m', 'unleserlich', 'Probe Probe Probe') r"))[0].r;
      const vor = await lesen();
      const zu = mitBeleg(vor.value, (b) => {
        const e = { protokollId: prot.id, grund: "unleserlich", kommentar: "Probe Probe Probe", am: prot.am || T0, von: "Probe KM", rolle: prot.rolle || null,
          eingereichtAm: b.createdAt, dateiId: b.dateiId, dateien: b.dateien, dateienSha256: [], belegBetrag: 50, ocrBetrag: b.ocrBetrag, ocrTickets: b.ocrTickets,
          baustellen: [], trajektReal: "", kmStand: null, tankstelle: "", verbuchtDifferenz: 0, kontoKorrektur: 0, teile: b.teile };
        const r = { ...b, dateiId: null, dateien: [], dateienSha256: [], belegBetrag: null, ocrBetrag: null, ocrStatus: null, ocrTickets: [], ocrNichtGelesen: [], status: "fehlt",
          verbuchtDifferenz: 0, clientRequestId: null, doppelFreigabeId: null, baustellen: [], trajektReal: "", kmStand: null, tankstelle: "", ablehnungen: [e] };
        delete r.teile; return r;
      });
      zu.anfragen = zu.anfragen.map((x) => ({ ...x, status: "angenommen" }));
      const n = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(zu), vor.version + 1, vor.version]);
      return n.length === 1;
    });
    expect(ergebnis).toEqual({ ok: true });
    const nach = (await lesen()).value.belege[0];
    expect(nach.teile).toBeUndefined();
    expect(nach.ablehnungen[0].teile.map((t) => t.id)).toEqual(["t-1", "t-2"]);
  });
  it("une Teilannahme qui fixerait le Beleg geprüft avec un Teil en attente est refusée par la garde", async () => {
    await stand(W({ teile: [TEIL1, TEIL2], dateien: ["m-1", "m-2"], belegBetrag: 50 }));
    const S = (await lesen()).value;
    expect((await casAls("kraftstoff", mitBeleg(S, (b) => ({ ...b, status: "geprueft", belegBetrag: 30, dateien: ["m-1"], verbuchtDifferenz: -20 })))).fehler).toBe("23514");
  });
  it("la clôture (Prüfung existante, Σ geprüft) passe", async () => {
    const c1 = { ...TEIL1, status: "geprueft", betragGeprueft: 30, geprueftAm: T0, geprueftVon: "Probe KM" };
    const c2 = { ...TEIL2, status: "geprueft", betragGeprueft: 15, geprueftAm: T0, geprueftVon: "Probe KM" };
    await stand(W({ teile: [c1, c2], dateien: ["m-1", "m-2"], belegBetrag: 45, verbuchtDifferenz: -5 }));
    const S = (await lesen()).value;
    const zu = { ...mitBeleg(S, (b) => ({ ...b, status: "geprueft", geprueftAm: T0, geprueftVon: "Probe KM" })),
      anfragen: S.anfragen.map((a) => ({ ...a, status: "abgeschlossen" })) };
    expect((await casAls("kraftstoff", zu)).ok).toBe(true);
  });
});

describe("④ miroir et masque", () => {
  it("kraftstoff_kv_eintraege porte `teile` tel quel (aller-retour jsonb)", async () => {
    await stand(W());
    const S0 = (await lesen()).value;   // le miroir suit l'écriture réelle (sous les gardes) : le 2e Teil posé par le manager
    expect((await casAls("kraftstoff", mitBeleg(S0, (b) => ({ ...b, belegBetrag: 50, dateien: ["m-1", "m-2"], teile: [TEIL1, TEIL2] })))).ok).toBe(true);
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
  it("l'inverse de 005010 refuse (55000) sous la clé ; sans elle, rend le corps de 005000 (et rien d'autre)", async () => {
    const inv = fs.readFileSync("supabase/rollback/20261201005010_kraftstoff_mehrere_belege_schnell_inverse.sql", "utf8");
    await expect(db.exec(inv)).rejects.toMatchObject({ code: "55000" });
    const corps = async () => (await q("select prosrc from pg_proc where proname = 'kraftstoff_beleg_teile_pruefen'"))[0].prosrc;
    expect(await corps()).toContain("strpos(new.value, '\"teile\"')");
    await db.exec("begin");
    try {
      await readFrom(SCHALTER, null);
      await db.exec(inv);
      const c = await corps();
      expect(c).not.toContain("strpos");
      const alt = fs.readFileSync("supabase/migrations/20261201005000_kraftstoff_mehrere_belege.sql", "utf8");
      expect(alt).toContain(c.trim().slice(0, 400));
      expect((await q("select count(*)::int n from pg_trigger where tgname = 'trg_13_fuelreq_beleg_teile'"))[0].n).toBe(1);
    } finally { await db.exec("rollback"); }
    expect(await corps()).toContain("strpos");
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

// ⑥ LE COÛT (revue M3). Une écriture réelle de state:fuelreq coûte ~600 ms dans ce monde (toutes les autres gardes) et
// son bruit (±20 ms) noie la mesure : on isole LE trigger. Table de banc (key, value TEXT, comme app_state) avec le même
// BEFORE UPDATE ... execute function public.kraftstoff_beleg_teile_pruefen(), et sa jumelle SANS trigger (= la base).
// state:fuelreq porte le même état dans app_state (005000 l'y relisait). Minimum de N mises à jour, chaque fois un état
// neuf (un chat de plus). 005000 rejoué dans une transaction (inverse de 005010) pour la preuve rouge.
describe("⑥ coût du trigger trg_13_fuelreq_beleg_teile", () => {
  const gross = (n, mitTeile = 0) => {
    const S = W();
    S.anfragen = []; S.transaktionen = []; S.belege = [];
    for (let i = 0; i < n; i++) {
      S.anfragen.push({ id: "an-" + i, maId: MAID, status: "beleg_erhalten", betragFreigegeben: 50, createdAt: T0 });
      S.transaktionen.push({ id: "tx-" + i, anfrageId: "an-" + i, maId: MAID, betrag: 50, createdAt: T0 });
      const b = { id: "b-" + i, transaktionId: "tx-" + i, dateiId: "d-" + i, dateien: ["d-" + i], dateienSha256: [], belegBetrag: 50, betragGesendet: 50, betragAusgezahlt: 50,
        status: "eingereicht", createdAt: T0, verbuchtDifferenz: 0, ocrBetrag: null, ocrStatus: null, ocrTickets: [], baustellen: [] };
      if (i < mitTeile) Object.assign(b, { teile: [{ ...TEIL1, id: "t1-" + i, betrag: 30 }, { ...TEIL2, id: "t2-" + i, betrag: 20 }] });
      S.belege.push(b);
    }
    return S;
  };
  const texte = (S, runden) => Array.from({ length: runden }, (_, r) => JSON.stringify({ ...S, chats: [{ id: "c-" + r, transaktionId: "tx-0", von: "dispo", text: "Probe " + r, createdAt: T0 }] }));
  async function bank() {
    await db.exec(`create table if not exists public.kmb_bank_mit (key text primary key, value text);
      create table if not exists public.kmb_bank_ohne (key text primary key, value text);
      drop trigger if exists kmb_bank_trg on public.kmb_bank_mit;
      create trigger kmb_bank_trg before update on public.kmb_bank_mit for each row execute function public.kraftstoff_beleg_teile_pruefen();`);
  }
  const messen = async (tabelle, S, runden = 25) => {
    const t0 = JSON.stringify(S);
    await q(`insert into public.${tabelle} (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [FK, t0]);
    const zeiten = [];
    for (const w of texte(S, runden)) {
      const t = performance.now();
      await q(`update public.${tabelle} set value = $2 where key = $1`, [FK, w]);
      zeiten.push(performance.now() - t);
    }
    return Math.min(...zeiten);
  };
  // `rundenMit` (24.12.2026, Z5) : 25 pour la version en service. L'ancienne (005000, retirée) coûte ≈ 8 s par écriture à 5000 Belege : 56 écritures
  // faisaient ≈ 10 min et le banc était coupé sans résultat. Deux mesures suffisent là : le minimum de deux est au moins celui de 25, et le seuil est à 50 ms.
  const vergleich = async (S, rundenMit = 25) => {
    await stand(S);
    await bank();
    await messen("kmb_bank_ohne", S, 3); if (rundenMit >= 25) await messen("kmb_bank_mit", S, 3);   // échauffement
    const ohne = await messen("kmb_bank_ohne", S);
    const mit = await messen("kmb_bank_mit", S, rundenMit);
    return { ohne: Math.round(ohne * 10) / 10, mit: Math.round(mit * 10) / 10, mehr: Math.round((mit - ohne) * 10) / 10 };
  };
  // Les seuils (M3, 01.12, robustes sous charge) : jugés sur un JEU de mesures du même passage, par une seule fonction,
  // appliquée à 005010 (doit passer) ET à 005000 rejoué (doit échouer) — la preuve rouge reste dans le banc.
  //  · absolu large : surcoût < 50 ms à 5000 Belege (005000 : bien au-delà) ;
  //  · relatif : surcoût ≤ le coût de l'écriture nue du même état (même passage, même charge) ;
  //  · linéaire : surcoût(5000) / max(surcoût(500), 1 ms) < 40 (linéaire ≈ 10, quadratique ≈ 100).
  const urteil = ({ k5, k05 }) => {
    const f = [];
    if (!(k5.mehr < 50)) f.push("absolu : " + k5.mehr + " ms ≥ 50");
    if (!(k5.mehr <= k5.ohne)) f.push("relatif : " + k5.mehr + " ms > écriture nue " + k5.ohne + " ms");
    const v = Math.round((k5.mehr / Math.max(k05.mehr, 1)) * 10) / 10;
    if (!(v < 40)) f.push("linéaire : rapport 5000/500 = " + v + " ≥ 40");
    return f;
  };
  it("5000 Belege sans Teile : surcoût borné, relatif à l'écriture nue, linéaire (clé AN et AUS) ; 005000 : rouge sur les mêmes critères", async () => {
    const S5 = gross(5000), S05 = gross(500);
    const an = { k5: await vergleich(S5), k05: await vergleich(S05) };
    await readFrom(SCHALTER, null);
    let aus;
    try { aus = { k5: await vergleich(S5), k05: await vergleich(S05) }; } finally { await readFrom(SCHALTER, "an"); }
    let alt;
    await db.exec("begin");
    try {
      await readFrom(SCHALTER, null);
      await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261201005010_kraftstoff_mehrere_belege_schnell_inverse.sql", "utf8")));
      alt = { k5: await vergleich(S5, 2), k05: await vergleich(S05) };
    } finally { await db.exec("rollback"); }
    const zeile1 = ["[perf] sans Teile (ms, minimum de 25 ; k5 = 5000, k05 = 500) — AN", JSON.stringify(an), "AUS", JSON.stringify(aus), "005000", JSON.stringify(alt)].join(" ");
    console.log(zeile1); if (process.env.MEHRERE_BELEGE_MESSUNG) fs.appendFileSync(process.env.MEHRERE_BELEGE_MESSUNG, zeile1 + "\n");
    expect(urteil(aus), "clé AUS (l'état livré) : OLD jamais lu").toEqual([]);
    expect(urteil(an), "clé AN sans aucun Teil : deux strpos (NEW, OLD)").toEqual([]);
    // mesuré au 01.12 : 005010 surcoût 3–5 ms (écriture nue 31–35 ms, rapport ≈ 6) ; 005000 ≈ 7800 ms, rapport ≈ 106
    expect(urteil(alt), "005000 (la boucle imbriquée) échoue sur CHACUN des trois critères").toHaveLength(3);
    expect(alt.k5.mehr, "005000 : au-delà de 50 ms").toBeGreaterThan(50);
  }, 900_000);
  it("5000 Belege dont 500 à 2 Teile : surcoût linéaire, mesuré (005000 en regard)", async () => {
    const S = gross(5000, 500);
    const r = await vergleich(S);
    let alt;
    await db.exec("begin");
    try {
      await readFrom(SCHALTER, null);
      await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261201005010_kraftstoff_mehrere_belege_schnell_inverse.sql", "utf8")));
      await readFrom(SCHALTER, "an");
      alt = await vergleich(S, 2);
    } finally { await db.exec("rollback"); }
    const zeile2 = ["[perf] 5000 dont 500 à Teile (ms, minimum de 25) — 005010", JSON.stringify(r), "005000", JSON.stringify(alt)].join(" ");
    console.log(zeile2); if (process.env.MEHRERE_BELEGE_MESSUNG) fs.appendFileSync(process.env.MEHRERE_BELEGE_MESSUNG, zeile2 + "\n");
    expect(r.mehr).toBeLessThan(alt.mehr);
    expect(r.mehr).toBeLessThan(500);
  }, 900_000);   // M9 (02.12) : 005000 rejoué ≈ 9 s par écriture ; sous charge (3 workers, Berlin) 600 s ne suffisaient plus — aucun seuil touché
});
