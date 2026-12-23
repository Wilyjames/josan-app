// C2-STUFE4 lot 1 — absence contre Schicht bestätigt : le SERVEUR (20261223147000) contre la règle de l'APP (absenz.js), cas par cas.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, hilfen, lies } from "./_welt.js";
import { emptyBlock, packWeek, unpackWeek, buildAbsences, isAbsent } from "../../lib/woche.js";
import { weekEinsaetzeOhnePaie, schnappschuss, fingerprint, sKey } from "../../lib/schichtKern.js";
import { wochenStatus } from "../../modules/bestaetigung/logic.js";
import { abwesenheitsKonflikte, abwesenheitGrundFuer, abwesenheitFallText, abwesenheitNotif, abwesenheitMaNotif } from "../../modules/bestaetigung/absenz.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const { CLES } = vi.hoisted(() => ({ CLES: { "abwesenheit:kollision_zukunft_abgelehnt": "an", "ma:homonym_kein_namensrueckfall": "an" } }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => CLES[k] === "an" }));

const NAME = "20261223147000_abwesenheit_abgleich_server_1223";
const SAMMEL = "20261223147200_abwesenheit_abgleich_sammelglocke_1223";
const TAG = "08.03-14.03.27", JETZT = "2027-03-09T09:00:00Z";   // mardi 10:00 à Berlin
const iso = (d) => `2027-03-${String(8 + d).padStart(2, "0")}`;
// une personne par ligne ; le jour est la colonne posée. [clé du cas, jour, réglages]
const FAELLE = [
  ["zukunft", 3, {}], ["heute-spaeter", 1, { uhr: "18:00-23:00" }], ["heute-begonnen", 1, {}], ["vergangen", 0, {}],
  ["urlaub", 4, { typ: "urlaub", art: "Urlaub" }], ["krank", 4, { typ: "krank" }], ["antrag-offen", 3, { status: "beantragt" }],
  ["verf-nein", 3, { typ: null, verf: "nein" }], ["verf-ja", 3, { typ: null, verf: "ja" }], ["anwesend", 3, { typ: null }],
  ["schon-abgelehnt", 3, { st: "abgelehnt" }], ["offen", 3, { st: null }], ["storniert", 3, { status6: "Storniert" }],
  ["bst-geaendert", 3, { snapB: "Anderer Ort" }], ["uhr-geaendert", 3, { snapU: "05:00-13:00" }], ["ohne-version", 3, { ohneV: true }],
  ["kein-konto-name", 3, { ohneId: true }], ["anderer-ma", 3, { antragId: "ma-fremd" }], ["fall-zu", 3, { fall: "erledigt" }],
  ["nicht-durchgefuehrt", 1, { uhr: "18:00-23:00", durch: "nicht_durchgefuehrt" }], ["geloescht", 3, { deletedAt: "2027-03-01" }],
  ["funktion-anders", 3, { snapF: "200 ARB" }],
];
let db, h, woche, conf2, antraege, verf, durch, faelleVor, ma;

