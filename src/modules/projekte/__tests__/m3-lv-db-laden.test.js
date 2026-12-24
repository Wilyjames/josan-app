// ============================================================
//  M3 · LV DB (08.12.2026) — banc du chargement SANS écran (scripts/m3/lv-db-laden.mjs + lv-db-sql.mjs).
//  ① même résultat que l'écran : « Prüfen » (lvJsonLesen) → « Übernehmen » (projekteRepository.aendern avec le
//    patch de LvDbPanel : lvDbAnwenden(p, docs, { zuordnung, jetzt })), au magasin de démo ;
//  ② tout ce que l'import ne touche pas est identique à l'octet (autres projets, Abrufe, mengeNT, budget, …) ;
//  ③ refus : G-Nummer sur 0 ou 2 Lose, LV faux — rien n'est rendu, l'entrée n'est pas modifiée ;
//  ④ le SQL (PGlite, schéma minimal) : CAS sur la version, md5, text/jsonb, log_event, jamais de DELETE.
//  DONNÉES INVENTÉES (ni les prix ni les quantités des LV réels).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import { lvJsonLesen, lvDbAnwenden } from "../lvDb.js";
import { lvDbLaden, berichtText, md5Text } from "../../../../scripts/m3/lv-db-laden.mjs";
import { sqlBauen, dollar } from "../../../../scripts/m3/lv-db-sql.mjs";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); queryClient.clear(); _readFromFuerBank({}); });
afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank({}); });

const JETZT = Date.parse("2026-12-08T13:00:00.000Z");
const ISO = new Date(JETZT).toISOString();

/** Un LV inventé « josan-lv/1 ». */
const doc = (g, ep = 31.5, extra = {}) => ({
  format: "josan-lv/1", projekt: `Baustelle Erfunden ${g.slice(-3)}`, gNummer: g, lv: "Sicherungsleistungen (erfunden)",
  auftraggeber: { name: "Auftraggeberin Erfunden AG", stelle: "Region Test", adresse: "Teststraße 1, 00000 Musterstadt" },
  vergabenummer: "99XYZ00001", vergabeart: "Offenes Verfahren", quelle: "erfunden.pdf",
  titel: [
    { oz: "01.01", bez: "Aufsicht", positionen: [
      { oz: "01.01.0010", kurztext: "Einsatz Aufsicht", katalog: "KAT_0001", langtext: "je Arbeitsstunde", menge: 100, einheit: "h", ep, gb: Math.round(100 * ep * 100) / 100 },
      { oz: "01.01.0020", kurztext: "Zulage Nebenkosten", katalog: "KAT_0002", menge: 10, einheit: "ZSS", ep: 12.25, gb: 122.5 } ] },
    { oz: "03.01", bez: "Signale", positionen: [
      { oz: "03.01.0010", kurztext: "Signal auf-/abbauen", katalog: "KAT_0310", menge: 4, einheit: "St", ep: 7, gb: 28 } ] },
  ],
  ...extra,
});

/** Un état inventé : 3 projets « DB » (un Los chacun, Projekt-Nr = G-Nummer) + 1 projet sans rapport. */
const losVon = (g, n) => ({
  id: `los-${n}`, projektNr: g, kurz: `Los ${n}`, bestellNr: `BEST-${n}`, farbe: "#3366aa", budget: 12345.67,
  zeitraum: { von: "2027-01-01", bis: "2027-12-31" }, rechnungsSchluessel: [{ id: "rs1", text: "erfunden" }],
  positionen: [
    { nr: "01.01.0010", kurztext: "Aufsicht (eigene Bezeichnung)", einheit: "h", preis: 30, mengeLV: 90, mengeNT: 12, notiz: "von Hand" },
    { nr: "09.09.0090", kurztext: "Eigene Position ohne LV", einheit: "psch", preis: 100, mengeLV: 1, mengeNT: 0 },
  ],
  abrufe: [{ id: `ab-${n}-1`, nr: "A-1", datum: "2026-11-20", positionen: [{ nr: "01.01.0010", menge: 8 }], bemerkung: "erfunden" }],
});
const zustand = () => [
  { id: "anderes-projekt", titel: "Nichts mit dem LV", pnr: "X-1", kunde: "Andere", lose: [{ id: "l-x", projektNr: "P-77", positionen: [{ nr: "1", preis: 1, mengeLV: 1 }], abrufe: [] }], geaendert: "2026-11-01T00:00:00.000Z" },
  ...["201", "202", "203"].map((n) => ({ id: `erfunden-g000000${n}`, titel: `Erfunden ${n}`, pnr: `P-${n}`, kunde: "Auftraggeberin Erfunden AG",
    vertrag: { vergabeNr: "99XYZ00001", auftraggeber: "" }, lose: [losVon(`G000000${n}`, n)], geaendert: "2026-11-02T00:00:00.000Z", extra: { tief: [1, { a: null }] } })),
];
const DOCS = () => [doc("G000000201"), doc("G000000202", 32), doc("G000000203")];

