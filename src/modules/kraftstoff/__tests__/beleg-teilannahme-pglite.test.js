// ============================================================
//  M3 · 28.11.2026 — Banc PGlite de la décision « ce qui n'est pas comblé doit être comblé »
//  (clé kraftstoff:beleg_teilannahme_1128, AUS). Monde des droits de PRODUCTION (_welt.js), clés de prod :
//  kraftstoff:beleg_stellvertretend = an, kraftstoff:geld_einsatzleitung_maske = an.
//  « ersetzen » par le manager : la porte serveur (20261127150000) juge et protocole ; l'écriture est celle du
//  client sous la clé (belegTeilannahme.js `ersetzenAnwenden`) : le montant saisi devient celui du Beleg, l'écart
//  se calcule sur le non-couvert, le delta part en « korrektur ». Les gardes serveur (trg_13 stellvertretend,
//  trg_17 compte) acceptent cette écriture pour les rôles admis ; les autres n'arrivent pas à la porte.
//  Le Mitarbeiter lit le reste non couvert dans SA part ; l'Einsatzleitung n'en lit aucun montant. Données fictives.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createHash } from "node:crypto";
import { weltAufbauen, KONTEN, als } from "../../../__tests__/m2-s-droits/_welt.js";
import { fehlendeEintraege } from "../../../lib/schrumpfRefus.js";
import { ersetzenAnwenden, nichtGedeckt, offenOhneBeleg, teilannahmeAnwenden, teilOffen } from "../belegTeilannahme.js";
import { saldoAus } from "../logic.js";

const FK = "state:fuelreq";
const MAID = KONTEN.ma.maId;
const T0 = "2026-11-21T09:00:00.000Z";
const BYTES = Buffer.from("%PDF-1.4 banc teilannahme " + "z".repeat(70));
const DATEN = "data:application/pdf;base64," + BYTES.toString("base64");
const SHA = createHash("sha256").update(BYTES).digest("hex");
const W = () => ({
  anfragen: [{ id: "an-a", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z", createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [{ id: "b-a", transaktionId: "tx-a", dateiId: "d-1", dateien: ["d-1"], dateienSha256: [], belegBetrag: 30, betragGesendet: 40, betragAusgezahlt: 40,
    status: "eingereicht", createdAt: T0, verbuchtDifferenz: -10, ocrBetrag: 29.5, ocrStatus: "vorschlag", ocrTickets: [{ datei: "foto.jpg", betrag: 29.5 }], baustellen: [] }],
  bewegungen: [{ id: "bw-1", maId: MAID, betrag: -10, grund: "tankbeleg_differenz", refId: "b-a", createdAt: T0 }],
  konten: {}, chats: [], lohnabzuege: [], rueckzahlungen: [], belegverluste: [], doppelFreigaben: [], doppelVersuche: [],
});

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
  try {
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [FK, JSON.stringify(w)]);
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", ["file:d-2", JSON.stringify({ name: "d-2.pdf", type: "application/pdf", data: DATEN, sha256: SHA })]);
  } finally { await db.exec("set session_replication_role = origin"); }
}
const lesen = async () => { const r = (await q("select value, version from public.app_state where key = $1", [FK]))[0]; return { value: JSON.parse(r.value), version: Number(r.version) }; };
const rpcErsetzen = (wer, betrag) => versuch(wer, async () => (await q(
  "select public.kraftstoff_beleg_stellvertretend_protokollieren($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) as r",
  ["ersetzen", "tx-a", "d-2", "email-beleg.pdf", BYTES.length, SHA, "email", "Lesbare Kopie per E-Mail erhalten", null, "2026-11-20", betrag, null,
    "Der Mitarbeiter hatte einen falschen Betrag eingetragen"]))[0].r);
/** le chemin du client sous la clé : la vérité lue par le manager (part entière), ersetzenAnwenden, CAS */
const ersetzenAls = async (wer, betrag) => {
  const p = await rpcErsetzen(wer, betrag);
  if (p.fehler) return p;
  const vor = await lesen();
  const marke = { protokollId: p.ok.id, am: p.ok.am, rolle: p.ok.rolle, eingang: "email", begruendung: "Lesbare Kopie per E-Mail erhalten" };
  const r = ersetzenAnwenden(vor.value, { transaktionId: "tx-a", dateiId: "d-2", sha256: SHA, marke, betrag, bewegungId: "bw-k-" + wer,
    archivEintrag: { am: p.ok.am, grund: "Lesbare Kopie per E-Mail erhalten", protokollId: p.ok.id, aktion: "ersetzen" }, jetzt: "2026-11-28T10:00:00.000Z" });
  return versuch(wer, async () => {
    expect(fehlendeEintraege(FK, vor.value, r.S)).toEqual([]);
    const n = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(r.S), vor.version + 1, vor.version]);
    if (!n.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
    return { referenz: r.referenz, delta: r.delta };
  });
};