const bauen = () => {
  const w = { tag: TAG, monday: new Date(2027, 2, 8).toISOString(), blocks: [] };
  ma = []; antraege = []; verf = {}; durch = {}; faelleVor = []; conf2 = {};
  FAELLE.forEach(([k, d, o], i) => {
    const b = emptyBlock(), name = `Person ${String.fromCharCode(65 + i)} Erfunden`, id = `st4-${k}`;
    b.titles[d] = `Baustelle ${k}`;
    Object.assign(b.days[d], { uhrzeit: o.uhr || "07:00-15:00", kunde: "Kunde Test", tp: `Tor  ${i}`, status: o.status6 || "" });
    const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, t) => (t === d ? { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "", maId: o.ohneId ? "" : id } : leer())) }];
    w.blocks.push(b);
    ma.push({ id, name });
    if (o.typ !== null) antraege.push({ id: `an-${k}`, typ: o.typ || "abwesend", art: o.art || "", status: o.status || "genehmigt", name,
      mitarbeiterId: o.antragId || id, von: iso(d), bis: iso(d), deletedAt: o.deletedAt || null });
    if (o.antragId) antraege[antraege.length - 1].name = "Jemand Anders";
    if (o.verf) verf[id] = { [iso(d)]: o.verf };
    if (o.durch) durch[`${TAG}_${name.toLowerCase()}`] = { schichten: { [`b${i}:t${d}:p0`]: { st: o.durch } } };
    if (o.fall) faelleVor.push({ id: `f-${k}`, tag: TAG, name, schichtKey: `b${i}:t${d}:p0`, day: d, status: o.fall, quelle: "abwesenheit", beschreibung: "…", created_at: "2027-03-01T08:00:00.000Z" });
  });
  woche = unpackWeek(JSON.parse(JSON.stringify(packWeek(w))));
  for (const e of weekEinsaetzeOhnePaie(woche)) {
    const o = FAELLE[e.block][2]; if (o.st === null) continue;
    const snap = { ...schnappschuss(e, woche.monday) };
    if (o.snapB) snap.b = o.snapB; if (o.snapU) snap.u = o.snapU; if (o.snapF) snap.f = o.snapF;
    const st = o.st || "bestaetigt";
    conf2[`${TAG}_${e.name.toLowerCase()}`] = { name: e.name, ts: "2027-03-01T08:00:00.000Z", schichten: {
      [sKey(e)]: { st, ts: "2027-03-01T08:00:00.000Z", quelle: "app", ...(o.ohneV ? {} : { v: fingerprint(snap), snap }) } } };
  }
};
const app = () => {   // ce que l'app trouverait si quelqu'un ouvrait la semaine
  const abs = buildAbsences(antraege);
  const ist = (name, id, t) => isAbsent(abs, name, new Date(t + "T12:00:00")) || (verf[id] && verf[id][t] === "nein" ? "nicht verfügbar" : null);
  return abwesenheitsKonflikte(woche, wochenStatus(woche, {}, conf2), ist, (n) => ma.find((m) => m.name === n)?.id);
};
const falleVon = (l) => l.map((x) => FAELLE[Number(/^b(\d+)/.exec(x.schichtKey || x)[1])][0]).sort();
const stellen = async () => {
  bauen(); await h.server();
  await h.q("delete from public.notifications");
  for (const m of ma) await h.q("insert into public.mitarbeiter (name, source_key, aktiv) values ($1, $2, true) on conflict do nothing", [m.name, m.id]);
  await h.kvSetzen("plan:week:" + TAG, packWeek(woche));
  for (const [k, w] of [["state:conf2", conf2], ["state:antraege", antraege], ["state:verf", verf], ["state:durchfuehrung", durch], ["state:planungsfaelle", faelleVor]]) await h.kvSetzen(k, w);
  await h.als("master");
  const r = (await h.q("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [TAG, JSON.stringify(packWeek(woche))]))[0].r;
  await h.server(); return r;
};
const ticken = async (t = JETZT) => (await h.q("select public.abwesenheit_abgleich_ticken($1::timestamptz) r", [t]))[0].r;

beforeAll(async () => {
  schalterLeserSetzen(() => CLES);
  db = await welt(); h = hilfen(db); await h.server();
  if (!(await h.q("select to_regprocedure('public.abwesenheit_abgleich_ticken(timestamptz)') f"))[0].f) await db.exec(lies(`supabase/migrations/${NAME}.sql`));
  await db.exec(lies(`supabase/migrations/${SAMMEL}.sql`));
  await h.schalter(CLES);
}, 900000);
afterAll(async () => { schalterLeserSetzen(null); await db?.close(); });

describe("20261223147000 : l'Abgleich au serveur", () => {
  it("clé absente : rien n'est écrit", async () => {
    expect(await stellen()).toMatchObject({ ok: true });
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await h.kv("state:conf2")).toEqual(conf2);
  }, 120000);

  it("clé an : exactement les cas de l'app, moins ceux laissés exprès à l'app", async () => {
    await stellen(); await h.schalter({ "abwesenheit:abgleich_server_1223": "an" });
    const ausApp = app(), r = await ticken();
    const c = await h.kv("state:conf2"), f = await h.kv("state:planungsfaelle");
    const neu = f.filter((x) => !faelleVor.some((y) => y.id === x.id));
    const nurApp = ["heute-begonnen", "vergangen", "fall-zu", "nicht-durchgefuehrt"].sort();
    expect(falleVon(ausApp).filter((k) => !falleVon(neu).includes(k))).toEqual(nurApp);
    expect(falleVon(neu).filter((k) => !falleVon(ausApp).includes(k))).toEqual([]);   // jamais plus que l'app
    expect(falleVon(neu)).toEqual(["zukunft", "heute-spaeter", "urlaub", "krank", "verf-nein", "uhr-geaendert", "ohne-version", "kein-konto-name"].sort());
    expect(r).toMatchObject({ lauf: "gelaufen", abgeglichen: neu.length, unsicher: 1, schon_behandelt: 1, monat_zu: 0 });
    // mêmes textes que l'app (« Krank » excepté : écrit « Abwesend »)
    const jeSk = new Map(ausApp.map((k) => [k.schichtKey, k]));
    for (const x of neu) {
      const k = { ...jeSk.get(x.schichtKey) }; if (k.grund === "Krank") k.grund = "Abwesend";
      const st = k.tagIso > "2027-03-09" ? "abgelehnt" : "pendeln";
      const e = c[`${TAG}_${x.name.toLowerCase()}`].schichten[x.schichtKey];
      expect(e).toEqual({ st, ts: "2027-03-09T09:00:00.000Z", quelle: "app", grund: abwesenheitGrundFuer(k, st) });
      expect(x).toMatchObject({ tag: TAG, name: k.name, day: k.day, status: "offen", quelle: "abwesenheit", beschreibung: abwesenheitFallText(k, st) });
    }
    // une seule cloche pour la Einsatzleitung, qui nomme les huit
    const n = await h.q("select distinct quelle_id, titel, text from public.notifications where an = 'dispo:einsatzleiter' and typ = 'abwesenheit_konflikt' and zurueckgezogen_am is null");
    expect(n).toHaveLength(1); expect(n[0]).toMatchObject({ quelle_id: "abwesenheit-konflikt:tag:2027-03-09", titel: "8 Abwesenheiten kollidieren mit Zuweisungen" });
    for (const x of neu) expect(n[0].text).toContain(x.name);
    // tout le reste de conf2 : intact
    const unberuehrt = Object.keys(conf2).filter((k) => !neu.some((x) => k === `${TAG}_${x.name.toLowerCase()}`));
    for (const k of unberuehrt) expect(c[k]).toEqual(conf2[k]);
    expect(JSON.stringify([f, c])).not.toMatch(/\(Krank\)/);
    const v = await h.q("select akteur, akteur_name, vorher, nachher, payload from public.event_log where aktion = 'abwesenheit_abgeglichen'");
    expect(v).toHaveLength(1);
    expect(v[0]).toMatchObject({ akteur: null, akteur_name: "System", vorher: "bestaetigt", nachher: "abgelehnt+pendeln", payload: { anzahl: neu.length, quelle: "server" } });
  }, 120000);

  it("une seule fois par fait ; la reconfirmation d'un humain et le cas clos restent", async () => {
    const f1 = await h.kv("state:planungsfaelle");
    expect((await ticken("2027-03-09T09:15:00Z")).abgeglichen).toBe(0);
    await h.kvSetzen("state:planungsfaelle", f1.map((x) => ({ ...x, status: "erledigt" })));
    await h.kvSetzen("state:conf2", conf2);   // la Einsatzplanung a tout reconfirmé
    expect((await ticken("2027-03-09T09:30:00Z")).abgeglichen).toBe(0);
    expect(await h.kv("state:conf2")).toEqual(conf2);
  }, 120000);

  it("la cloche du Mitarbeiter porte le texte de l'app", async () => {
    await stellen();
    const [k] = app().filter((x) => FAELLE[Number(/^b(\d+)/.exec(x.schichtKey)[1])][0] === "zukunft");
    const konto = (await h.q("select id from public.profiles where role = 'mitarbeiter' limit 1"))[0].id;
    const vor = (await h.q("select mitarbeiter_id m from public.profiles where id = $1", [konto]))[0].m;
    await h.q("update public.profiles set mitarbeiter_id = $1 where id = $2", [k.maId, konto]);
    await ticken();
    const soll = abwesenheitMaNotif(k);
    expect(await h.q("select titel, text, ziel from public.notifications where quelle_id = $1", [soll.id])).toEqual([{ titel: soll.titel, text: soll.text, ziel: soll.ziel }]);
    await h.q("update public.profiles set mitarbeiter_id = $1 where id = $2", [vor, konto]);
  }, 120000);

  it("un conflit : la cloche de l'app ; deux autres le même jour : une seule cloche ", async () => {
    await stellen(); const konto = (await h.q("select id, mitarbeiter_id m from public.profiles where role = 'mitarbeiter' limit 1"))[0], id = "st4-zukunft";
    await h.q("update public.profiles set mitarbeiter_id = $1 where id = $2", [id, konto.id]);
    const glocken = () => h.q("select distinct an, quelle_id, titel, text from public.notifications where typ = 'abwesenheit_konflikt' and zurueckgezogen_am is null order by an, quelle_id");
    const einer = app().find((k) => k.maId === id);
    await h.kvSetzen("state:conf2", { [`${TAG}_${einer.name.toLowerCase()}`]: conf2[`${TAG}_${einer.name.toLowerCase()}`] });
    expect((await ticken()).abgeglichen).toBe(1); const d = abwesenheitNotif(einer, "abgelehnt"), m = abwesenheitMaNotif(einer);
    expect(await glocken()).toEqual([{ an: "dispo:einsatzleiter", quelle_id: `abwesenheit-konflikt:${TAG}:${einer.schichtKey}`, titel: d.titel, text: d.text }, { an: "ma:" + id, quelle_id: m.id, titel: m.titel, text: m.text }]);
    // deux autres Schichten de la MÊME personne : la case de deux collègues lui est donnée
    const w = packWeek(woche); const c = await h.kv("state:conf2"); const eigene = app().filter((k) => k.schichtKey !== einer.schichtKey && k.tagIso > "2027-03-09").slice(0, 2);
    for (const k of eigene) { const [, b, t] = /^b(\d+):t(\d+)/.exec(k.schichtKey); w.blocks[b].p[0][t][1] = einer.name; w.blocks[b].p[0][t][4] = id;
      c[`${TAG}_${einer.name.toLowerCase()}`].schichten[k.schichtKey] = conf2[`${TAG}_${k.name.toLowerCase()}`].schichten[k.schichtKey];
      antraege.push({ id: "x" + b, typ: "abwesend", status: "genehmigt", name: einer.name, mitarbeiterId: id, von: k.tagIso, bis: k.tagIso }); }
    await h.als("master"); const gelesen = (await h.q("select public.plan_woche_lesen($1) r", [TAG]))[0].r.gelesen;
    expect((await h.q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [TAG, JSON.stringify(w), JSON.stringify(gelesen)]))[0].r).toMatchObject({ ok: true }); await h.server();
    await h.kvSetzen("state:conf2", c); await h.kvSetzen("state:antraege", antraege);
    expect((await ticken("2027-03-09T10:00:00Z")).abgeglichen).toBe(2); const g = await glocken();
    expect(g.map((x) => [x.an, x.quelle_id, x.titel])).toEqual([["dispo:einsatzleiter", "abwesenheit-konflikt:tag:2027-03-09", "3 Abwesenheiten kollidieren mit Zuweisungen"],
      ["ma:" + id, `abwesenheit-konflikt-ma:tag:2027-03-09:${id}`, "3 Konflikte mit deiner Abwesenheit"]]);
    expect((g[1].text.match(/\d\d\.\d\d\.\d{4}/g) || [])).toHaveLength(3);
    await h.q("update public.profiles set mitarbeiter_id = $1 where id = $2", [konto.m, konto.id]);
  }, 120000);

  it("nuit, Stopp du Bereich, magasin illisible, mois clos : rien n'est écrit", async () => {
    await stellen();
    expect(await ticken("2027-03-09T01:00:00Z")).toEqual({ lauf: "nacht" });
    await h.schalter({ "planspiel:pupitre_stopp_1217": "an" });
    await h.q("insert into public.zwilling_bereich_stopp (domaene) values ('plan')");
    expect(await ticken()).toEqual({ lauf: "stopp" });
    await h.q("delete from public.zwilling_bereich_stopp");
    await h.kvSetzen("state:monatsabschluss", []);
    expect((await ticken()).lauf).toBe("quelle_unlesbar");
    await h.kvSetzen("state:monatsabschluss", { "2027-03": { status: "geschlossen" } });
    const r = await ticken(); expect(r.abgeglichen).toBe(0); expect(r.monat_zu).toBeGreaterThan(0);
    await h.kvSetzen("state:monatsabschluss", {});
    expect(await h.kv("state:conf2")).toEqual(conf2);
  }, 120000);

  it("aucun compte ne peut l'appeler ; rejouable ; l'inverse enlève tout", async () => {
    for (const d of ["master", "mitarbeiter"]) { await h.als(d); await expect(ticken()).rejects.toThrow(/permission denied/); await h.server(); }
    await db.exec(lies(`supabase/migrations/${SAMMEL}.sql`));
    await db.exec("begin");
    const corps = async () => (await h.q("select prosrc from pg_proc where proname = 'abwesenheit_abgleich_ticken'"))[0].prosrc;
    await db.exec(lies(`supabase/rollback/${SAMMEL}_inverse.sql`)); const zurueck = await corps(); await db.exec(lies(`supabase/migrations/${NAME}.sql`)); expect(await corps()).toBe(zurueck);
    await db.exec(lies("supabase/rollback/20261223147100_stufe4_server_lauf_1223_inverse.sql"));   // 147100 bâtit sur 147000 : elle part d'abord
    await db.exec(lies(`supabase/rollback/${NAME}_inverse.sql`));
    expect((await h.q("select count(*)::int n from pg_proc where proname like 'abwesenheit_abgleich_%' or proname like 'stufe4_%'"))[0].n).toBe(0);
    await db.exec("rollback");
  }, 120000);
});
