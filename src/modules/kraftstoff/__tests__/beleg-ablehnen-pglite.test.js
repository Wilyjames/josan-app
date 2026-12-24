// ============================================================
//  M3 · 28.11.2026 — Banc PGlite de 20261128180000_kraftstoff_beleg_ablehnen.sql (« Beleg ablehnen »).
//  Monde des droits de PRODUCTION (src/__tests__/m2-s-droits/_welt.js : toutes les migrations,
//  role_permissions de production). Clé read_from["kraftstoff:beleg_ablehnen"] = "an" ; AUS = aujourd'hui.
//  L'écriture du refus dans state:fuelreq est celle du client (belegAblehnen.js `ablehnungAnwenden`) ;
//  le Mitarbeiter lit et écrit par SA part (app_state_eigen_lesen / _schreiben). Données fictives.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { migrationsListe } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { fehlendeEintraege } from "../../../lib/schrumpfRefus.js";
import { ablehnungAnwenden, ablehnungErbe } from "../belegAblehnen.js";

const MIG = "20261128180000_kraftstoff_beleg_ablehnen.sql";
const SCHALTER = "kraftstoff:beleg_ablehnen";
const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;      // « anna-a »
const KOMM = "Betrag auf dem Foto nicht lesbar";
const T0 = "2026-11-21T09:00:00.000Z";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const versuch = async (wer, fn) => { try { return { ok: await als(db, wer, fn) }; } catch (e) { return { fehler: e.code, text: e.message }; } };

