// JUMEAU-2 (25.12.2026, ZWILLING-AGIT 3) — deux rappels sans fenêtre ouverte (20261224021500), comparés aux déclencheurs, brouillons et mots de l'app. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, hilfen, lies, KONTEN } from "./_welt.js";

const M = vi.hoisted(() => ({ verw: {}, sd: {}, glocken: [], anf: [] }));
vi.mock("../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: { uebersicht: async () => M.verw } }));
vi.mock("../../modules/notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => M.glocken } }));
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), sGet: async (k, d) => (k === "app:stammdaten" ? M.sd : d) }));
vi.mock("../../modules/anforderungen/anforderungen.js", async (o) => ({ ...(await o()), anforderungenRepository: { lesen: async () => M.anf } }));
import { VERW_VERWALTUNG_DOK_GESTEN, VERW_VERWALTUNG_DOK_AUSLOESER } from "../../lib/vernetzung/wirkung/verwVerwaltungDok.js";
import { PLAN_GESTEN, PLAN_AUSLOESER } from "../../lib/vernetzung/wirkung/plan.js";
import { sammelGlocke } from "../../modules/verwaltung/anforderungSammeln.js";

const N = "20261224021500_zwilling_server_rappel_1225", DOK = "vw.nachweisAblauf.dokumentAnfordern", ANF = "pl.anforderungen.anforderungStellen.anforderungErinnern", K = "vernetzung:server_rappel_1225";
const T0 = "2027-03-09T09:00:00Z", T23 = "2027-03-10T08:45:00Z", T25 = "2027-03-10T10:00:00Z", NACHT = "2027-03-09T22:00:00Z";
const typ = (id, x = {}) => ({ id, name: `Schein ${id}`, kategorie: "schein", warnungTage: [30, 7], ...x }), dok = (id, ma, t, bis, x = {}) => ({ id, mitarbeiterId: ma, typId: t, ablaufAm: bis, createdAt: "2027-01-01T08:00:00Z", ...x });
const VERW = () => ({ dokumentTypen: [typ("t1"), typ("t2"), typ("tm", { name: "Eignung geheim", kategorie: "medizinisch" }), typ("tx", { deletedAt: "2027-01-01" }), typ("t3", { warnungTage: undefined })],
  maDokumente: [dok("d1", "p1", "t1", "2027-03-14"), dok("d2", "p1", "t2", "2027-03-01"), dok("d3", "p1", "tm", "2027-03-20"), dok("d4", "p2", "t1", "2027-03-30"), dok("d5", "p2", "t2", "2027-09-30"), dok("d6", "p3", "t1", "2027-03-14"),
    dok("d7", "p4", "t1", "2027-03-14"), dok("d8", "p2", "t3", "2027-03-02"), dok("d9", "p2", "t3", "2027-04-01"), dok("d10", "p2", "tx", "2027-03-01"), dok("d11", "p2", "tm", "2027-03-01", { deletedAt: "2027-02-01" }), dok("d12", "p2", "t2", "")] });