beforeAll(async () => {
  db = await weltAufbauen();
  await readFrom("kraftstoff:beleg_stellvertretend", "an");
  await readFrom("kraftstoff:geld_einsatzleitung_maske", "an");
  await readFrom("kraftstoff:beleg_teilannahme_1128", "an");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("ersetzen : le montant saisi compte, l'écart se calcule sur le non-couvert — par rôle", () => {
  for (const wer of ["kraftstoff", "chefin", "master"]) {
    it(`${wer} : 30 € du MA remplacés par 38 € → Beleg 38, écart −2 (non-couvert 40), korrektur +8, l'ancienne pièce reste`, async () => {
      await stand(W());
      const r = await ersetzenAls(wer, 38);
      expect(r.ok).toEqual({ referenz: 40, delta: 8 });
      const S = (await lesen()).value;
      expect(S.belege[0]).toMatchObject({ belegBetrag: 38, verbuchtDifferenz: -2, dateien: ["d-2"], status: "eingereicht" });
      expect(S.belege[0].ersetzteDateien.map((x) => x.dateiId)).toEqual(["d-1"]);
      expect(saldoAus(S.bewegungen.filter((b) => b.maId === MAID))).toBe(-2);
      const prot = (await q("select beleg_betrag::float8 b, vorher -> 'belegBetrag' alt from public.kraftstoff_beleg_stellvertretend where aktion = 'ersetzen' order by am desc limit 1"))[0];
      expect(prot).toEqual({ b: 38, alt: 30 });   // le montant d'avant reste au protocole serveur
      // Q3 : l'OCR de l'ancienne pièce passe dans son historique ; le Beleg courant n'en porte plus
      expect(S.belege[0]).toMatchObject({ ocrBetrag: null, ocrStatus: null, ocrTickets: [] });
      expect(S.belege[0].ersetzteDateien[0]).toMatchObject({ dateiId: "d-1", ocrBetrag: 29.5, ocrTickets: [{ datei: "foto.jpg", betrag: 29.5 }] });
    });
  }
  for (const wer of ["einsatzleiter", "ma", "unterkunft", "ma2"]) {
    it(`${wer} : n'arrive pas à la porte (42501), rien n'est écrit`, async () => {
      await stand(W());
      const vor = JSON.stringify((await lesen()).value);
      const r = await ersetzenAls(wer, 38);
      expect(r.fehler).toBe("42501");
      expect(JSON.stringify((await lesen()).value)).toBe(vor);
    });
  }
  it("plus haut que le non-couvert : aucune dette (écart 0), la dette d'avant est reprise (+10)", async () => {
    await stand(W());
    expect((await ersetzenAls("kraftstoff", 45)).ok).toEqual({ referenz: 40, delta: 10 });
    expect(saldoAus((await lesen()).value.bewegungen.filter((b) => b.maId === MAID))).toBe(0);
  });
  it("plus bas : la nouvelle dette seulement (25 → écart −15, korrektur −5)", async () => {
    await stand(W());
    expect((await ersetzenAls("kraftstoff", 25)).ok).toEqual({ referenz: 40, delta: -5 });
    expect(saldoAus((await lesen()).value.bewegungen.filter((b) => b.maId === MAID))).toBe(-15);
  });
});

describe("ce que chacun lit après l'ersetzen (25 € sur 40 €)", () => {
  beforeAll(async () => { await stand(W()); await ersetzenAls("kraftstoff", 25); });
  const part = (wer) => als(db, wer, async () => JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r.value));
  it("le Mitarbeiter : SA part dit le reste non couvert (15 €), à couvrir par Nachreichen", async () => {
    const S = await part("ma");
    const a = { ...S.anfragen[0], transaktion: S.transaktionen[0], beleg: S.belege[0] };
    expect(offenOhneBeleg(a)).toBe(15);
    expect(nichtGedeckt(S, S.transaktionen[0], { ohneBelegId: "b-a" })).toBe(40);
  });
  it("l'Einsatzleitung : aucun montant (ni Beleg, ni reste calculable, ni OCR de la pièce remplacée, ni note de compte)", async () => {
    const S = await part("einsatzleiter");
    expect(S.belege[0].ersetzteDateien[0].ocrBetrag).toBeUndefined();
    expect(S.belege[0].ersetzteDateien[0].ocrTickets[0].betrag).toBeUndefined();
    expect(S.bewegungen.map((b) => b.notiz)).toEqual([undefined, undefined]);
    expect(S.belege[0].belegBetrag).toBeUndefined();
    expect(S.belege[0].betragAusgezahlt).toBeUndefined();
    expect(offenOhneBeleg({ ...S.anfragen[0], transaktion: S.transaktionen[0], beleg: S.belege[0] })).toBeNull();
  });
  it("un autre Mitarbeiter ne voit pas le Beleg", async () => {
    const S = await part("ma2");
    expect((S.belege || []).find((b) => b.id === "b-a")).toBeUndefined();
  });
});

// ============================================================
//  Q1 — TEILANNAHME d'un Beleg à plusieurs pièces (20261128400200) ; prod : kraftstoff.beleg_geldfelder_fest = ein
// ============================================================
const KOMM = "Zweites Ticket gehört zu einer anderen Fahrt";
let wtN = 0;   // le protocole est en ajout seul : chaque monde a son propre dépôt (createdAt), une décision par dépôt
const WT = () => { const ts = new Date(Date.parse(T0) + 60000 * ++wtN).toISOString(); return {
  ...W(),
  anfragen: [{ id: "an-m", maId: MAID, name: "Probe A", status: "beleg_erhalten", betragFreigegeben: 40, createdAt: "2026-11-20T07:00:00.000Z" }],
  transaktionen: [{ id: "tx-m", anfrageId: "an-m", maId: MAID, betrag: 40, gesendetAm: "2026-11-20T08:00:00.000Z", createdAt: "2026-11-20T08:00:00.000Z" }],
  belege: [{ id: "b-m", transaktionId: "tx-m", dateiId: "m-1", dateien: ["m-1", "m-2"], dateienSha256: [], belegBetrag: 40, betragGesendet: 40, betragAusgezahlt: 40,
    status: "eingereicht", createdAt: ts, verbuchtDifferenz: 0, ocrTickets: [], baustellen: [] },
    { id: "b-1", transaktionId: "tx-1", dateiId: "e-1", dateien: ["e-1"], belegBetrag: 10, betragGesendet: 10, betragAusgezahlt: 10, status: "eingereicht", createdAt: T0, verbuchtDifferenz: 0 }],
  bewegungen: [],
}; };
const rpcTeil = (wer, { beleg = "b-m", ang = ["m-1"], betrag = 25, grund = "falsche Transaktion", komm = KOMM } = {}) => versuch(wer, async () =>
  (await q("select public.kraftstoff_beleg_teilannahme_protokollieren($1, $2, $3, $4, $5) r", [beleg, ang, betrag, grund, komm]))[0].r);
const casAls = (wer, wert) => versuch(wer, async () => {
  const vor = await lesen();
  const n = await q("update public.app_state set value = $2, version = $3 where key = $1 and version = $4 returning version", [FK, JSON.stringify(wert), vor.version + 1, vor.version]);
  if (!n.length) { const e = new Error("0 Zeilen (RLS/Kollision)"); e.code = "0ROWS"; throw e; }
  return true;
});
const teilAls = async (wer, opt = {}) => {
  const p = await rpcTeil(wer, opt);
  if (p.fehler) return p;
  const r = teilannahmeAnwenden((await lesen()).value, { belegId: "b-m", angenommen: opt.ang || ["m-1"], betrag: opt.betrag || 25, grund: "falsche Transaktion",
    kommentar: KOMM, prot: p.ok, bearbeiter: "Probe KM", jetzt: "2026-11-28T10:00:00.000Z", bewegungId: "bw-t-" + wer });
  const w = await casAls(wer, r.S);
  return w.fehler ? w : { ok: r };
};
/** le Nachreichen du MA par SA part (même calcul que repository.js belegErgaenzen sous la clé) */
const nachreichenMa = () => versuch("ma", async () => {
  const vor = (await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r;
  const alt = JSON.parse(vor.value);
  const b = alt.belege.find((x) => x.id === "b-m");
  const summe = (+b.belegBetrag || 0) + 15;
  const neuDiff = Math.min(Math.round((summe - 40) * 100) / 100, 0);
  const delta = Math.round((neuDiff - b.verbuchtDifferenz) * 100) / 100;
  const wert = { ...alt,
    belege: alt.belege.map((x) => (x.id === "b-m" ? { ...x, dateien: [...x.dateien, "m-3"], belegBetrag: summe, verbuchtDifferenz: neuDiff, status: "eingereicht", ergaenzungIds: ["n-1"] } : x)),
    anfragen: alt.anfragen.map((x) => (x.id === "an-m" ? { ...x, status: "beleg_erhalten" } : x)),
    bewegungen: [...alt.bewegungen, { id: "bw-n", maId: MAID, betrag: delta, grund: "korrektur", refId: "b-m", notiz: "Beleg nachgereicht", createdAt: "2026-11-28T12:00:00.000Z" }] };
  expect(fehlendeEintraege(FK, alt, wert)).toEqual([]);
  await q("select public.app_state_eigen_schreiben($1, $2, $3)", [FK, JSON.stringify(wert), Number(vor.version)]);
  return true;
});

describe("Q1 · Teilannahme — par rôle, gardes serveur, reste ouvert", () => {
  beforeAll(async () => { await readFrom("kraftstoff.beleg_geldfelder_fest", "ein"); await readFrom("kraftstoff:beleg_ablehnen", null); });
  for (const wer of ["kraftstoff", "chefin", "master"]) {
    it(`${wer} : accepte m-1 pour 25 € sur 40 €, refuse m-2 — Beleg geprüft 25, écart −15 au compte, m-2 au protocole`, async () => {
      await stand(WT());
      const r = await teilAls(wer);
      expect(r.fehler).toBeUndefined();
      const S = (await lesen()).value;
      const b = S.belege.find((x) => x.id === "b-m");
      expect(b).toMatchObject({ status: "geprueft", belegBetrag: 25, dateien: ["m-1"], verbuchtDifferenz: -15 });
      expect(b.ablehnungen[0]).toMatchObject({ teilannahme: true, dateien: ["m-2"], angenommen: ["m-1"], belegBetrag: 40, betragAngenommen: 25, kontoKorrektur: -15 });
      expect(saldoAus(S.bewegungen.filter((x) => x.maId === MAID))).toBe(-15);
      expect(S.anfragen[0].status).toBe("abgeschlossen");
      const p = (await q("select datei_ids, teilannahme from public.kraftstoff_beleg_ablehnung where beleg_id = 'b-m' order by am desc limit 1"))[0];
      expect(p).toEqual({ datei_ids: ["m-2"], teilannahme: { angenommen: ["m-1"], abgelehnt: ["m-2"], betragAngenommen: 25 } });
      expect(teilOffen(b)).toBe(true);
    });
  }
  for (const wer of ["einsatzleiter", "ma", "unterkunft", "ma2"]) {
    it(`${wer} : n'arrive pas à la porte (42501)`, async () => {
      await stand(WT());
      expect((await rpcTeil(wer)).fehler).toBe("42501");
    });
  }
  it("la porte refuse : montant 0 ou > Beleg, toutes les pièces, aucune, pièce étrangère, Beleg à une pièce, motif hors liste", async () => {
    await stand(WT());
    for (const o of [{ betrag: 0 }, { betrag: 40.01 }, { ang: ["m-1", "m-2"] }, { ang: [] }, { ang: ["x-9"] }, { beleg: "b-1", ang: ["e-1"] }, { grund: "zu teuer" }])
      expect([JSON.stringify(o), (await rpcTeil("kraftstoff", o)).fehler]).toEqual([JSON.stringify(o), "22023"]);
  });
  it("20261224009800 : sans commentaire, la Teilannahme passe ; un blanc ne devient pas une raison", async () => {
    await stand(WT());
    const r = await rpcTeil("kraftstoff", { komm: "  " }); expect([r.fehler, r.text]).toEqual([undefined, undefined]);
    expect((await q("select kommentar from public.kraftstoff_beleg_ablehnung where id = $1", [r.ok.id]))[0].kommentar).toBe("");
  });
  it("clé AUS : la porte refuse (55000)", async () => {
    await stand(WT());
    await readFrom("kraftstoff:beleg_teilannahme_1128", null);
    try { expect((await rpcTeil("kraftstoff")).fehler).toBe("55000"); } finally { await readFrom("kraftstoff:beleg_teilannahme_1128", "an"); }
  });
  it("une seule décision par dépôt : seconde Teilannahme 23505, rejeu identique rend la même ligne", async () => {
    await stand(WT());
    const p1 = await rpcTeil("kraftstoff");
    const p2 = await rpcTeil("kraftstoff");
    expect(p2.ok).toMatchObject({ id: p1.ok.id, schon: true });
    expect((await rpcTeil("kraftstoff", { betrag: 20 })).fehler).toBe("23505");
  });
  it("garde trg_13 : une entrée Teilannahme qui ne suit pas sa ligne (pièces ou montant) est refusée", async () => {
    await stand(WT());
    const p = await rpcTeil("kraftstoff");
    const r = teilannahmeAnwenden((await lesen()).value, { belegId: "b-m", angenommen: ["m-1"], betrag: 25, grund: "falsche Transaktion", kommentar: KOMM, prot: p.ok, bewegungId: "bw-x" });
    const falsch = { ...r.S, belege: r.S.belege.map((b) => (b.id === "b-m" ? { ...b, belegBetrag: 30 } : b)) };
    expect((await casAls("kraftstoff", falsch)).fehler).toBe("23514");
    expect((await casAls("kraftstoff", r.S)).ok).toBe(true);
  });
  it("le MA voit le reste (15 €) et le couvre par Nachreichen APRÈS la Prüfung : Beleg 40, écart 0, repart en Prüfung", async () => {
    await stand(WT());
    await teilAls("kraftstoff");
    const S = await als(db, "ma", async () => JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r.value));
    expect(offenOhneBeleg({ ...S.anfragen[0], transaktion: S.transaktionen[0], beleg: S.belege.find((b) => b.id === "b-m") })).toBe(15);
    const nr = await nachreichenMa();
    expect(nr).toEqual({ ok: true });
    const n = (await lesen()).value;
    expect(n.belege.find((b) => b.id === "b-m")).toMatchObject({ status: "eingereicht", belegBetrag: 40, verbuchtDifferenz: 0 });
    expect(n.belege.find((b) => b.id === "b-m").ablehnungen).toHaveLength(1);
    expect(saldoAus(n.bewegungen.filter((x) => x.maId === MAID))).toBe(0);
  });
  it("clé AUS : ce même Nachreichen sur le Beleg geprüft est refusé par la garde W-04 (l'app d'aujourd'hui)", async () => {
    await stand(WT());
    await teilAls("kraftstoff");
    await readFrom("kraftstoff:beleg_teilannahme_1128", null);
    try { expect((await nachreichenMa()).fehler).toBe("42501"); } finally { await readFrom("kraftstoff:beleg_teilannahme_1128", "an"); }
  });
  it("l'Einsatzleitung lit la Teilannahme sans aucun montant (ni accepté, ni d'avant, ni note)", async () => {
    await stand(WT());
    await teilAls("kraftstoff");
    const S = await als(db, "einsatzleiter", async () => JSON.parse((await q("select public.app_state_eigen_lesen($1) r", [FK]))[0].r.value));
    const e = S.belege.find((b) => b.id === "b-m").ablehnungen[0];
    expect(e.grund).toBe("falsche Transaktion");
    for (const k of ["betragAngenommen", "belegBetrag", "kontoKorrektur", "verbuchtDifferenz"]) expect([k, e[k]]).toEqual([k, undefined]);
    expect(S.bewegungen.every((b) => b.notiz === undefined && b.betrag === undefined)).toBe(true);
  });
});

describe("20261128400200 : l'inverse rend les corps de la PRODUCTION (md5 de pg_get_functiondef, lecture seule 28.11)", () => {
  it("garde trg_13, pièces, W-04, L-D3 : identiques à la prod après l'inverse ; porte et aide retirées", async () => {
    const fs = await import("node:fs");
    const md5 = async () => (await q(`select md5(pg_get_functiondef('public.kraftstoff_beleg_ablehnung_pruefen()'::regprocedure)) a,
      md5(pg_get_functiondef('public.kraftstoff_beleg_abl_datei_halten()'::regprocedure)) b,
      md5(pg_get_functiondef('public.kraftstoff_beleg_geldfelder_pruefen(jsonb,jsonb)'::regprocedure)) g,
      md5(pg_get_functiondef('public.lohndroits_kraftstoff_konto_garde()'::regprocedure)) l,
      to_regprocedure('public.kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)') is not null p`))[0];
    await db.exec("begin");
    try {
      await db.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261128400200_kraftstoff_beleg_teilannahme_inverse.sql", "utf8")));
      expect(await md5()).toEqual({ a: "6f1739a56ae90e12f5e10002a32965a8", b: "b9f11dec52b6007e2f4ed71a81fd10b3",
        g: "7c443f5a6e4aee447a197cbfaa2e3d65", l: "67864b613f8878607cda476bd33ebca0", p: false });
    } finally { await db.exec("rollback"); }
    expect((await md5()).p).toBe(true);
  });
});
