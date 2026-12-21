// ============================================================
//  M40-D1 (05.12.2026, lot D1, clé projekte:ln_abruf_vorschlag_1204) — BANC D'INTÉGRATION PGlite, données inventées.
//  Le monde et les gestes du circuit Offenbach de C1 (./offenbach-circuit-1204-pglite-welt.js, vraies portes du serveur) :
//  LN Büro préparé depuis le plan → correction → signature bureau → FREIGABE, puis le lot D1 :
//    ⑦ la PROPOSITION est calculée à côté du Los (lnAbrufTabelle.js), rien n'est écrit (state:projekte identique à l'octet) ;
//       le LN-Manager qui libère ne pourrait d'ailleurs pas écrire le projet (RLS) ;
//    ⑧ CONFIRMATION de la Leitung : l'Abruf part par la porte existante (abrufe du Los, comme LnErfassen#onSpeichern) → « RE fehlt » ;
//       la proposition disparaît (idempotent) ;
//    ⑨ Rechnungs-Nr. + Rechnung brutto → « RE offen » ; ⑩ bezahlt am → « Bezahlt », les quantités de la proposition sont payées.
//  Aucun code applicatif d'un autre poste n'est appelé hors de ses portes ; aucun écran.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import crypto from "node:crypto";
import * as W from "./offenbach-circuit-1204-pglite-welt.js";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { lnwVarianteFuerDokument } from "../../modules/ln/projektBuero.js";
import { modellStand } from "../../modules/projekte/nachtragModell.js";
import { abrufVorschlaegeFuerProjekt, abrufAusVorschlag, abrufVorschlag, lnZeilenAusDokument, ABRUF_TABELLE, abrufHinzufuegen, abrufAbweichungen } from "../../lib/lv/lnAbrufTabelle.js";
import { D_FREIGABE_ZURUECK } from "../../lib/dokument/objekt.js";

const LN_ID = "dok-d1-ln1";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const leer = { nachtraege: [], reg: [], zuordnung: {} };
let db, q;
const S = {};

beforeAll(async () => { db = await W.weltAufbauen(); q = W.dienst(db); }, 900000);
afterAll(async () => { await db?.close(); });

/** state:projekte et state:dokumente lus PAR UN PROFIL (RLS du serveur). */
async function lesenAls(wer, key) {
  const r = await W.alsProfil(db, wer, async (x) => ((await x("select value from public.app_state where key = $1", [key]))[0] || {}).value ?? null);
  expect(r.ok, `${wer} lit ${key}`).toBe(true);
  return typeof r.r === "string" ? JSON.parse(r.r) : r.r;
}
const losStand = async () => modellStand(await W.projektLesen(db), leer, { heute: "2026-12-21" }).lose[0];