/** Le chemin de l'ÉCRAN : Prüfen = lvJsonLesen, Übernehmen = R.aendern avec le patch de LvDbPanel.jsx#uebernehmen. */
async function wieDasPanel(state, docs) {
  await sSet(PROJEKTE_KEY, JSON.parse(JSON.stringify(state)));
  setVerlaufAkteur({ drole: "projektmanager", name: "PM (erfunden)" });
  for (const d of docs) {
    const gelesen = lvJsonLesen(JSON.stringify(d, null, 1));   // LvDbPanel#dateien → pruefen(texte)
    expect(gelesen.fehler).toEqual([]);
    const p = (await sGet(PROJEKTE_KEY, [])).find((x) => (x.lose || []).some((l) => l.projektNr === d.gNummer));
    await R.aendern(p.id, (x) => lvDbAnwenden(x, gelesen.docs, { zuordnung: {}, jetzt: JETZT }), null);
  }
  return sGet(PROJEKTE_KEY, []);
}
const ohneGeaendert = (st, alt) => st.map((p, i) => ({ ...p, geaendert: p.geaendert === alt[i].geaendert ? "gleich" : "neu" }));

describe("① le script = l'écran (mêmes fonctions de lvDb.js, même enveloppe aendern)", () => {
  it("même état final que « LV importieren → Prüfen → Übernehmen », projet par projet", async () => {
    const st = zustand();
    const { neu, bericht } = lvDbLaden(JSON.parse(JSON.stringify(st)), DOCS(), { jetzt: JETZT });
    const ui = await wieDasPanel(st, DOCS());
    expect(JSON.stringify(ohneGeaendert(neu, st))).toBe(JSON.stringify(ohneGeaendert(ui, st)));
    expect(neu.slice(1).every((p) => p.geaendert === ISO)).toBe(true);
    expect(neu[0].geaendert).toBe(st[0].geaendert);
    expect(bericht.anzahl).toBe(3);
    expect(bericht.gNummern).toEqual(["G000000201", "G000000202", "G000000203"]);
  });

  it("le rapport : positions neu / aktualisiert, EP et Menge changés, vertrag complété là où il est vide seulement", () => {
    const { neu, bericht } = lvDbLaden(zustand(), DOCS(), { jetzt: JETZT });
    const p = bericht.projekte.find((x) => x.id === "erfunden-g000000202");
    expect(p.vertragErgaenzt.map((v) => v.feld)).toEqual(["auftraggeber", "auftraggeberStelle", "auftraggeberAdresse", "vergabeart", "lvBezeichnung"]);
    const l = p.lose[0];
    expect(l).toMatchObject({ positionenLv: 3, positionenNeu: 2, positionenAktualisiert: 1, ohneLv: ["09.09.0090"], summeNetto: 3350.5 });
    expect(l.geaendert).toEqual([{ nr: "01.01.0010", feld: "EP", alt: 30, neu: 32 }, { nr: "01.01.0010", feld: "Menge LV", alt: 90, neu: 100 }]);
    expect(bericht.summe).toMatchObject({ projekte: 3, lose: 3, positionenNeu: 6, positionenAktualisiert: 3, epGeaendert: 3, mengeGeaendert: 3, vertragFelder: 15 });
    expect(neu[2].vertrag.vergabeNr).toBe("99XYZ00001");
    const t = berichtText(bericht);
    expect(t).toMatch(/SUMME : 3 Projekt\(e\) geändert/);
    expect(t).toMatch(/01\.01\.0010 EP: 30 → 32/);
  });
});