const SD = { mitarbeiter: [{ id: "p1" }, { id: "p2", aktiv: true }, { id: "p3", aktiv: false }, { id: "p4", austritt: "2027-03-08" }] };
let db, h, konto;
const lauf = async (t) => (await h.q("select public.zwilling_server_rappel($1::timestamptz) r", [t]))[0].r, zeilen = () => h.q("select schluessel, geste, ablauf, schritt, entwurf, stufe, status, ergebnis from public.zwilling_auftraege order by schluessel collate \"C\"");
const glocken = (t = "dokument_angefordert") => h.q("select quelle_id, an, titel, text, daten, ziel, prioritaet::text p from public.notifications where typ = $1 and zurueckgezogen_am is null order by quelle_id collate \"C\"", [t]);
const stufe = async (n) => { for (const a of ["D4.verwaltung.nachweisAblauf", "D4.anforderungen.anforderungStellen"]) await h.q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [a, n]); };
const stellen = async (n = 4) => {
  await h.server(); M.verw = VERW(); M.sd = SD; M.glocken = []; M.anf = [];
  for (const t of ["zwilling_auftraege", "team_anforderung_verlauf", "team_anforderung_empfaenger", "team_anforderung"]) await h.q(`delete from public.${t}`);
  await h.q("select set_config('josan.intern', 'on', false)"); await h.q("delete from public.notifications where typ in ('dokument_angefordert', 'team_anforderung')"); await h.q("select set_config('josan.intern', '', false)");
  await h.q("delete from public.event_log where akteur_name = 'Zwilling'"); await h.kvSetzen("state:verwaltung", M.verw); await h.kvSetzen("app:stammdaten", SD); await stufe(n);
};
const anforderung = async (id, frist, stati) => {
  await h.q("insert into public.team_anforderung (id, typ, von, frist) values ($1, 'checkliste', $2, $3)", [id, KONTEN.find((k) => k.drole === "master").id, frist]);
  for (const [p, st] of stati) await h.q("insert into public.team_anforderung_empfaenger (anforderung_id, profil, status) values ($1, $2, $3)", [id, p, st]);
  M.anf.push({ id, typ: "checkliste", frist, gesamt: stati.length, erledigt: stati.filter((x) => x[1] === "erledigt").length, ueberfaellig: stati.filter((x) => x[1] === "offen" && Date.parse(frist) <= Date.parse(T0)).length });
};
beforeAll(async () => {
  db = await welt(); h = hilfen(db); await h.server();
  for (const f of ["20261223147000_abwesenheit_abgleich_server_1223", N]) await db.exec(lies(`supabase/migrations/${f}.sql`));
  await h.schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:wirkung_verw_1217": "an", "vernetzung:wirkung_plan_1217": "an", "vernetzung:kette_1217": "an", "zwilling:plafonds_1223": "an" });
  konto = (await h.q("select id from public.profiles where role = 'mitarbeiter' order by id limit 2")).map((x) => x.id);
  await h.q("select set_config('josan.intern', 'on', false)"); await h.q("update public.profiles set mitarbeiter_id = 'p1', aktiv = true where id = $1", [konto[0]]); if (konto[1]) await h.q("update public.profiles set mitarbeiter_id = 'p2', aktiv = true where id = $1", [konto[1]]); await h.q("select set_config('josan.intern', '', false)");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("20261224021500 : deux rappels au serveur", () => {
  it("clé absente ou nuit : rien", async () => {
    await stellen(); expect(await lauf(T0)).toEqual({ lauf: "aus" }); await h.schalter({ [K]: "an" });
    expect(await lauf(NACHT)).toEqual({ lauf: "nacht" }); expect(await zeilen()).toEqual([]);
  }, 60000);
  it("mêmes faits, mêmes clés, mêmes brouillons, même niveau que l'app", async () => {
    await stellen(); await anforderung("anf-1", "2027-03-08T10:00:00Z", [[konto[0], "offen"]]); await anforderung("anf-2", "2027-02-20T10:00:00Z", [[konto[0], "offen"]]); await anforderung("anf-3", "2027-03-08T10:00:00Z", [[konto[0], "erledigt"]]); await anforderung("anf-4", "2027-03-20T10:00:00Z", [[konto[0], "offen"]]);
    const soll = [];
    for (const [id, G, A] of [[DOK, VERW_VERWALTUNG_DOK_GESTEN, VERW_VERWALTUNG_DOK_AUSLOESER], [ANF, PLAN_GESTEN, PLAN_AUSLOESER]]) for (const f of await A.find((a) => a.id === id).finden(new Map(), new Date(T0))) {
      const g = G.find((x) => x.id === id); soll.push({ schluessel: f.schluessel, geste: id, ablauf: g.ablauf, schritt: g.schritt, entwurf: g.entwurf(f.ctx), stufe: id === ANF && f.ctx.seitTage > 7 ? 3 : 4 }); }
    const r = await lauf(T0), ist = await zeilen(); expect(r).toMatchObject({ lauf: "gelaufen", neu: soll.length, ausgefuehrt: 0, fehler: 0 }); expect(r.unlesbar).toBeUndefined();
    expect(ist.map((x) => ({ schluessel: x.schluessel, geste: x.geste, ablauf: x.ablauf, schritt: x.schritt, entwurf: x.entwurf, stufe: x.stufe }))).toEqual(soll.sort((a, b) => (a.schluessel < b.schluessel ? -1 : 1)));
    expect(ist.filter((x) => x.geste === DOK).map((x) => x.schluessel)).toEqual(["d1:7", "d2:abgelaufen", "d3:30", "d4:30", "d9:30"].map((x) => `vw.dokumentAnfordern:${x}`)); expect(await glocken()).toEqual([]);
  }, 60000);
  it("après 24 h : une cloche pour trois papiers, mots de l'app, le médical jamais nommé ; un second passage ne refait rien", async () => {
    await stellen(); const nurP1 = VERW(); nurP1.maDokumente = nurP1.maDokumente.slice(0, 3); await h.kvSetzen("state:verwaltung", nurP1); await lauf(T0); expect((await lauf(T23)).ausgefuehrt).toBe(0);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 3, fehler: 0, neu: 0 }); const g = await glocken(); expect(g).toHaveLength(1);
    const t = new Map(nurP1.dokumentTypen.map((x) => [x.id, x])), app = sammelGlocke("p1", [{ typ: "t1", dok: "d1", bis: "2027-03-14" }, { typ: "t2", dok: "d2", bis: "2027-03-01" }, { typ: "tm", dok: "d3", bis: "2027-03-20" }], (x) => t.get(x));
    expect(g[0]).toEqual({ quelle_id: app.id, an: app.an, titel: app.titel, text: app.text, daten: { stuecke: app.stuecke }, ziel: app.ziel, p: app.prioritaet }); expect(g[0].text).not.toContain("geheim");
    expect((await h.q("select count(*)::int n from public.event_log where akteur_name = 'Zwilling'"))[0].n).toBe(3); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, neu: 0 }); expect(await glocken()).toHaveLength(1);
  }, 60000);
  it("papier déjà là : rien ne part, l'ordre le note ; Einspruch, appareil en cours, niveau baissé, Stopp : rien", async () => {
    await stellen(); const eins = VERW(); eins.maDokumente = eins.maDokumente.slice(0, 1); await h.kvSetzen("state:verwaltung", eins); await lauf(T0);
    const geheilt = structuredClone(eins); geheilt.maDokumente.push(dok("neu", "p1", "t1", "2029-01-01")); await h.kvSetzen("state:verwaltung", geheilt);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, fakt_weg: 1 }); expect((await zeilen())[0]).toMatchObject({ status: "faellig", ergebnis: { fakt_fehlt_seit: expect.any(String) } }); expect(await glocken()).toEqual([]);
    await h.kvSetzen("state:verwaltung", eins); await stufe(2); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, wartet: 1 }); await stufe(4);
    await h.q("update public.zwilling_auftraege set reserviert_mal = 1"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, wartet: 1 }); await h.q("update public.zwilling_auftraege set reserviert_mal = 0");
    await h.schalter({ "planspiel:pupitre_stopp_1217": "an" }); await h.q("insert into public.zwilling_bereich_stopp (domaene) values ('verw')"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, neu: 0 }); await h.q("delete from public.zwilling_bereich_stopp");
    await h.q("update public.zwilling_auftraege set status = 'einspruch'"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, neu: 0 }); expect(await glocken()).toEqual([]);
    await h.q("update public.zwilling_auftraege set status = 'faellig'"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 1 }); const g = await glocken(); expect(g[0]).toMatchObject({ quelle_id: "dokument-angefordert:p1:t1", text: "Schein t1 — Die Verwaltung erwartet ein Dokument — bitte in deiner Personalakte hochladen." });
    expect((await zeilen())[0]).toMatchObject({ status: "ausgefuehrt", ergebnis: { ma: "p1", typ: "t1", neu: true } });
  }, 60000);
  it("personne sans compte : l'ordre le dit, les autres passent", async () => {
    await stellen(); const v = VERW(); v.maDokumente = [dok("d1", "p1", "t1", "2027-03-14"), dok("dz", "p9", "t1", "2027-03-14")]; await h.kvSetzen("state:verwaltung", v); await h.kvSetzen("app:stammdaten", { mitarbeiter: [{ id: "p1" }, { id: "p9" }] });
    await lauf(T0); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 1, fehler: 1 }); expect((await zeilen()).find((x) => x.entwurf.ma === "p9")).toMatchObject({ status: "fehler", ergebnis: { text: "Diese Person hat kein Konto in der App" } });
  }, 60000);
  it("demande en retard : rappel à qui n'a pas répondu, une fois ; au-delà de sept jours une personne décide", async () => {
    await stellen(); await h.kvSetzen("state:verwaltung", {}); await anforderung("anf-1", "2027-03-08T10:00:00Z", [[konto[0], "offen"]]); await anforderung("anf-2", "2027-02-20T10:00:00Z", [[konto[0], "offen"]]); await lauf(T0);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 1, fehler: 0 }); const g = await glocken("team_anforderung"); expect(g).toHaveLength(1); expect(g[0]).toMatchObject({ titel: "Frist abgelaufen", quelle_id: `anf:anf-1:e1:${konto[0]}` });
    expect(await h.q("select anforderung_id, profil, aktion, zahl from public.team_anforderung_verlauf")).toEqual([{ anforderung_id: "anf-1", profil: null, aktion: "erinnert", zahl: 1 }]); expect((await zeilen()).filter((x) => x.entwurf.anforderung === "anf-2").every((x) => x.status === "wartet_ja")).toBe(true);
  }, 60000);
  it("une source illisible se nomme ; aucun compte ne peut appeler ; rejouable ; l'inverse enlève tout", async () => {
    await stellen(); await h.q("update public.app_state set value = '[]' where key = 'state:verwaltung'"); await anforderung("anf-1", "2027-03-08T10:00:00Z", [[konto[0], "offen"]]); const r = await lauf(T0); expect(r.neu).toBe(1); expect(Object.keys(r.unlesbar)).toEqual([DOK]);
    await h.als("master"); await expect(lauf(T0)).rejects.toThrow(/permission denied/); await h.server(); await db.exec(lies(`supabase/migrations/${N}.sql`)); await db.exec("begin"); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
    expect((await h.q("select count(*)::int n from pg_proc where proname like 'zwilling_rappel_%' or proname = 'zwilling_server_rappel'"))[0].n).toBe(0); await db.exec("rollback");
  }, 60000);
});