describe("lot D1 · LN freigegeben → proposition → confirmation → RE fehlt → RE offen → Bezahlt (PGlite)", () => {
  it("① – ⑥ le circuit de C1 jusqu'à la Freigabe (projet Büro, plan KW 51, LN F-2026-0001, correction, signature, Freigabe)", async () => {
    expect(await W.projektAendern(db, "chefin", () => W.projektEintrag())).toMatchObject({ ok: true });
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, ln_buchstabe: "F", nachtragModell: true }))).toMatchObject({ ok: true });
    const r = await W.planSchreiben(db);
    expect(r.ok).toBe(true);
    if (r.r.kv === "client") expect(await W.kvSchreiben(db, "einsatzleiter", `plan:week:${W.WOCHE_TAG}`, W.wocheBauen())).toMatchObject({ ok: true });
    const woche = (await W.kvLesen(db, `plan:week:${W.WOCHE_TAG}`)).value;
    const p = await W.projektLesen(db);
    const { ab } = W.planAbleitenAusWoche(woche, [p]);
    const g = await W.lnGebaeren(db, { id: LN_ID, entwurf: ab.ln[0].entwurf });
    expect(g).toMatchObject({ ok: true, nummer: "F-2026-0001" });
    let d = await W.dokLesen(db, LN_ID);
    const gab = gabaritFuerDokument(d, { variante: lnwVarianteFuerDokument(d, [p]) });
    const k = W.korrigieren(gab, d);
    expect(k.refus).toBeUndefined();
    expect((await W.dokSetzen(db, "lnb", k.dokument)).ok).toBe(true);
    d = await W.dokLesen(db, LN_ID);
    const s = W.bueroUnterschreiben(gab, d);
    expect((await W.dokSetzen(db, "lnb", s.dokument)).ok).toBe(true);
    d = await W.dokLesen(db, LN_ID);
    expect(await W.pdfAblegen(db, "lnb", "dokp-d1-1", "F-2026-0001.pdf")).toMatchObject({ ok: true });
    expect((await W.dokSetzen(db, "lnb", W.freigabeEintragen(d, { dateiId: "dokp-d1-1" }))).ok).toBe(true);
    const lns = await q("select dok_id, nummer, freigegeben from public.ln_mail_lns('2026-12-14','2026-12-20')");
    expect(lns).toEqual([{ dok_id: LN_ID, nummer: "F-2026-0001", freigegeben: true }]);
    expect((await losStand()).ln).toEqual([]);   // hier : le LN n'arrive nulle part dans le Los (défaut D1)
  });

  it("⑦ proposition à côté du Los : lue par la Leitung, calculée, RIEN n'est écrit ; le LN-Manager ne pourrait pas écrire le projet", async () => {
    const vorher = md5(JSON.stringify(await W.kvLesen(db, "state:projekte")));
    const dokumente = await lesenAls("projektmanager", "state:dokumente");
    expect(Array.isArray(dokumente)).toBe(true);
    const projekt = (await lesenAls("projektmanager", "state:projekte")).find((x) => x && x.id === W.PROJEKT_ID);
    const v = abrufVorschlaegeFuerProjekt(projekt, dokumente);
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ ln: "F-2026-0001", dokId: LN_ID, losId: projekt.lose[0].id });
    // la proposition = la table 102 appliquée aux lignes que le LN porte (aucun autre calcul)
    const zeilen = lnZeilenAusDokument((dokumente || []).find((x) => x.id === LN_ID));
    expect(zeilen.length).toBeGreaterThan(0);
    expect(v[0].zeilen).toEqual(abrufVorschlag(zeilen, projekt.lose[0].positionen));
    const erlaubt = new Set(Object.values(ABRUF_TABELLE).flatMap((t) => Object.values(t)).filter(Boolean));
    for (const z of v[0].zeilen) { expect(z.menge >= 0, JSON.stringify(z)).toBe(true); if (z.position) expect(erlaubt.has(z.position), z.position).toBe(true); }
    // le LN de la KW 51 (3 jours, 1 Sakra C + 2 Sipo A, 8 h nettes) : la saisie manuelle du circuit C1 (⑪ : 24 h et 48 h), plus les ZSS
    expect(v[0].zeilen.map((z) => [z.position, z.menge, z.quelle])).toEqual([["01.01.0010", 24, "stunden"], ["01.01.0020", 3, "zss"], ["01.02.0010", 48, "stunden"], ["01.02.0020", 6, "zss"]]);
    expect(md5(JSON.stringify(await W.kvLesen(db, "state:projekte")))).toBe(vorher);
    // pourquoi la proposition n'est pas RANGÉE au moment de la Freigabe : celui qui libère (lnb) n'écrit pas state:projekte
    expect(await W.projektAendern(db, "lnb", (x) => ({ ...x, lose: x.lose.map((l) => ({ ...l, abrufVorschlag: v[0] })) }))).toMatchObject({ ok: false });
    expect(md5(JSON.stringify(await W.kvLesen(db, "state:projekte")))).toBe(vorher);
    S.v = v[0];
    S.zeilen = zeilen;
  });

  it("⑧ confirmation de la Leitung : l'Abruf par la porte existante → « RE fehlt » ; la proposition disparaît (idempotent)", async () => {
    const abruf = abrufAusVorschlag(S.v, { datum: "2026-12-16" });
    expect(abruf).toMatchObject({ ln: "F-2026-0001", rechnungNr: "", datum: "2026-12-16" });
    expect(Object.keys(abruf.mengen).length).toBeGreaterThan(0);
    // la porte existante (abrufe du Los), avec l'updater idempotent du lot (D38)
    expect(await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((l) => (l.id === S.v.losId ? abrufHinzufuegen(abruf)(l) : l)) }))).toMatchObject({ ok: true });
    const l = await losStand();
    expect(l.ln).toMatchObject([{ ln: "F-2026-0001", status: "RE fehlt" }]);
    expect(l.ln[0].wertNettoCt).toBeGreaterThan(0);
    const projekt = await W.projektLesen(db);
    expect(abrufVorschlaegeFuerProjekt(projekt, (await W.kvLesen(db, "state:dokumente")).value)).toEqual([]);
    S.abruf = abruf; S.wert = l.ln[0].wertNettoCt;
  });

  it("⑧b D38 · une seconde confirmation (second clic, second onglet) : toujours UN Abruf ; aucun écart signalé", async () => {
    const vorher = md5(JSON.stringify((await W.projektLesen(db)).lose));
    expect(await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((l) => (l.id === S.v.losId ? abrufHinzufuegen(S.abruf)(l) : l)) }))).toMatchObject({ ok: true });
    const p = await W.projektLesen(db);
    expect(p.lose[0].abrufe.filter((a) => a.ln === "F-2026-0001")).toHaveLength(1);
    expect(md5(JSON.stringify(p.lose))).toBe(vorher);
    expect(abrufAbweichungen(p, (await W.kvLesen(db, "state:dokumente")).value)).toEqual([]);
  });

  it("⑨ Rechnungs-Nr. + Rechnung brutto → « RE offen »", async () => {
    const brutto = Math.round(S.wert * 1.19) / 100;
    await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((x) => ({ ...x, abrufe: x.abrufe.map((a) => (a.ln === "F-2026-0001" ? { ...a, rechnungNr: "RE-D1-1", rechnungBrutto: brutto } : a)) })) }));
    expect((await losStand()).ln[0].status).toBe("RE offen");
  });

  it("⑩ bezahlt am → « Bezahlt » : les quantités confirmées sont payées, position par position", async () => {
    await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((x) => ({ ...x, abrufe: x.abrufe.map((a) => (a.ln === "F-2026-0001" ? { ...a, bezahltAm: "2026-12-20" } : a)) })) }));
    const l = await losStand();
    expect(l.ln[0].status).toBe("Bezahlt");
    const pos = Object.fromEntries(l.positionen.map((x) => [x.nr, x]));
    for (const [nr, m] of Object.entries(S.abruf.mengen)) expect(pos[nr].mengeBezahlt, nr).toBeCloseTo(m, 6);
  });

  it("⑪ D38 · Freigabe RETIRÉE après paiement : l'écart est signalé, l'Abruf confirmé et « Bezahlt » ne changent pas, rien n'est reproposé", async () => {
    const vorher = md5(JSON.stringify((await W.projektLesen(db)).lose));
    const d = await W.dokLesen(db, LN_ID);
    expect((await W.dokSetzen(db, "lnb", W.freigabeEintragen(d, { dateiId: "dokp-d1-1", art: D_FREIGABE_ZURUECK, am: "2026-12-22T09:00:00.000Z" }))).ok).toBe(true);
    const lns = await q("select freigegeben from public.ln_mail_lns('2026-12-14','2026-12-20') where dok_id = $1", [LN_ID]);
    expect(lns).toEqual([{ freigegeben: false }]);
    const p = await W.projektLesen(db); const docs = (await W.kvLesen(db, "state:dokumente")).value;
    expect(abrufAbweichungen(p, docs)).toMatchObject([{ ln: "F-2026-0001", art: "nicht_mehr_freigegeben" }]);
    expect(abrufVorschlaegeFuerProjekt(p, docs)).toEqual([]);
    expect(md5(JSON.stringify(p.lose))).toBe(vorher);
    expect((await losStand()).ln[0].status).toBe("Bezahlt");
  });
});
