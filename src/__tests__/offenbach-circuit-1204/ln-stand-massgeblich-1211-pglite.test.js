// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (clé projekte:ln_stand_massgeblich_1211) — BANC D'INTÉGRATION PGlite, données inventées.
//  Le monde et les gestes du circuit Offenbach (./offenbach-circuit-1204-pglite-welt.js, vraies portes du serveur) :
//  projet Büro + plan KW 51 → LN F-2026-0001 né du plan → correction du LN-Manager (SVS d'une ligne : 10 h au lieu de 8)
//  → signature bureau → Freigabe → ENVOI ln-mail (Graph simulé) ; puis correction + RE-envoi (version 2).
//  Ce que la Leitung LIT sous RLS (state:dokumente, ln_mail_versand, ln_mail_versand_ln) suffit au calcul (pur) :
//   ② avant l'envoi : rien ne fait foi, l'Ist et le modèle sont ceux d'hier ;
//   ③ après l'envoi : l'Ist du projet suit le LN, la consommation du Los aussi — sans clic, rien n'est écrit (state:projekte intact) ;
//   ④ correction + renvoi : la version 2 REMPLACE la 1 (jamais additionnée), une ligne sans position (lettre D) → Nachtrag « ohne Position » ;
//   ⑤ Soll dépassé → Nachtrag calculé chiffré (quantité × prix du LV).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import * as W from "./offenbach-circuit-1204-pglite-welt.js";
import { unpackWeek } from "../../lib/woche.js";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { lnwVarianteFuerDokument } from "../../modules/ln/projektBuero.js";
import { neueVersion, normDokument, zelleSetzen } from "../../lib/dokument/objekt.js";
import { KORREKTUR_SCHICHT, LN_MANAGER_HERKUNFT } from "../../lib/dokument/korrektur.js";
import { projektIst } from "../../modules/projekte/logic.js";
import { modellStand } from "../../modules/projekte/nachtragModell.js";
import { massgeblicheLn, projektIstLnStand, modellStandLn, AUTO_MARKE } from "../../modules/projekte/lnStandMassgeblich.js";

const LN_ID = "dok-lnst-ln1", LN_V2 = "dok-lnst-ln1-v2";
const HEUTE = "2026-12-21";
const leer = { nachtraege: [], reg: [], zuordnung: {} };
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
let db;
const S = {};

beforeAll(async () => { db = await W.weltAufbauen(); }, 900000);
afterAll(async () => { await db?.close(); });

/** Ce que la Leitung (chefin) lit sous RLS : le projet, les documents, le journal d'envoi. */
async function lesenAlsLeitung() {
  const r = await W.alsProfil(db, "chefin", async (x) => {
    const wert = async (key) => { const v = ((await x("select value from public.app_state where key = $1", [key]))[0] || {}).value ?? null; return typeof v === "string" ? JSON.parse(v) : v; };
    return { projekte: await wert("state:projekte"), dokumente: await wert("state:dokumente"),
      versand: await x("select id, status, gesendet_am, angelegt_am from public.ln_mail_versand where status = 'gesendet'"),
      versandLn: await x("select versand_id, dok_id, version from public.ln_mail_versand_ln") };
  });
  expect(r.ok, r.message).toBe(true);
  return { ...r.r, projekt: r.r.projekte.find((p) => p && p.id === W.PROJEKT_ID) };
}
/** La cellule `feld` de la n-ième ligne de personnel de blatt1. */
function zelle(dok, n, feld, wert) {
  const rows = dok.tabellen.blatt1;
  const idx = rows.map((r, i) => [r, i]).filter(([r]) => r && !r.leer && r.name)[n][1];
  const r = zelleSetzen(dok, "blatt1", idx, feld, wert, KORREKTUR_SCHICHT, LN_MANAGER_HERKUNFT);
  const neu = r && r.dokument ? r.dokument : r;
  expect(neu && neu.refus, JSON.stringify(neu && neu.refus)).toBeFalsy();
  return normDokument(neu);
}
const weeks = () => [unpackWeek(S.woche)];
async function signierenFreigeben(id, datei) {
  let d = await W.dokLesen(db, id);
  const p = await W.projektLesen(db);
  const gab = gabaritFuerDokument(d, { variante: lnwVarianteFuerDokument(d, [p]) });
  const s = W.bueroUnterschreiben(gab, d);
  expect(s.refus).toBeUndefined();
  expect((await W.dokSetzen(db, "lnb", s.dokument)).ok).toBe(true);
  d = await W.dokLesen(db, id);
  expect(await W.pdfAblegen(db, "lnb", datei, `${d.lnNummer}.pdf`)).toMatchObject({ ok: true });
  expect((await W.dokSetzen(db, "lnb", W.freigabeEintragen(d, { dateiId: datei }))).ok).toBe(true);
}
async function versenden(nurId) {
  const ctx = await W.mailKontext(db);
  const per = W.periodeKw51(ctx);
  const lns = (await W.mailLns(db, ctx, per)).filter((l) => l.freigegeben && !l.versand && (!nurId || l.id === nurId));
  expect(lns.length).toBe(1);
  const r = await W.mailVersenden(db, { periode: per, lns, graph: W.fauxGraph() });
  expect(r.grund).toBeUndefined();
  expect(r.ok).toBe(true);
  return r;
}

