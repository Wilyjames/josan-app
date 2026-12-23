// ============================================================
//  C2-PLAFONDS lot 4 (23.12.2026) — 20261223158300 et 158400 dans le monde PGlite (toutes les migrations) : le plafond du serveur, le fil, les
//  Baustellen, la relance, les deux Akten ; clé AUS, fait disparu juste avant d'écrire, droits, source illisible, inverses. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";
import { werkStundenZwischen } from "../../lib/antwortzeit.js";

const D = "20261223158300_plafonds_serveur_hoch_1223", N = "20261223158400_zwilling_fenster_serveur_1223", lies = (p) => fs.readFileSync(p, "utf8");
const K = "zwilling:fenster_server_1223", FADEN = "km.mitteilungen.fadenArchivieren.fadenArchivieren", BAU = "st.baustelleArchiv", QM = "qm.nachfassen";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const TAG = 86400000, HEUTE = new Date().toISOString().slice(0, 10), J = Date.parse(`${HEUTE}T10:00:00Z`), vor = (tage) => new Date(J - tage * TAG).toISOString(), tagVor = (n) => vor(n).slice(0, 10);
const lauf = async (plus = 0) => (await q("select public.zwilling_fenster_lauf($1) r", [new Date(J + plus * 3600000).toISOString()]))[0].r;
const kv = async (key, wert) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
const lese = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);
const auftraege = (geste) => q("select id, status, stufe, entwurf, ergebnis, grund, schluessel from public.zwilling_auftraege where geste = $1 order by erstellt_am, schluessel", [geste]);
const leer = async () => { await q("delete from public.zwilling_auftrag_sicht"); await q("delete from public.zwilling_auftraege"); };
const glocken = (typ) => q("select quelle_id, titel, text, prioritaet, zurueckgezogen_am is not null weg from public.notifications where typ = $1 order by created_at, quelle_id", [typ]);
const montag = (iso) => { const d = new Date(iso + "T12:00:00Z"); return new Date(d - ((d.getUTCDay() + 6) % 7) * TAG).toISOString().slice(0, 10); };
let nr = 0;
/** une semaine du plan : [Baustelle, jour 0-6, A-Nr.] par Kasten */
async function woche(iso, kaesten) {
  const mo = montag(iso), tag = `P${nr += 1}`, bs = (await q("insert into public.baustellen (name) values ($1) returning id", [tag]))[0].id;
  const w = (await q("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id", [tag, mo, JSON.stringify({ tag })]))[0].id;
  for (const [i, [name, d, anr = ""]] of kaesten.entries()) {
    const b = (await q("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl, kasten) values ($1, $2, 1, $3) returning id", [w, i, JSON.stringify({ t: Array(7).fill(name) })]))[0].id;
    await q("insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt) values ($1, $2::date + $3::int, $4, $5, $6, $3, $7, true)", [bs, mo, d, w, b, i, JSON.stringify(["07:00-16:00", "", anr])]);
  }
}
const nachricht = (tage, vonRolle) => ({ id: `m${nr += 1}`, text: "Probe", ts: vor(tage), ...(vonRolle ? { vonRolle } : { vonName: "Probe Person" }) });

beforeAll(async () => {
  W = await weltAufbauen();
  await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:kette_1217": "an", "vernetzung:auto_max_1217": "an", "zwilling:regler_1213": "an", "zwilling:ein_zustand_1213": "an", "fix:nur_hauptprofil_1213": "an" });
}, 1_800_000);
afterAll(async () => { if (W) await W.close(); });