describe("② ce que l'import ne touche pas reste identique à l'octet", () => {
  it("autres projets, Abrufe, mengeNT, budget, Bestell-Nr, Farbe, Rechnungsschlüssel, positions hors LV, champs inconnus", () => {
    const st = zustand();
    const { neu } = lvDbLaden(JSON.parse(JSON.stringify(st)), DOCS(), { jetzt: JETZT });
    expect(JSON.stringify(neu[0])).toBe(JSON.stringify(st[0]));
    for (let i = 1; i < st.length; i++) {
      const a = st[i].lose[0], b = neu[i].lose[0];
      for (const f of ["id", "projektNr", "kurz", "bestellNr", "farbe", "budget", "zeitraum", "rechnungsSchluessel", "abrufe"]) expect(JSON.stringify(b[f])).toBe(JSON.stringify(a[f]));
      expect(b.positionen[0]).toMatchObject({ mengeNT: 12, notiz: "von Hand", kurztext: "Aufsicht (eigene Bezeichnung)" });
      expect(JSON.stringify(b.positionen[1])).toBe(JSON.stringify(a.positionen[1]));
      expect(JSON.stringify(neu[i].extra)).toBe(JSON.stringify(st[i].extra));
      for (const f of ["id", "titel", "pnr", "kunde"]) expect(neu[i][f]).toBe(st[i][f]);
    }
    expect(neu.map((p) => p.id)).toEqual(st.map((p) => p.id));
  });
  it("le même LV une seconde fois, même horodatage : rien ne change (règle « unveraendert » de aendern)", () => {
    const a = lvDbLaden(zustand(), DOCS(), { jetzt: JETZT }).neu;
    const b = lvDbLaden(JSON.parse(JSON.stringify(a)), DOCS(), { jetzt: JETZT + 1 });
    // importiertAm change → l'écran écrirait aussi ; avec le même instant : unveraendert
    const c = lvDbLaden(JSON.parse(JSON.stringify(a)), DOCS(), { jetzt: JETZT });
    expect(c.bericht.projekte.every((p) => p.unveraendert)).toBe(true);
    expect(JSON.stringify(c.neu)).toBe(JSON.stringify(a));
    expect(b.bericht.summe.positionenNeu).toBe(0);
  });
});

describe("③ refus — rien n'est rendu, l'entrée n'est pas modifiée", () => {
  it("G-Nummer sur deux Lose (deux projets) : refus nommé", () => {
    const st = zustand(); st[0].lose.push({ id: "l-doppel", projektNr: "G000000202", positionen: [] });
    const vorher = JSON.stringify(st);
    expect(() => lvDbLaden(st, DOCS(), { jetzt: JETZT })).toThrow(/G000000202: 2 Lose .*anderes-projekt\/l-doppel.*genau 1 erwartet/);
    expect(JSON.stringify(st)).toBe(vorher);
  });
  it("G-Nummer dans le champ gNummer d'un autre Los : aussi ambigu", () => {
    const st = zustand(); st[0].lose[0].gNummer = "G000000201";
    expect(() => lvDbLaden(st, DOCS(), { jetzt: JETZT })).toThrow(/G000000201: 2 Lose/);
  });
  it("G-Nummer sans Los : refus (aucun Los n'est créé)", () => {
    expect(() => lvDbLaden(zustand(), [...DOCS(), doc("G000000999")], { jetzt: JETZT })).toThrow(/G000000999: 0 Lose .*keins/);
  });
  it("LV faux au centime, deux fois la même G-Nummer, état qui n'est pas un tableau : refus", () => {
    const d = doc("G000000201"); d.titel[0].positionen[1].gb = 122.4;
    expect(() => lvDbLaden(zustand(), [d], { jetzt: JETZT })).toThrow(/Menge × EP = 122,50 € ≠ GB 122,40 €/);
    expect(() => lvDbLaden(zustand(), [doc("G000000201"), doc("G000000201")], { jetzt: JETZT })).toThrow(/zweimal/);
    expect(() => lvDbLaden({ projekte: [] }, DOCS(), { jetzt: JETZT })).toThrow(/kein JSON-Array/);
  });
});

// ------------------------------------------------------------
//  ④ le SQL, joué sur un schéma minimal (app_state, event_log, log_event, app_config)
// ------------------------------------------------------------
const VORLAGE = readFileSync(new URL("../../../../scripts/m3/lv-db-import-1208.sql.tmpl", import.meta.url), "utf8");
const SCHEMA = (typ) => `
  create table public.app_state (key text primary key, value ${typ}, version bigint, updated_at timestamptz not null default now());
  create table public.event_idempotenz (idempotenz_key text primary key, am timestamptz not null default now());
  create table public.event_log (id bigint generated always as identity, am timestamptz not null default now(), typ text not null, tabelle text, ref_id uuid,
    akteur uuid, rolle text, payload jsonb, idempotenz_key text, domaene text, aktion text, akteur_name text, ref_text text, vorher text, nachher text, grund text, demo boolean, quelle_key text);
  create table public.app_config (key text primary key, value jsonb);
  create function public.log_event(p_typ text, p_tabelle text default null, p_ref_id uuid default null, p_payload jsonb default null, p_idempotenz_key text default null)
  returns bigint language plpgsql as $f$ declare v bigint; begin
    if p_idempotenz_key is not null then insert into public.event_idempotenz values (p_idempotenz_key) on conflict do nothing; if not found then return null; end if; end if;
    insert into public.event_log (typ, tabelle, ref_id, payload, idempotenz_key) values (p_typ, p_tabelle, p_ref_id, p_payload, p_idempotenz_key) returning id into v; return v; end $f$;`;