async function schalter(wert) {
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await q("update public.app_config set value = value - $1 where key = 'read_from'", [SCHALTER]);
  else await q("update public.app_config set value = value || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [SCHALTER, wert]);
}
const W = () => ({
  anfragen: [
    { id: "an-a", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" },
    { id: "an-g", maId: MAID, name: "Probe A", status: "abgeschlossen", betragFreigegeben: 20, createdAt: "2026-11-10T07:00:00.000Z" },
    { id: "an-b", maId: "bernd-b", name: "Probe B", status: "beleg_erhalten", betragFreigegeben: 30, createdAt: "2026-11-20T07:00:00.000Z" },
  ],
  transaktionen: [
    { id: "tx-a", anfrageId: "an-a", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z" },
    { id: "tx-g", anfrageId: "an-g", maId: MAID, betrag: 20, gesendetAm: "2026-11-10T08:00:00.000Z" },
    { id: "tx-b", anfrageId: "an-b", maId: "bernd-b", betrag: 30, gesendetAm: "2026-11-20T08:00:00.000Z" },
  ],
  belege: [
    { id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1"], dateienSha256: [], belegBetrag: 30, betragGesendet: 40, betragAusgezahlt: 40,
      status: "eingereicht", createdAt: T0, verbuchtDifferenz: -10, erinnerungsStufe: 1, ocrTickets: [], baustellen: [] },
    { id: "b-g", transaktionId: "tx-g", dateiId: "d-g", dateien: ["d-g"], belegBetrag: 20, betragGesendet: 20, betragAusgezahlt: 20,
      status: "geprueft", createdAt: "2026-11-11T09:00:00.000Z", geprueftAm: "2026-11-12T09:00:00.000Z", verbuchtDifferenz: 0 },
    { id: "b-b", transaktionId: "tx-b", dateiId: "d-b", dateien: ["d-b"], belegBetrag: 30, betragGesendet: 30, betragAusgezahlt: 30,
      status: "eingereicht", createdAt: T0, verbuchtDifferenz: 0 },
  ],
  bewegungen: [{ id: "bw-1", maId: MAID, betrag: -10, grund: "tankbeleg_differenz", refId: "b-a", createdAt: T0 }],
  konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});
async function stand(w) {
  await db.exec("set session_replication_role = replica");
  try { await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]); }
  finally { await db.exec("set session_replication_role = origin"); }
}
const lesen = async () => { const r = (await q("select value, version from public.app_state where key = $1", [FK]))[0]; return { value: JSON.parse(r.value), version: Number(r.version) }; };
const rpc = (wer, belegId = "b-a", grund = "unleserlich", kommentar = KOMM) => versuch(wer, async () =>
  (await q("select public.kraftstoff_beleg_ablehnen_protokollieren($1, $2, $3) as r", [belegId, grund, kommentar]))[0].r);
/** L'écriture du client (src/supabase.js set) : CAS sur la version lue ; une perte d'entrées s'annonce. */
const cas = (wer, wert) => versuch(wer, async () => {
  const vor = await lesen();
  const weg = fehlendeEintraege(FK, vor.value, wert);
  if (weg.length) {
    const r = (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [FK, JSON.stringify(wert), vor.version, weg]))[0].r;
    if (!r || !r.ok) { const e = new Error("0 Zeilen"); e.code = "0ROWS"; throw e; }
    return 1;
  }
  const r = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(wert), vor.version + 1, vor.version]);
  if (!r.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
  return r.length;
});
/** Le chemin du Mitarbeiter : SA part, lue et écrite par les portes eigen. */
const eigenLesen = (wer) => als(db, wer, async () => { const r = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r; return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null; });
const eigenAendern = (wer, fn) => versuch(wer, async () => {
  const vor = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r;
  const alt = JSON.parse(vor.value); const wert = fn(structuredClone(alt));
  const weg = fehlendeEintraege(FK, alt, wert);
  if (weg.length) {
    const r = (await q("select public.app_state_setzen_mit_entfernen($1, $2, $3, $4) r", [FK, JSON.stringify(wert), Number(vor.version), weg]))[0].r;
    if (!r || !r.ok) { const e = new Error("0 Zeilen"); e.code = "0ROWS"; throw e; }
  } else await q("select public.app_state_eigen_schreiben($1, $2, $3)", [FK, JSON.stringify(wert), Number(vor.version)]);
  return true;
});
const protokoll = () => q("select akteur::text, akteur_rolle, mitarbeiter_id, transaktion_id, beleg_id, beleg_eingereicht_am, grund, kommentar, datei_ids, beleg_betrag, verbucht_differenz, id::text from public.kraftstoff_beleg_ablehnung order by am, id");
/** Le refus complet du client : porte serveur puis écriture KV (même fonction pure que l'app). */
async function ablehnen(wer = "kraftstoff", belegId = "b-a", grund = "unleserlich") {
  const p = await rpc(wer, belegId, grund);
  if (p.fehler) return p;
  const r = ablehnungAnwenden((await lesen()).value, { belegId, grund, kommentar: KOMM, prot: p.ok, bearbeiter: "KM", jetzt: "2026-11-28T10:00:00.000Z", bewegungId: "bw-abl-" + p.ok.id.slice(0, 8) });
  const w = await cas(wer, r.S);
  return { prot: p.ok, schreiben: w };
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  for (const id of ["d-1", "d-g", "d-b", "d-neu"]) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing",
    ["file:" + id, JSON.stringify({ name: id + ".pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQ=" })]);
  await db.exec("set session_replication_role = origin");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("la migration est dans la chaîne", () => {
  it("jouée par migrationsListe(), après le dépôt stellvertretend dont elle appelle les fonctions pures", () => {
    expect(migrationsListe()).toContain(MIG);
    expect(migrationsListe().indexOf(MIG)).toBeGreaterThan(migrationsListe().indexOf("20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql"));
  });
});

describe("AUS (défaut) — l'app d'aujourd'hui", () => {
  it("la porte refuse 55000 (même au Kraftstoff-Manager), aucune ligne", async () => {
    await schalter(null); await stand(W());
    expect((await rpc("kraftstoff")).fehler).toBe("55000");
    await schalter("aus");
    expect((await rpc("master")).fehler).toBe("55000");
    expect(await protokoll()).toHaveLength(0);
  });
  it("la garde est inerte : une entrée `ablehnungen` sans protocole passe (comme tout champ inconnu aujourd'hui)", async () => {
    await schalter(null); await stand(W());
    const w = W(); w.belege[0] = { ...w.belege[0], status: "fehlt", ablehnungen: [{ protokollId: "00000000-0000-4000-8000-000000000000", grund: "unleserlich" }] };
    expect((await cas("kraftstoff", w)).ok).toBe(1);
  });
});