describe("LN-Stand maßgeblich · LN envoyé → Ist, consommation, Nachtrag (PGlite)", () => {
  it("① projet Büro (prix des Funktionen), plan KW 51, LN né du plan, correction 10 h, signature, Freigabe", async () => {
    expect(await W.projektAendern(db, "chefin", () => ({ ...W.projektEintrag(), ln_buchstabe: "F", nachtragModell: true, preise: { 150: 55, 100: 45 } }))).toMatchObject({ ok: true });
    const r = await W.planSchreiben(db);
    expect(r.ok).toBe(true);
    if (r.r.kv === "client") expect(await W.kvSchreiben(db, "einsatzleiter", `plan:week:${W.WOCHE_TAG}`, W.wocheBauen())).toMatchObject({ ok: true });
    S.woche = (await W.kvLesen(db, `plan:week:${W.WOCHE_TAG}`)).value;
    const { ab } = W.planAbleitenAusWoche(S.woche, [await W.projektLesen(db)]);
    expect(await W.lnGebaeren(db, { id: LN_ID, entwurf: ab.ln[0].entwurf })).toMatchObject({ ok: true, nummer: "F-2026-0001" });
    const d = await W.dokLesen(db, LN_ID);
    expect(String(d.tabellen.blatt1.find((x) => x && x.name).taetigkeit)).toBe("C");
    expect((await W.dokSetzen(db, "lnb", zelle(d, 0, "svs", "10"))).ok).toBe(true);
    await signierenFreigeben(LN_ID, "dokp-lnst-1");
  });

  it("② freigegeben mais PAS envoyé : rien ne fait foi — Ist du plan, modèle d'hier", async () => {
    const L = await lesenAlsLeitung();
    expect(massgeblicheLn(L.projekt, L)).toEqual([]);
    const plan = projektIst({ weeks: weeks(), projekt: L.projekt, heute: HEUTE });
    expect(plan.stunden).toEqual({ 150: 24, 100: 48 });
    expect(projektIstLnStand({ weeks: weeks(), projekt: L.projekt, heute: HEUTE, records: [], planIst: plan })).toBe(plan);
    const aus = modellStand(L.projekt, leer, { heute: HEUTE }).lose[0], an = modellStandLn(L.projekt, leer, { heute: HEUTE, records: [] }).lose[0];
    expect(an.positionen.map((x) => [x.nr, x.rest, x.status])).toEqual(aus.positionen.map((x) => [x.nr, x.rest, x.status]));
    expect(an.register).toEqual([]);
    S.plan = plan;
  });

  it("③ envoi ln-mail : le LN fait foi — Ist (10 h au lieu de 8), consommation du Los sans clic, state:projekte intact", async () => {
    expect(await W.mailEinrichten(db)).toMatchObject({ ok: true });
    const vorher = md5(JSON.stringify(await W.kvLesen(db, "state:projekte")));
    await versenden();
    const L = await lesenAlsLeitung();
    const recs = massgeblicheLn(L.projekt, L);
    expect(recs.map((r) => [r.ln, r.version, r.quelle])).toEqual([["F-2026-0001", 1, "mail"]]);
    const ist = projektIstLnStand({ weeks: weeks(), projekt: L.projekt, heute: HEUTE, records: recs });
    expect(ist.stunden).toEqual({ 150: 26, 100: 48 });
    expect(ist.schichten).toBe(9);
    expect(ist.verbraucht).toBe(26 * 55 + 48 * 45);
    expect(ist.lnStand).toMatchObject({ ersetzteSchichten: 9, planStundenErsetzt: 72, lnStunden: 74 });
    const m = modellStandLn(L.projekt, leer, { heute: HEUTE, records: recs }).lose[0];
    const pos = Object.fromEntries(m.positionen.map((x) => [x.nr, x]));
    expect(pos["01.01.0010"]).toMatchObject({ mengeLn: 26, mengeVerbraucht: 26 });
    expect(pos["01.02.0010"]).toMatchObject({ mengeLn: 48, mengeVerbraucht: 48 });
    expect(pos["01.01.0020"].mengeLn).toBe(3);
    expect(pos["01.02.0020"].mengeLn).toBe(6);
    expect(modellStand(L.projekt, leer, { heute: HEUTE }).lose[0].positionen.find((x) => x.nr === "01.01.0010").rest).toBe(100);   // AUS : hier, rien n'arrive au Los
    expect(md5(JSON.stringify(await W.kvLesen(db, "state:projekte")))).toBe(vorher);
    expect(m.register.filter((r) => r.auto)).toEqual([]);
  });

  it("④ correction + RE-envoi (version 2 : 6 h, une ligne en lettre D) : la v2 REMPLACE la v1 ; la ligne D → Nachtrag « ohne Position »", async () => {
    const v1 = await W.dokLesen(db, LN_ID);
    const nv = neueVersion(v1, { id: LN_V2, jetzt: "2026-12-22T08:00:00.000Z", von: "P-LN-Manager", grund: "Korrektur nach Rückmeldung" });
    expect(nv.refus).toBeUndefined();
    let d2 = zelle(nv.dokument, 0, "svs", "6");
    d2 = zelle(d2, 1, "taetigkeit", "D");
    expect((await W.dokSetzen(db, "lnb", d2)).ok).toBe(true);
    // corrigé, pas encore renvoyé : la v1 envoyée reste la référence
    let L = await lesenAlsLeitung();
    expect(massgeblicheLn(L.projekt, L).map((r) => r.schluessel)).toEqual(["F-2026-0001@v1"]);
    await signierenFreigeben(LN_V2, "dokp-lnst-2");
    await versenden(LN_V2);
    L = await lesenAlsLeitung();
    const recs = massgeblicheLn(L.projekt, L);
    expect(recs.map((r) => r.schluessel)).toEqual(["F-2026-0001@v2"]);
    const ist = projektIstLnStand({ weeks: weeks(), projekt: L.projekt, heute: HEUTE, records: recs });
    expect(ist.stunden).toEqual({ 150: 22, 100: 48 });   // la ligne D garde la Funktion de la Schicht (même personne, même jour)
    const s = modellStandLn(L.projekt, leer, { heute: HEUTE, records: recs });
    const pos = Object.fromEntries(s.lose[0].positionen.map((x) => [x.nr, x]));
    expect(pos["01.01.0010"].mengeVerbraucht).toBe(22);   // 26 de la v1 remplacés, pas 26 + 22
    const d = d2.tabellen.blatt1.filter((x) => x && !x.leer && x.name)[1];
    const dStunden = Number(String(d.svs).replace(",", "."));
    expect(pos["01.02.0010"].mengeVerbraucht).toBe(48 - dStunden);
    const ohne = s.lose[0].register.filter((r) => r.auto === AUTO_MARKE && r.ohnePosition);
    expect(ohne).toHaveLength(1);
    expect(ohne[0]).toMatchObject({ status: "Entwurf", preis: 0 });
    expect(ohne[0].kurztext).toContain("Buchstabe D");
    expect(s.lose[0].kpi.ohnePosition).toBe(1);
    S.recs = recs;
  });

  it("⑤ Soll dépassé (LV 01.01.0010 réduit à 20 h par la Leitung) → Nachtrag calculé : 2 h × prix du LV", async () => {
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, lose: p.lose.map((l) => ({ ...l, positionen: l.positionen.map((x) => (x.nr === "01.01.0010" ? { ...x, mengeLV: 20 } : x)) })) }))).toMatchObject({ ok: true });
    const L = await lesenAlsLeitung();
    const s = modellStandLn(L.projekt, leer, { heute: HEUTE, records: massgeblicheLn(L.projekt, L) });
    const mehr = s.lose[0].register.filter((r) => r.auto && !r.ohnePosition && r.position === "01.01.0010");
    const preis = W.LV.find((x) => x.nr === "01.01.0010").preis;
    expect(mehr).toMatchObject([{ status: "Entwurf", mengeBeantragt: 2, preis, betragBeantragtCt: Math.round(2 * preis * 100), imLv: true }]);
    expect(s.lose[0].positionen.find((x) => x.nr === "01.01.0010")).toMatchObject({ gesamt: 20, mengeVerbraucht: 22, rest: -2 });
  });
});
