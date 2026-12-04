// ============================================================
//  M10-C1 (04.12.2026) — BANC PGlite DU CIRCUIT SERVEUR ENTIER D'UN PROJET OFFENBACH (données inventées).
//  plan → LN préparé au modèle InfraGO Büro → correction → signature bureau → Freigabe → numéro F-AAAA-NNNN
//  → mise en file de l'e-mail (Graph SIMULÉ) → Verlauf → effets sur Nachtrag-Tracker et LV & Lose.
//  Monde et gestes : ./offenbach-circuit-1204-pglite-welt.js (aucun code applicatif modifié).
//  Une étape qui MANQUE ou CASSE est un cas « DEFAUT C1-n » : écrit avec `defaut` (= it.fails) pour que la suite reste
//  lisible ; C1_ROUGE=1 les joue en `it` ordinaire → ROUGES (preuve). Quand C5 corrige, le cas `defaut` devient rouge :
//  il faut alors le passer en `it`. Défauts décrits dans /home/user/rapports/C/DEFAUTS.md.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import * as W from "./offenbach-circuit-1204-pglite-welt.js";
import { unpackWeek } from "../../lib/woche.js";
import { gehoertZuBueroProjekt, bueroFreigabeRefus, lnwVarianteFuerDokument } from "../../modules/ln/projektBuero.js";
import { gabaritFuerDokument } from "../../lib/dokument/gabarite.js";
import { korrekturPruefen } from "../../lib/dokument/korrektur.js";
import * as K from "../../../supabase/functions/ln-mail/kern.js";
import { lnMailBetreff, lnNummerParse } from "../../modules/ln/lnNummerKern.js";
import { modellStand, modellProjekt } from "../../modules/projekte/nachtragModell.js";

const defaut = process.env.C1_ROUGE ? it : it.fails;
const normVariante = (d) => d;   // la Freigabe de ⑬ part de la fiche née, telle quelle (variante du gabarit non figée : pas de signature)
const LN_ID = "dok-c1-ln1";
let db, q;
const S = {};   // l'état qui court d'une étape à la suivante (l'ordre des cas EST le circuit)

beforeAll(async () => { db = await W.weltAufbauen(); q = W.dienst(db); }, 900000);
afterAll(async () => { await db?.close(); });