describe("AN — qui peut refuser", () => {
  it("refusé (42501) : Mitarbeiter, Lohnbuchhaltung, Fuhrpark, Verwaltung, Einsatzleitung, Teamleitung", async () => {
    await schalter("an"); await stand(W());
    for (const wer of ["ma", "ma2", "lohn", "fuhrpark", "verwaltung", "einsatzleiter", "teamleiter"]) expect([wer, (await rpc(wer)).fehler]).toEqual([wer, "42501"]);
    expect((await rpc("anon")).fehler).toBe("42501");
    expect(await protokoll()).toHaveLength(0);
  });
  it("jamais sur SA propre transaction (42501)", async () => {
    await schalter("an"); await stand(W());
    await q("update public.profiles set mitarbeiter_id = $2 where id = $1", [KONTEN.kraftstoff.sub, MAID]);
    try { expect((await rpc("kraftstoff")).fehler).toBe("42501"); }
    finally { await q("update public.profiles set mitarbeiter_id = null where id = $1", [KONTEN.kraftstoff.sub]); }
  });
  it("motif hors liste : 22023 ; Beleg inconnu : P0002 ; Beleg geprüft : 22023", async () => {
    await schalter("an"); await stand(W());
    expect((await rpc("kraftstoff", "b-a", "zu teuer")).fehler).toBe("22023");
    expect((await rpc("kraftstoff", "b-x")).fehler).toBe("P0002");
    const g = await rpc("kraftstoff", "b-g");
    expect(g.fehler).toBe("22023"); expect(g.text).toMatch(/geprueft/);
    expect(await protokoll()).toHaveLength(0);
  });
});