describe("158300 : le plafond du serveur", () => {
  const stufe = async (id) => (await q("select stufe, gesetzt_von from public.zwilling_ablauf_stufe where ablauf_id = $1", [id]))[0], deckel = async (id) => (await q("select deckel from public.zwilling_ablauf_deckel where ablauf_id = $1", [id]))[0].deckel;
  it("mis par la machine à 3 : monte à 4 ; réglé par une personne : reste ; un pas à Ja reste à 3 ; deux fois = une fois ; l'inverse rend tout", async () => {
    await q("delete from public.zwilling_plafonds_vorher"); await q("delete from public.zwilling_ablauf_stufe"); await W.exec("update public.zwilling_ablauf_deckel set deckel = 3 where ablauf_id in ('D4.audit.qmNachfassen', 'D4.verwaltung.nachweisAblauf', 'D4.verwaltung.psaAusgabe'); update public.zwilling_ablauf_deckel set deckel = 1 where ablauf_id in ('D4.mitteilungen.fadenArchivieren', 'D4.stammdaten.baustelleArchivieren')");
    const wer = (await q("select id from public.profiles limit 1"))[0].id;
    await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle, gesetzt_von) values ('D4.audit.qmNachfassen', 3, 'eigen', null), ('D4.verwaltung.nachweisAblauf', 2, 'eigen', $1)", [wer]);
    const vorher = await q("select ablauf_id, stufe, gesetzt_von from public.zwilling_ablauf_stufe order by 1"), dv = await q("select * from public.zwilling_ablauf_deckel order by 1");
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${D}.sql`));
    expect(await stufe("D4.audit.qmNachfassen")).toMatchObject({ stufe: 4 }); expect(await stufe("D4.verwaltung.nachweisAblauf")).toMatchObject({ stufe: 2, gesetzt_von: wer });
    expect([await stufe("D4.mitteilungen.fadenArchivieren"), await stufe("D4.stammdaten.baustelleArchivieren")].map((x) => x.stufe)).toEqual([4, 3]); expect(await deckel("D4.stammdaten.baustelleArchivieren")).toBe(3);
    await W.exec(lies(`supabase/rollback/${D}_inverse.sql`));
    expect(await q("select ablauf_id, stufe, gesetzt_von from public.zwilling_ablauf_stufe order by 1")).toEqual(vorher); expect(await q("select * from public.zwilling_ablauf_deckel order by 1")).toEqual(dv);
    await W.exec(lies(`supabase/migrations/${D}.sql`));
  });
});

describe("158400 : au serveur, sans fenêtre", () => {
  it("clé AUS : rien, ni ordre ni cloche ; la nuit : rien", async () => {
    await kv("chat:konv:a_verwaltung_probe-eins", { messages: [nachricht(50), nachricht(45, "verwaltung")] });
    expect(await lauf()).toEqual({ lauf: "aus" }); expect(await auftraege(FADEN)).toEqual([]);
    await schalter({ [K]: "an" }); expect(await lauf(14)).toEqual({ lauf: "nacht" });
  });
  it("un fil : répondu depuis 30 jours → 24 h, puis archivé ; la personne a le dernier mot, trop récent, fil de Schicht, contenu cassé → jamais", async () => {
    await kv("chat:konv:a_verwaltung_probe-zwei", { messages: [nachricht(50, "verwaltung"), nachricht(45)] });
    await kv("chat:konv:a_verwaltung_probe-drei", { messages: [nachricht(12, "verwaltung")] });
    await kv("chat:konv:s_woche_b0", { messages: [nachricht(80, "einsatzleiter")] });
    await q("insert into public.app_state (key, value) values ('chat:konv:a_verwaltung_kaputt', 'kein json') on conflict (key) do nothing");
    expect(await lauf()).toMatchObject({ lauf: "gelaufen", neu: 1, ausgefuehrt: 0 });
    expect(await auftraege(FADEN)).toMatchObject([{ status: "einspruch_frist", stufe: 4, entwurf: { konvId: "a_verwaltung_probe-eins" } }]);
    expect(await lauf(1)).toMatchObject({ neu: 0, ausgefuehrt: 0 });
    expect(await lauf(25)).toMatchObject({ ausgefuehrt: 1 }); expect(await lese("chat:konv:a_verwaltung_probe-eins")).toMatchObject({ archiviertVon: "Zwilling", messages: [{}, {}] });
    expect(await q("select count(*)::int n from public.zwilling_auftraege where geste = $1", [FADEN])).toEqual([{ n: 1 }]);
  });
  it("relu juste avant : une nouvelle Nachricht pendant les 24 h → rien d'écrit, l'ordre se ferme avec sa raison", async () => {
    await leer(); const key = "chat:konv:a_lohn_probe-vier", alt = [nachricht(40, "lohn")]; await kv(key, { messages: alt }); await lauf(); await kv(key, { messages: [...alt, nachricht(0)] });
    expect(await lauf(25)).toMatchObject({ ausgefuehrt: 0, fakt_weg: 1 }); expect((await lese(key)).archiviertAm).toBeUndefined();
    expect(await auftraege(FADEN)).toMatchObject([{ status: "verworfen", grund: "Automatisch zurückgezogen: Der Grund besteht nicht mehr, nichts wurde geschrieben." }]);
  });
  it("Baustellen : sans plan lisible rien ; une seule question ; le serveur n'archive jamais seul ; Ja → seulement les noms encore concernés ; retour", async () => {
    await leer(); await kv("app:stammdaten", { mitarbeiter: [], parameter: { a: 1 }, baustellenArchiv: { "Schon Weg": { am: vor(90), wer: "chefin" } } });
    expect((await lauf()).unlesbar).toMatchObject({ [BAU]: "Wochenplan nicht lesbar" });
    await woche(tagVor(120), [["Alt  Eins", 1], ["Alt Zwei", 2], ["Schon weg", 3], ["Lebt", 1]]); await woche(tagVor(0), [["Lebt", 6]]); await woche(tagVor(40), [["Vor Kurzem", 0]]);
    expect(await lauf()).toMatchObject({ neu: 1 }); const [a] = await auftraege(BAU);
    expect(a).toMatchObject({ status: "wartet_ja", stufe: 3, entwurf: { anzahl: 2, tage_ohne_einsatz: 60 } }); expect([...a.entwurf.baustellen].sort()).toEqual(["Alt Eins", "Alt Zwei"]);
    expect(await lauf(26)).toMatchObject({ neu: 0, ausgefuehrt: 0 }); expect(Object.keys((await lese("app:stammdaten")).baustellenArchiv)).toEqual(["Schon Weg"]);
    await woche(tagVor(-7), [["Alt Zwei", 1]]);   // replanifiée entre la question et le Ja
    const ja = (wer) => als(W, wer, () => W.query("select public.zwilling_auftrag_ja($1) r", [a.id])), schritt = (wer) => als(W, wer, () => W.query("select public.zwilling_fenster_schritt($1, $2) r", [BAU, JSON.stringify(a.entwurf)]));
    expect(await code(schritt("einsatzleiter"))).toBe("22023");   // pas encore de Ja
    await ja("einsatzleiter"); expect(await code(schritt("kraftstoff"))).toBe("42501"); expect(await code(schritt("ma"))).toBe("42501");
    const r = (await schritt("einsatzleiter")).rows[0].r; expect(r).toMatchObject({ anzahl: 1, baustellen: ["Alt Eins"], auftrag: a.id }); expect((await schritt("einsatzleiter")).rows[0].r).toEqual(r);
    const sd = await lese("app:stammdaten"); expect(Object.keys(sd.baustellenArchiv).sort()).toEqual(["Alt Eins", "Schon Weg"]); expect(sd.parameter).toEqual({ a: 1 });
    await als(W, "einsatzleiter", () => W.query("select public.zwilling_auftrag_erledigt($1, true, $2)", [a.id, JSON.stringify({ anzahl: r.anzahl, am: r.am, auftrag: r.auftrag })]));
    expect((await als(W, "einsatzleiter", () => W.query("select public.zwilling_fenster_zurueck($1) r", [a.id]))).rows[0].r).toEqual({ zurueck: 1 }); expect(Object.keys((await lese("app:stammdaten")).baustellenArchiv)).toEqual(["Schon Weg"]);
  });
  it("un Nein : la même question ne revient pas ; plus rien à archiver : elle se ferme ; écrit sans être noté : noté au passage suivant", async () => {
    await leer(); await lauf(); let [a] = await auftraege(BAU); await als(W, "einsatzleiter", () => W.query("select public.zwilling_auftrag_nein($1, null)", [a.id]));
    expect(await lauf(1)).toMatchObject({ neu: 0 }); await leer(); await lauf(); [a] = await auftraege(BAU);
    const sd = await lese("app:stammdaten"); await kv("app:stammdaten", { ...sd, baustellenArchiv: { ...sd.baustellenArchiv, "alt eins": { am: vor(0), wer: "chefin" } } });
    expect(await lauf(1)).toMatchObject({ fakt_weg: 1 }); expect((await auftraege(BAU))[0].status).toBe("verworfen"); await kv("app:stammdaten", sd);
    await leer(); await lauf(); [a] = await auftraege(BAU); await als(W, "einsatzleiter", () => W.query("select public.zwilling_auftrag_ja($1)", [a.id])); await als(W, "einsatzleiter", () => W.query("select public.zwilling_fenster_schritt($1, $2)", [BAU, JSON.stringify(a.entwurf)]));
    await lauf(1); expect((await auftraege(BAU))[0]).toMatchObject({ status: "ausgefuehrt" });
  });
  it("heures ouvrées : les mêmes que l'app, dimanche et changement d'heure compris", async () => {
    for (const [v, b] of [["2026-10-19T06:00:00Z", "2026-10-26T07:00:00Z"], ["2026-12-18T09:30:00Z", "2026-12-23T10:00:00Z"], ["2026-03-27T22:15:00Z", "2026-03-31T05:00:00Z"], ["2026-12-20T03:00:00Z", "2026-12-20T20:00:00Z"]])
      expect(Number((await q("select public.zwilling_fenster_werkstunden($1, $2) h", [v, b]))[0].h)).toBeCloseTo(werkStundenZwischen(v, b), 2);
  });
  it("relance : seulement avec la clé du lot 1 ; 24 h, puis un regard, trois cloches ; répondue entre-temps : rien", async () => {
    await leer(); await kv("state:fuelreq", { anfragen: [{ id: "t1", status: "eingereicht", createdAt: vor(9) }, { id: "t2", status: "angenommen", createdAt: vor(9) }, { id: "t3", status: "eingereicht", createdAt: vor(0.1) }, { id: "t4", status: "eingereicht", createdAt: vor(9) }] });
    await lauf(); expect(await auftraege(QM)).toEqual([]); await schalter({ "zwilling:plafonds_1223": "an" }); await lauf();
    expect((await auftraege(QM)).map((x) => [x.schluessel, x.status])).toEqual([["qm.nachfassen:tankanfrage:t1:96:", "einspruch_frist"], ["qm.nachfassen:tankanfrage:t4:96:", "einspruch_frist"]]);
    const s = await lese("state:fuelreq"); s.anfragen[3].status = "abgelehnt"; await kv("state:fuelreq", s);
    expect(await lauf(25)).toMatchObject({ ausgefuehrt: 1, fakt_weg: 1 }); expect((await lese("state:nachfassen")).eintraege).toMatchObject({ "qm-nachfass:tankanfrage:t1": { refId: "t1", nummer: 1, rollen: ["master", "chefin", "kraftstoff"] } });
    expect(Object.keys((await lese("state:nachfassen")).eintraege)).toHaveLength(1); expect((await glocken("qm_nachfass")).every((x) => x.titel === "Seit 96 Werkstunden ohne Antwort" && x.prioritaet === "kritisch")).toBe(true); expect(await glocken("qm_nachfass")).toHaveLength(3);
    expect(await lauf(26)).toMatchObject({ neu: 0 });
  });
  it("deux Akten : une cloche à la Projektleitung, pas deux ; choisie : elle part ; clé éteinte : elle part aussi", async () => {
    await woche(tagVor(-14), [["Nordufer", 1, "A-7"], ["Südtor", 1, "A-8"]]);
    const akten = (n) => kv("state:akten", { eintraege: [{ nummer: "AKTE-2026-0001", schluessel: ["n:nordufer"] }, { nummer: "AKTE-2026-0002", schluessel: n ? ["a:a-7"] : ["n:anders"] }, { nummer: "AKTE-2026-0003", schluessel: ["n:südtor", "a:a-8"] }] });
    await akten(true); expect(await lauf()).toMatchObject({ akten: 1 }); expect(await lauf(1)).toMatchObject({ akten: 0 });
    const g = await glocken("akte_waehlen"); expect(new Set(g.map((x) => x.quelle_id)).size).toBe(1); expect(g[0].text).toMatch(/^Nordufer passt zu AKTE-2026-0001 und AKTE-2026-0002\. /); expect(g[0].weg).toBe(false);
    await akten(false); await lauf(2); expect((await glocken("akte_waehlen")).every((x) => x.weg)).toBe(true);
    await akten(true); await lauf(3); await schalter({ [K]: "aus" }); await lauf(4); expect((await glocken("akte_waehlen")).every((x) => x.weg)).toBe(true); await schalter({ [K]: "an" });
  });
  it("niveau baissé ou Bereich arrêté : l'ordre attend ; fermé aux comptes ; inverse puis re-aller", async () => {
    await leer(); await kv("chat:konv:a_verwaltung_probe-fuenf", { messages: [nachricht(60, "verwaltung")] }); await lauf(); await q("update public.zwilling_ablauf_stufe set stufe = 2 where ablauf_id = 'D4.mitteilungen.fadenArchivieren'");
    expect(await lauf(25)).toMatchObject({ ausgefuehrt: 0 }); expect((await lauf(25)).wartet).toBeGreaterThan(0); await q("update public.zwilling_ablauf_stufe set stufe = 4 where ablauf_id = 'D4.mitteilungen.fadenArchivieren'");
    for (const w of ["chefin", "ma", "anon"]) expect(await code(als(W, w, () => W.query("select public.zwilling_fenster_lauf(now())")))).toBe("42501");
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/rollback/${N}_inverse.sql`));
    expect((await auftraege(FADEN)).every((x) => x.status === "verworfen")).toBe(true); expect(await q("select proname from pg_proc where proname like 'zwilling_fenster_%'")).toEqual([]);
    for (let i = 0; i < 2; i++) await W.exec(lies(`supabase/migrations/${N}.sql`)); expect(await lauf()).toMatchObject({ lauf: "gelaufen" });
  });
});