async function bank(typ, { verlauf = null } = {}) {
  const db = new PGlite();
  await db.exec(SCHEMA(typ));
  const st = zustand();
  const roh = JSON.stringify(st);
  await db.query("insert into public.app_state (key, value, version) values ('state:projekte', $1, 7)", [roh]);
  if (verlauf) await db.query("insert into public.app_config values ('read_from', $1::jsonb)", [JSON.stringify(verlauf)]);
  const { neu, bericht } = lvDbLaden(st, DOCS(), { jetzt: JETZT });
  const neuText = JSON.stringify(neu);
  const meta = { anzahl: bericht.anzahl, g_nummern: bericht.gNummern, projekte: bericht.projekte.map((p) => p.id), md5_ein: md5Text(roh), md5_neu: md5Text(neuText) };
  return { db, roh, neuText, meta };
}
const lesen = async (db) => (await db.query("select value::text as v, version from public.app_state where key = 'state:projekte'")).rows[0];

describe("④ le SQL : CAS sur la version, md5, text ou jsonb, traces", () => {
  it("text : écrit la valeur exacte, version + 1, log_event, ligne de Verlauf si le journal est en table ; le contrôle dit identisch", async () => {
    const { db, neuText, meta } = await bank("text", { verlauf: { verlauf: "tables" } });
    const { sql, pruefen } = sqlBauen({ neuText, meta, version: 7, vorlage: VORLAGE });
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\b|\btruncate\b/i);
    await db.exec(sql);
    const r = await lesen(db);
    expect(r.v).toBe(neuText); expect(Number(r.version)).toBe(8);
    const ev = (await db.query("select typ, payload, idempotenz_key, ref_text from public.event_log order by id")).rows;
    expect(ev[0]).toMatchObject({ typ: "projekte.lv_db_import_1208", idempotenz_key: "lv-db-import:1208" });
    expect(ev[0].payload).toMatchObject({ anzahl: 3, g_nummern: ["G000000201", "G000000202", "G000000203"] });
    expect(ev.filter((e) => e.typ === "projekte.projekt_geaendert").map((e) => JSON.parse(e.ref_text).projektId)).toEqual(meta.projekte);
    const kontrolle = await db.exec(pruefen);
    expect(kontrolle[0].rows[0]).toMatchObject({ identisch: true, typ: "text", projekte: 4 });
    // rejoué : la version a bougé → refus, rien ne change
    await expect(db.exec(sql)).rejects.toThrow(/version 8 \(lue : 7\)/);
    expect(Number((await lesen(db)).version)).toBe(8);
  });

  it("jsonb : même chose, valeur égale en jsonb ; Verlauf éteint (verlauf:ganz = aus) → aucune ligne de Verlauf", async () => {
    const { db, neuText, meta } = await bank("jsonb", { verlauf: { verlauf: "tables", "verlauf:ganz": "aus" } });
    const { sql, pruefen } = sqlBauen({ neuText, meta, version: 7, vorlage: VORLAGE });
    await db.exec(sql);
    const r = (await db.query("select value = $1::jsonb as gleich, version from public.app_state", [neuText])).rows[0];
    expect(r.gleich).toBe(true); expect(Number(r.version)).toBe(8);
    expect((await db.query("select count(*)::int n from public.event_log where typ = 'projekte.projekt_geaendert'")).rows[0].n).toBe(0);
    expect((await db.exec(pruefen))[0].rows[0]).toMatchObject({ identisch: true, typ: "jsonb" });
  });

  it("quelqu'un a écrit entre la lecture et le bloc (même version, autre valeur) : md5 refuse, rien n'est changé", async () => {
    const { db, roh, neuText, meta } = await bank("text");
    await db.query("update public.app_state set value = $1 where key = 'state:projekte'", [roh.replace("Nichts mit dem LV", "Geändert")]);
    const { sql } = sqlBauen({ neuText, meta, version: 7, vorlage: VORLAGE });
    await expect(db.exec(sql)).rejects.toThrow(/md5/);
    const r = await lesen(db);
    expect(Number(r.version)).toBe(7); expect(r.v).toContain("Geändert");
    expect((await db.query("select count(*)::int n from public.event_log")).rows[0].n).toBe(0);
  });

  it("le littéral dollar-quoté ne se ferme pas sur le contenu ; neu.json abîmé : le helper refuse", () => {
    expect(dollar("a$lvneu$b")).toBe("$lvneu1$a$lvneu$b$lvneu1$");
    expect(() => sqlBauen({ neuText: "[]", meta: { md5_ein: "0".repeat(32), md5_neu: createHash("md5").update("[1]").digest("hex") }, version: 1, vorlage: VORLAGE })).toThrow(/md5/);
    expect(() => sqlBauen({ neuText: "[]", meta: {}, version: "x", vorlage: VORLAGE })).toThrow(/--version/);
  });
});