describe("AN — le refus par le Kraftstoff-Manager", () => {
  let pid;
  it("protocole écrit (auteur, MA, transaction, Beleg, dépôt, motif, commentaire, pièces, montant, dette), état « fehlt » accepté", async () => {
    await schalter("an"); await stand(W());
    const r = await ablehnen();
    expect(r.fehler).toBeUndefined();
    expect(r.schreiben).toEqual({ ok: 1 });
    pid = r.prot.id;
    expect(r.prot).toMatchObject({ mitarbeiterId: MAID, rolle: "kraftstoff", grund: "unleserlich", schon: false });
    const p = await protokoll();
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ akteur: KONTEN.kraftstoff.sub, akteur_rolle: "kraftstoff", mitarbeiter_id: MAID, transaktion_id: "tx-a", beleg_id: "b-a",
      beleg_eingereicht_am: T0, grund: "unleserlich", kommentar: KOMM, datei_ids: ["d-1"] });
    expect(Number(p[0].beleg_betrag)).toBe(30); expect(Number(p[0].verbucht_differenz)).toBe(-10);
  });
  it("la transaction redevient « Beleg fehlt » : Beleg gardé (même id), pièces dans la trace, dette reprise, Anfrage « angenommen »", async () => {
    const w = (await lesen()).value;
    const b = w.belege.find((x) => x.id === "b-a");
    expect(b).toMatchObject({ status: "fehlt", dateien: [], belegBetrag: null, verbuchtDifferenz: 0, transaktionId: "tx-a" });
    expect(b.ablehnungen).toHaveLength(1);
    expect(b.ablehnungen[0]).toMatchObject({ protokollId: pid, dateien: ["d-1"], belegBetrag: 30, kommentar: KOMM });
    expect(w.anfragen.find((x) => x.id === "an-a").status).toBe("angenommen");
    const summe = w.bewegungen.filter((x) => x.maId === MAID).reduce((s, x) => s + x.betrag, 0);
    expect(summe, "aucune dette laissée par le Beleg refusé").toBe(0);
    expect(w.belege).toHaveLength(3);
  });
  it("déjà abgelehnt : la porte refuse (22023, statut « fehlt ») ; le Beleg d'un autre reste refusable", async () => {
    const r = await rpc("kraftstoff");
    expect(r.fehler).toBe("22023"); expect(r.text).toMatch(/Status fehlt/);
  });
  it("la trace ne se modifie pas : UPDATE, DELETE, TRUNCATE refusés à tous (propriétaire compris), le client n'a aucun droit d'écriture", async () => {
    expect((await versuch("kraftstoff", () => q("update public.kraftstoff_beleg_ablehnung set grund = 'doppelt'"))).fehler).toBe("42501");
    expect((await versuch("master", () => q("delete from public.kraftstoff_beleg_ablehnung"))).fehler).toBe("42501");
    expect((await versuch("kraftstoff", () => q("insert into public.kraftstoff_beleg_ablehnung (akteur, mitarbeiter_id, transaktion_id, beleg_id, grund, kommentar) values ($1, 'x', 'x', 'x', 'doppelt', 'zehn Zeichen!')", [KONTEN.kraftstoff.sub]))).fehler).toBe("42501");
    await expect(q("update public.kraftstoff_beleg_ablehnung set grund = 'doppelt'")).rejects.toMatchObject({ code: "42501" });
    await expect(q("delete from public.kraftstoff_beleg_ablehnung")).rejects.toMatchObject({ code: "42501" });
    await expect(q("truncate public.kraftstoff_beleg_ablehnung")).rejects.toMatchObject({ code: "42501" });
    expect(await protokoll()).toHaveLength(1);
  });
  it("lecture (RLS) : le Kraftstoff-Manager et la direction ; le Mitarbeiter SES lignes ; un autre Mitarbeiter rien", async () => {
    const n = async (wer) => (await als(db, wer, () => q("select id from public.kraftstoff_beleg_ablehnung"))).length;
    expect([await n("kraftstoff"), await n("chefin"), await n("ma"), await n("ma2"), await n("lohn")]).toEqual([1, 1, 1, 0, 0]);
  });
  it("la garde de state:fuelreq : l'entrée ne s'efface ni ne change, le Beleg ne disparaît pas (23514)", async () => {
    const w = (await lesen()).value;
    const ohne = structuredClone(w); ohne.belege = ohne.belege.map((b) => (b.id === "b-a" ? { ...b, ablehnungen: [] } : b));
    expect((await cas("kraftstoff", ohne)).fehler).toBe("23514");
    const anders = structuredClone(w); anders.belege = anders.belege.map((b) => (b.id === "b-a" ? { ...b, ablehnungen: [{ ...b.ablehnungen[0], grund: "doppelt" }] } : b));
    expect((await cas("kraftstoff", anders)).fehler).toBe("23514");
    const weg = structuredClone(w); weg.belege = weg.belege.filter((b) => b.id !== "b-a");
    expect((await cas("master", weg)).fehler).toBe("23514");
  });
  it("une Ablehnung SANS ligne de protocole (ou d'un autre Beleg) est refusée (23514)", async () => {
    const w = (await lesen()).value;
    const falsch = structuredClone(w);
    falsch.belege = falsch.belege.map((b) => (b.id === "b-b" ? { ...b, status: "fehlt", dateien: [], ablehnungen: [{ protokollId: pid, grund: "unleserlich" }] } : b));
    expect((await cas("kraftstoff", falsch)).fehler).toBe("23514");
    const erfunden = structuredClone(w);
    erfunden.belege = erfunden.belege.map((b) => (b.id === "b-b" ? { ...b, status: "fehlt", ablehnungen: [{ protokollId: "00000000-0000-4000-8000-0000000000ff", grund: "doppelt" }] } : b));
    expect((await cas("kraftstoff", erfunden)).fehler).toBe("23514");
  });
  it("la pièce du Beleg refusé ne se réécrit ni ne s'efface (23514)", async () => {
    await expect(q("update public.app_state set value = $2 where key = $1", ["file:d-1", JSON.stringify({ name: "x.pdf", data: "data:application/pdf;base64,AA==" })])).rejects.toMatchObject({ code: "23514" });
    await expect(q("delete from public.app_state where key = 'file:d-1'")).rejects.toMatchObject({ code: "23514" });
  });
  it("le Mitarbeiter voit le refus sur SA part (motif, commentaire)", async () => {
    const v = await eigenLesen("ma");
    const b = v.value.belege.find((x) => x.id === "b-a");
    expect(b.status).toBe("fehlt");
    expect(b.ablehnungen[0]).toMatchObject({ grund: "unleserlich", kommentar: KOMM });
  });
  it("nouveau dépôt possible : le Mitarbeiter (SA part) dépose un nouveau Beleg, SON montant ; la trace reste", async () => {
    const r = await eigenAendern("ma", (s) => {
      const alt = s.belege.find((b) => b.id === "b-a");
      const neu = { id: "b-a", transaktionId: "tx-a", dateiId: "d-neu", dateien: ["d-neu"], belegBetrag: 35, betragGesendet: 40, betragAusgezahlt: 40,
        ocrBetrag: null, ocrStatus: null, ocrTickets: [], ocrNichtGelesen: [], status: "eingereicht", createdAt: "2026-11-28T11:00:00.000Z", dateienSha256: [],
        clientRequestId: null, doppelFreigabeId: null, verbuchtDifferenz: -5, baustellen: [], trajektReal: "", kmStand: null, tankstelle: "", ...ablehnungErbe(alt) };
      return { ...s, belege: [...s.belege.filter((b) => b.transaktionId !== "tx-a"), neu],
        anfragen: s.anfragen.map((a) => (a.id === "an-a" ? { ...a, status: "beleg_erhalten" } : a)),
        bewegungen: [...s.bewegungen, { id: "bw-neu", maId: MAID, betrag: -5, grund: "tankbeleg_differenz", refId: "b-a", notiz: null, createdAt: "2026-11-28T11:00:00.000Z" }] };
    });
    expect(r).toEqual({ ok: true });
    const b = (await lesen()).value.belege.find((x) => x.id === "b-a");
    expect(b).toMatchObject({ status: "eingereicht", belegBetrag: 35, dateien: ["d-neu"] });
    expect(b.ablehnungen).toHaveLength(1);
    expect(b.ablehnungen[0].belegBetrag).toBe(30);
  });
  it("…mais le Mitarbeiter ne retire pas la trace en déposant (23514)", async () => {
    const r = await eigenAendern("ma", (s) => ({ ...s, belege: s.belege.map((b) => (b.id === "b-a" ? { ...b, ablehnungen: [] } : b)) }));
    expect(r.ok).toBeUndefined();
    expect(r.fehler).toBe("23514");
  });
  it("le nouveau dépôt se refuse à son tour (une ligne par dépôt)", async () => {
    const r = await ablehnen("master", "b-a", "Sonstiges");
    expect(r.fehler).toBeUndefined();
    expect(r.schreiben).toEqual({ ok: 1 });
    const b = (await lesen()).value.belege.find((x) => x.id === "b-a");
    expect(b.ablehnungen.map((x) => x.grund)).toEqual(["unleserlich", "Sonstiges"]);
    expect((await protokoll()).map((x) => x.beleg_eingereicht_am)).toEqual([T0, "2026-11-28T11:00:00.000Z"]);
  });
});