describe("Offenbach · circuit serveur entier (PGlite, données inventées)", () => {
  it("① projet : seule la Leitung pose ln_modus / lettre / Nachtrag-Modell ; 1 Los de 17 positions", async () => {
    const pm = await W.projektAendern(db, "projektmanager", () => W.projektEintrag());
    expect(pm).toMatchObject({ ok: false, code: "42501" });
    expect(await W.projektAendern(db, "chefin", () => W.projektEintrag())).toMatchObject({ ok: true });
    // sans lettre, aucun numéro ne se tire (état prod au 04.12 : lettres non saisies)
    const ohne = await W.alsProfil(db, "einsatzleiter", async (x) => (await x("select public.ln_nummer_ziehen($1, 2026) n", [W.PROJEKT_ID]))[0].n);
    expect(ohne).toMatchObject({ ok: false, code: "P0002" });
    expect(await W.projektAendern(db, "lnb", (p) => ({ ...p, ln_buchstabe: "F" }))).toMatchObject({ ok: false });
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, ln_buchstabe: "ff" }))).toMatchObject({ ok: false, code: "22023" });
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, ln_buchstabe: "F" }))).toMatchObject({ ok: true });
    expect(await W.projektAendern(db, "projektmanager", (p) => ({ ...p, nachtragModell: true }))).toMatchObject({ ok: false, code: "42501" });
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, nachtragModell: true }))).toMatchObject({ ok: true });
    const p = await W.projektLesen(db);
    expect(p).toMatchObject({ kunde: "Infrago", ln_modus: "infrago_buero", ln_buchstabe: "F", nachtragModell: true });
    expect(p.lose).toHaveLength(1);
    expect(p.lose[0].positionen).toHaveLength(17);
    expect(modellProjekt(p)).toBe(true);
  });

  it("② plan : l'Einsatzleitung écrit la KW 51 par la porte ; le Kasten appartient au projet Büro", async () => {
    const r = await W.planSchreiben(db);
    expect(r.ok).toBe(true);
    expect(r.r.ok).toBe(true);
    // AUS de schreib_zeile.plan_week (état du banc) : le serveur répond kv « client » et l'app écrit la clé plan:week elle-même
    if (r.r.kv === "client") expect(await W.kvSchreiben(db, "einsatzleiter", `plan:week:${W.WOCHE_TAG}`, W.wocheBauen())).toMatchObject({ ok: true });
    const kv = await W.kvLesen(db, `plan:week:${W.WOCHE_TAG}`);
    expect(kv).not.toBeNull();
    const block = unpackWeek(kv.value).blocks[0];
    expect(gehoertZuBueroProjekt(block, [await W.projektLesen(db)])).toBeTruthy();
    S.woche = kv.value;
  });

  it("③ LN préparé au modèle InfraGO Büro depuis le plan (planFolger), numéro F-2026-0001 tiré et journalisé", async () => {
    const p = await W.projektLesen(db);
    const { ab } = W.planAbleitenAusWoche(S.woche, [p]);
    expect(ab.buero).toBe(true);
    expect(ab.bueroProjekt.id).toBe(W.PROJEKT_ID);
    expect(ab.ln).toHaveLength(1);
    const v = ab.ln[0];
    expect(v.entwurf).toMatchObject({ vorlage: "LNW-INFRAGO", lnProjekt: W.PROJEKT_ID, lnSchicht: "06", zeitraum: { von: "2026-12-14", bis: "2026-12-16" } });
    const g = await W.lnGebaeren(db, { id: LN_ID, entwurf: v.entwurf });
    expect(g.ok).toBe(true);
    expect(g.nummer).toBe("F-2026-0001");
    expect(g.zuordnen).toMatchObject({ ok: true, r: true });
    const j = await q("select projekt_key, jahr, n, ln_id from public.ln_nummer_journal");
    expect(j).toEqual([{ projekt_key: W.PROJEKT_ID, jahr: 2026, n: 1, ln_id: LN_ID }]);
    const d = await W.dokLesen(db, LN_ID);
    expect(d).toMatchObject({ lnNummer: "F-2026-0001", lnProjekt: W.PROJEKT_ID, lnSchicht: "06", vorlage: "LNW-INFRAGO" });
    // le gabarit, comme l'écran LN le calcule pour une fiche (LnwTab.jsx:362) : variante Büro
    const gab = gabaritFuerDokument(d, { variante: lnwVarianteFuerDokument(d, [p]) });
    expect(gab.variante).toBe(W.LNW_VARIANTE_INFRAGO_BUERO);
    const lns = await q("select dok_id, nummer, freigegeben, projekt from public.ln_mail_lns('2026-12-14','2026-12-20')");
    expect(lns).toEqual([{ dok_id: LN_ID, nummer: "F-2026-0001", freigegeben: false, projekt: W.PROJEKT_ID }]);
    // le compteur ne revient jamais en arrière : le tirage suivant est 2
    const n2 = await W.alsProfil(db, "lnb", async (x) => (await x("select public.ln_nummer_ziehen($1, 2026) n", [W.PROJEKT_ID]))[0].n);
    expect(n2).toMatchObject({ ok: true, r: 2 });
    S.gab = gab; S.dok = d;
  });

  it("④ correction du LN-Manager (couche befund) rangée au serveur", async () => {
    const k = W.korrigieren(S.gab, S.dok);
    expect(k.refus).toBeUndefined();
    const r = await W.dokSetzen(db, "lnb", k.dokument);
    expect(r.ok).toBe(true);
    S.dok = await W.dokLesen(db, LN_ID);
    expect(JSON.stringify(S.dok)).toContain("9,5");
  });

  it("⑤ signature bureau : Freigabe refusée avant ; EL ne signe pas ; lnb signe ; plus de correction après", async () => {
    expect(bueroFreigabeRefus({ dokument: S.dok, gabarit: S.gab, projekt: await W.projektLesen(db) })).toMatchObject({ code: "unterschrift_vor_freigabe" });
    expect(W.bueroUnterschreiben(S.gab, S.dok, { person: { name: "P-EL", drole: "einsatzleiter" } }).refus).toMatchObject({ code: "nicht_zustaendig" });
    const s = W.bueroUnterschreiben(S.gab, S.dok);
    expect(s.refus).toBeUndefined();
    expect((await W.dokSetzen(db, "lnb", s.dokument)).ok).toBe(true);
    S.dok = await W.dokLesen(db, LN_ID);
    expect(S.dok.variante).toBe(W.LNW_VARIANTE_INFRAGO_BUERO);
    expect(S.dok.unterschriften.map((u) => u.zone)).toEqual([W.BUERO_ZONE_ID]);
    expect(korrekturPruefen(S.gab, S.dok)).toMatchObject({ code: "inhalt_unterschrieben" });
    expect(bueroFreigabeRefus({ dokument: S.dok, gabarit: S.gab, projekt: await W.projektLesen(db) })).toBeNull();
  });

  it("⑥ Freigabe avec le PDF contrôlé : la règle d'or du serveur voit le LN freigegeben", async () => {
    expect(await W.pdfAblegen(db, "lnb", "dokp-c1-1", "F-2026-0001.pdf")).toMatchObject({ ok: true });
    const f = W.freigabeEintragen(S.dok, { dateiId: "dokp-c1-1" });
    expect((await W.dokSetzen(db, "lnb", f)).ok).toBe(true);
    const lns = await q("select dok_id, version, nummer, freigegeben, datei_id, projekt, variante from public.ln_mail_lns('2026-12-14','2026-12-20')");
    expect(lns).toEqual([{ dok_id: LN_ID, version: 1, nummer: "F-2026-0001", freigegeben: true, datei_id: "dokp-c1-1", projekt: W.PROJEKT_ID, variante: "infrago_buero" }]);
  });

  it("⑦ Verlauf : la trace de la Freigabe entre au journal global (verlauf_anhaengen sous lnb)", async () => {
    const r = await W.alsProfil(db, "lnb", async (x) => (await x("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify([W.spur("ausgangsdokument_freigegeben", { id: LN_ID }, "LN F-2026-0001 freigegeben", 1)])]))[0].r);
    expect(r).toMatchObject({ ok: true, r: { neu: 1 } });
    const e = await q("select typ from public.event_log where payload::text like $1", [`%c1-ausgangsdokument_freigegeben-1%`]);
    expect(e.length).toBe(1);
  });

  it("⑧ e-mail : réglages Leitung + Testmail, la période KW 51, mise en file, Graph SIMULÉ, journal, idempotence", async () => {
    expect(await W.mailEinrichten(db)).toMatchObject({ ok: true });
    const ctx = await W.mailKontext(db);
    expect(ctx.projekt).toMatchObject({ key: W.PROJEKT_ID, einstellungen: { aktiv: true, zustaendig: "versand@example.com" } });
    const per = W.periodeKw51(ctx);
    expect(per).toMatchObject({ von: "2026-12-14", bis: "2026-12-20", kw: 51 });
    const lns = await W.mailLns(db, ctx, per);
    expect(lns).toMatchObject([{ id: LN_ID, nummer: "F-2026-0001", freigegeben: true, versand: null }]);
    const graph = W.fauxGraph();
    const r = await W.mailVersenden(db, { periode: per, lns, graph });
    expect(r.grund).toBeUndefined();
    expect(r.ok).toBe(true);
    expect(r.inDerSchlange).toMatchObject({ status: "laeuft", absender: "versand@example.com", empfaenger_anzahl: 1 });
    expect(graph.gesendet).toHaveLength(1);
    const m = graph.gesendet[0];
    expect(m.url).toBe("https://graph.microsoft.com/v1.0/users/versand%40example.com/sendMail");
    expect(m.body.message.subject).toContain("[LN F-2026-0001]");
    expect(m.body.message.toRecipients.map((t) => t.emailAddress.address)).toEqual(["bauueberwachung@example.com"]);
    expect((m.body.message.attachments || []).map((a) => a.name)).toEqual(r.anhaenge);
    expect(r.anhaenge).toHaveLength(1);
    expect(r.anhaenge[0]).toContain("F-2026-0001");
    const text = JSON.stringify(m.body.message);
    expect(text).not.toMatch(/P-Sakra|P-01|P-02|P-LN-Manager/);   // aucun nom de personne dans le message
    expect(text).toContain(W.TITEL);                                // message standard : {Baustelle}/{Projekt} rempli
    const jr = await q("select status, absender, empfaenger_anzahl, message_id, conversation_id from public.ln_mail_versand");
    expect(jr).toEqual([{ status: "gesendet", absender: "versand@example.com", empfaenger_anzahl: 1, message_id: "m-1", conversation_id: "conv-c1-1" }]);
    expect(await q("select dok_id, version from public.ln_mail_versand_ln")).toEqual([{ dok_id: LN_ID, version: 1 }]);
    // un second passage ne renvoie rien (une version = un envoi)
    const l2 = await W.mailLns(db, ctx, per);
    expect(l2[0].versand).toBe("gesendet");
    const r2 = await W.mailVersenden(db, { periode: per, lns: l2.filter((l) => l.freigegeben && !l.versand), graph });
    expect(r2.ok).toBe(false);
    expect(graph.gesendet).toHaveLength(1);
    S.ctx = ctx; S.per = per;
  });

  defaut("⑨ DEFAUT C1-D6 · Verlauf « LN per E-Mail versendet » : l'envoi laisse une trace au journal global (spéc. OF-2)", async () => {
    const e = await q("select typ, payload from public.event_log where payload::text ilike '%F-2026-0001%' and payload::text ilike '%versendet%'");
    expect(e.length).toBeGreaterThan(0);
  });

  defaut("⑩ DEFAUT C1-D1 · Tracker : le LN freigegeben/versendet F-2026-0001 apparaît dans le Los (LV & Lose)", async () => {
    const p = await W.projektLesen(db);
    const s = modellStand(p, { nachtraege: [], reg: [], zuordnung: {} }, { heute: "2026-12-21" });
    expect(s.lose[0].ln.map((l) => l.ln)).toContain("F-2026-0001");
  });

  it("⑪ Tracker / LV & Lose : saisie du LN au Los (chemin d'aujourd'hui), RE puis paiement → positions et budget", async () => {
    const vorher = modellStand(await W.projektLesen(db), { nachtraege: [], reg: [], zuordnung: {} }, { heute: "2026-12-21" }).lose[0];
    expect(vorher.ln).toEqual([]);
    expect(vorher.positionen).toHaveLength(17);
    const abruf = { ln: "F-2026-0001", datum: "2026-12-16", rechnungNr: "", mengen: { "01.01.0010": 24, "01.02.0010": 48 } };
    expect(await W.projektAendern(db, "lnb", (p) => ({ ...p, lose: p.lose.map((l) => ({ ...l, abrufe: [...l.abrufe, abruf] })) }))).toMatchObject({ ok: false });
    expect(await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((l) => ({ ...l, abrufe: [...l.abrufe, abruf] })) }))).toMatchObject({ ok: true });
    let l = modellStand(await W.projektLesen(db), { nachtraege: [], reg: [], zuordnung: {} }, { heute: "2026-12-21" }).lose[0];
    expect(l.ln).toMatchObject([{ ln: "F-2026-0001", status: "RE fehlt", wertNettoCt: 24 * 1000 + 48 * 1500 }]);
    // Rechnung (brutto = LN-Wert × 1,19) puis paiement de la DB
    const brutto = (24 * 10 + 48 * 15) * 1.19;
    await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((x) => ({ ...x, abrufe: x.abrufe.map((a) => ({ ...a, rechnungNr: "RE-C1-1", rechnungBrutto: brutto })) })) }));
    l = modellStand(await W.projektLesen(db), { nachtraege: [], reg: [], zuordnung: {} }, { heute: "2026-12-21" }).lose[0];
    expect(l.ln[0].status).toBe("RE offen");
    await W.projektAendern(db, "projektmanager", (p) => ({ ...p, lose: p.lose.map((x) => ({ ...x, abrufe: x.abrufe.map((a) => ({ ...a, bezahltAm: "2026-12-20" })) })) }));
    l = modellStand(await W.projektLesen(db), { nachtraege: [], reg: [], zuordnung: {} }, { heute: "2026-12-21" }).lose[0];
    expect(l.ln[0].status).toBe("Bezahlt");
    const pos = Object.fromEntries(l.positionen.map((x) => [x.nr, x]));
    expect(pos["01.01.0010"]).toMatchObject({ mengeBezahlt: 24, rest: 100 - 24 });
    expect(pos["01.02.0010"]).toMatchObject({ mengeBezahlt: 48, rest: 600 - 48 });
    expect(l.kpi.bezahltNettoCt ?? l.kpi.bezahltCt ?? null).not.toBe(0);
  });
  defaut("⑫ DEFAUT C1-D4 · message standard : {Baustelle} est rempli pour un projet Büro (le Kasten / le LN portent « BS ERF Nordkai »)", async () => {
    const ctx = await W.mailKontext(db);
    const v = K.versandVorbereiten({ projekt: ctx.projekt, global: { ...ctx.global, text: "Baustelle={Baustelle}|" }, absender: ctx.abs,
      lns: [{ id: LN_ID, version: 1, nummer: "F-2026-0001", freigegeben: true, datei_id: "dokp-c1-1", versand: null }], periode: S.per, firma: ctx.global.firma,
      nummer: { betreff: lnMailBetreff, parse: lnNummerParse } });
    expect(v.ok).toBe(true);
    expect(v.auftrag.text).not.toContain("Baustelle=|");
  });

  defaut("⑬ DEFAUT C1-D2 · règle d'or : le serveur refuse un LN Büro freigegeben SANS signature LN-Management", async () => {
    const { ab } = W.planAbleitenAusWoche(S.woche, [await W.projektLesen(db)]);
    const g = await W.lnGebaeren(db, { id: "dok-c1-ln2", entwurf: ab.ln[0].entwurf });
    expect(g.ok).toBe(true);
    expect(await W.pdfAblegen(db, "lnb", "dokp-c1-2", "ohne-unterschrift.pdf")).toMatchObject({ ok: true });
    const f = W.freigabeEintragen(normVariante(g.dok), { dateiId: "dokp-c1-2" });   // Freigabe posée sans passer par la garde client
    const s = await W.dokSetzen(db, "lnb", f);
    const lns = await q("select freigegeben from public.ln_mail_lns('2026-12-14','2026-12-20') where dok_id = 'dok-c1-ln2'");
    // attendu : refus à la porte (dokument_setzen) OU LN non envoyable (freigegeben = false)
    expect(s.ok === false || (lns[0] && lns[0].freigegeben === false)).toBe(true);
  });

  defaut("⑭ DEFAUT C1-D3 · un LN Büro né AVANT la lettre du projet reçoit son numéro quand la lettre est posée", async () => {
    const zweit = { ...W.projektEintrag(), id: "erf-c1-zweit", titel: "BS ERF Zweitkai", pnr: "E990000102", lose: [] };
    expect(await W.projektAendern(db, "chefin", () => zweit, zweit.id)).toMatchObject({ ok: true });
    const { ab } = W.planAbleitenAusWoche(S.woche, [await W.projektLesen(db)]);
    const entwurf = { ...ab.ln[0].entwurf, lnProjekt: zweit.id };
    const g = await W.lnGebaeren(db, { id: "dok-c1-ln3", entwurf, projektId: zweit.id });
    expect(g.ok).toBe(true);
    expect(g.zieh).toMatchObject({ ok: false, code: "P0002" });   // pas de lettre : pas de numéro (état des 4 projets prod au 04.12)
    expect(await W.projektAendern(db, "chefin", (p) => ({ ...p, ln_buchstabe: "Z" }), zweit.id)).toMatchObject({ ok: true });
    // l'app ne tire le numéro qu'à la naissance (LnwTab.jsx:341, planFolger.js:306 ; lnNummerNoetig sans appelant) : rien ne le rattrape
    expect((await W.dokLesen(db, "dok-c1-ln3")).lnNummer).toMatch(/^Z-2026-\d{4}$/);
  });
});