describe("AN — l'Einsatzleitung n'est pas admise (pourquoi : SA part masque les montants)", () => {
  it("la porte refuse 42501 ; mesuré : dans sa part, les bewegungen du Mitarbeiter n'ont pas de montant — sa contre-écriture partirait vide", async () => {
    await schalter("an"); await stand(W());
    expect((await rpc("einsatzleiter")).fehler).toBe("42501");
    const sicht = (await eigenLesen("einsatzleiter")).value;
    expect(sicht.bewegungen.find((x) => x.id === "bw-1").betrag).toBeUndefined();
  });
});

describe("AN — rejeu, concurrence, paie", () => {
  it("réponse perdue : le même refus rejoué par le même auteur rend SA ligne (schon) ; un second auteur : 23505 — une seule ligne", async () => {
    await schalter("an"); await stand(W());
    const vorher = (await protokoll()).length;
    const w = W(); w.belege[2] = { ...w.belege[2], createdAt: "2026-11-27T09:00:00.000Z" };
    await stand(w);
    const a = await rpc("kraftstoff", "b-b", "doppelt");
    const b = await rpc("kraftstoff", "b-b", "doppelt");
    expect(b.ok).toMatchObject({ id: a.ok.id, schon: true, mitarbeiterId: "bernd-b" });
    expect((await rpc("master", "b-b", "doppelt")).fehler).toBe("23505");
    expect((await protokoll()).length).toBe(vorher + 1);
  });
  it("PAIE : la dette du Beleg déjà proposée en Lohnabzug (après le dépôt) → 55006, rien d'écrit", async () => {
    await schalter("an");
    const w = W(); w.belege[0] = { ...w.belege[0], createdAt: "2026-11-25T09:00:00.000Z" };
    w.lohnabzuege = [{ id: "lz-1", maId: MAID, betrag: 10, status: "vorgeschlagen", vorgeschlagenAm: "2026-11-26T09:00:00.000Z", createdAt: "2026-11-26T09:00:00.000Z" }];
    await stand(w);
    const vorher = (await protokoll()).length;
    const r = await rpc("kraftstoff");
    expect(r.fehler).toBe("55006");
    expect((await protokoll()).length).toBe(vorher);
    // une Aufrechnung posée depuis le dépôt : même refus
    w.lohnabzuege = []; w.bewegungen.push({ id: "bw-auf", maId: MAID, betrag: 10, grund: "aufrechnung", refId: "an-x", createdAt: "2026-11-26T10:00:00.000Z" });
    await stand(w);
    expect((await rpc("kraftstoff")).fehler).toBe("55006");
    // une retenue d'AVANT le dépôt ne concerne pas ce Beleg ; un Beleg sans dette n'est jamais bloqué
    w.bewegungen = w.bewegungen.filter((x) => x.id !== "bw-auf");
    w.lohnabzuege = [{ id: "lz-0", maId: MAID, betrag: 5, status: "bestaetigt", vorgeschlagenAm: "2026-11-01T09:00:00.000Z" }];
    await stand(w);
    expect((await rpc("kraftstoff")).fehler).toBeUndefined();
  });
});

describe("Inverse exact", () => {
  it("l'inverse retire tout ce que la migration pose (et rien de 20261127140000), puis la migration se rejoue", async () => {
    const fs = await import("node:fs");
    const { spielen } = await import("../../../__tests__/bugs947/l15/_pglite-dekor.js");
    await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/" + MIG.replace(".sql", "_inverse.sql"), "utf8")));
    const reste = await q(`select proname from pg_proc where pronamespace = 'public'::regnamespace and (proname like 'kraftstoff_beleg_abl%')
      union all select tgname from pg_trigger where tgname like '%beleg_ablehnung%' or tgname like 'trg_kba_%'
      union all select relname from pg_class where relname = 'kraftstoff_beleg_ablehnung'`);
    expect(reste).toEqual([]);
    expect((await q("select count(*)::int n from pg_proc where proname in ('kraftstoff_beleg_stv_ist_eigen', 'kraftstoff_beleg_stellvertretend_protokollieren')"))[0].n).toBe(2);
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    expect((await q("select count(*)::int n from public.kraftstoff_beleg_ablehnung"))[0].n).toBe(0);
  });
});

// 20261224009800 (réponse du Chef, 24.12) : le commentaire est facultatif. Dépôts neufs (createdAt), le protocole est en ajout seul.
describe("Kommentar freiwillig (20261224009800)", () => {
  const MIG98 = "20261224009800_kraftstoff_beleg_kommentar_freiwillig_1224";
  const neu = async (n) => { const w = W(); w.belege[2] = { ...w.belege[2], createdAt: `2026-12-24T0${n}:00:00.000Z` }; await stand(w); };
  it("sans commentaire, avec des blancs ou un mot court : le refus passe, le protocole garde les mots tels quels", async () => {
    await schalter("an");
    for (const [n, k, soll] of [[1, null, ""], [2, "   ", ""], [3, "  ok ", "ok"]]) {
      await neu(n); const r = await rpc("kraftstoff", "b-b", "unleserlich", k); expect([k, r.fehler, r.text]).toEqual([k, undefined, undefined]);
      expect((await protokoll()).find((x) => x.id === r.ok.id).kommentar).toBe(soll);
      const noch = await rpc("kraftstoff", "b-b", "unleserlich", k); expect(noch.ok).toMatchObject({ id: r.ok.id, schon: true });   // le rejeu rend la même ligne
    }
  });
  it("le motif reste obligatoire, et les droits n'ont pas bougé", async () => {
    await schalter("an"); await neu(4);
    expect((await rpc("kraftstoff", "b-b", null, "")).fehler).toBe("22023");
    for (const wer of ["ma", "lohn", "einsatzleiter", "anon"]) expect([wer, (await rpc(wer, "b-b", "unleserlich", "")).fehler]).toEqual([wer, "42501"]);
  });
  it("rejouable ; l'inverse remet « mindestens 10 Zeichen » dans les deux portes sans toucher les lignes", async () => {
    const fs = await import("node:fs"), sql = (p) => __anwenden(() => fs.readFileSync(p, "utf8"));
    const def = async () => (await q("select md5(pg_get_functiondef('public.kraftstoff_beleg_ablehnen_protokollieren(text,text,text)'::regprocedure)) a, md5(pg_get_functiondef('public.kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)'::regprocedure)) b"))[0];
    const vor = await def(), zeilen = (await protokoll()).length;
    await db.exec(sql(`supabase/migrations/${MIG98}.sql`)); expect(await def()).toEqual(vor);
    await db.exec(sql(`supabase/rollback/${MIG98}_inverse.sql`));
    try { await schalter("an"); await neu(5); const r = await rpc("kraftstoff", "b-b", "unleserlich", "ok"); expect(r.fehler).toBe("22023"); expect(r.text).toMatch(/mindestens 10 Zeichen/); expect(await protokoll()).toHaveLength(zeilen); }
    finally { await db.exec(sql(`supabase/migrations/${MIG98}.sql`)); }
    expect((await rpc("kraftstoff", "b-b", "unleserlich", "ok")).fehler).toBeUndefined();
  });
});
