// ============================================================
//  M2 · ZÉRO PLANSPERRE SERVEUR (12.11.2026) — la Plansperre jugée au serveur.
//
//  Constat (docs/AUDIT-1111/plan.md:52 et :84) :
//   (1) plan_woche_schreiben écrit un homme gesperrt (la porte n'est que
//       dans le navigateur) ;
//   (2) le verdict serveur (ma_voraussetzung_offen → mitarbeiter.planbar,
//       ma_gesperrte_funktionen) ignore « sperrt auch wenn fehlt »
//       (fehltSperrtFuerFunktionen, client plansperreFunktion.js strengFuer).
//
//  Base de bout en bout (toutes les migrations MOINS 20261111429900, n473
//  20261111429860 comprise, droits de PRODUCTION) : PROD = constat ; la
//  migration posée, AUS = mot pour mot la prod ; EIN = l'AJOUT d'un gesperrt
//  refusé (code nicht_planbar, rien d'écrit), affectation inchangée, homme
//  planbar, jour passé, fonction non fermée passent ; « sperrt auch wenn
//  fehlt » lu (avec plansperre.je_funktion, comme le client) ; cohérence avec
//  n473 (ancienne graphie) et avec la porte du client (maPlanbar) ; rejeu ;
//  retour AUS. Variable PSP_PROD=1 : joue les attentes EIN sur la prod nue
//  (doit ROUGIR). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { maPlanbar } from "../../modules/verwaltung/logic.js";

const MIG = "20261111429900_m2_plansperre_serveur.sql";
const PROD = process.env.PSP_PROD === "1";
const KLEF = "plan.sperre_serveur";
const JE = "plansperre.je_funktion";
const N473 = "funktion.code_normalisieren";

const U = (n) => `e0000000-0000-4000-8000-00000099${String(n).padStart(4, "0")}`;
// les types (daten = l'entrée du KV, telle que le miroir la recopie)
const TYPEN = [
  { id: "tSi", name: "Prüfschein SI psp", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "tHelfer", name: "Prüfschein Helfer psp", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["200 HELFER"], fehltSperrtFuerFunktionen: ["200 HELFER"] },
  { id: "tMed", name: "Tauglichkeit psp", kategorie: "medizinisch", pflicht: false, voraussetzungFuerFunktionen: ["200 HELFER"], fehltSperrtFuerFunktionen: ["200 HELFER"] },
  { id: "tHib", name: "Prüfschein HIB psp", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["375 HIB"] },
];
const TID = Object.fromEntries(TYPEN.map((t, i) => [t.id, U(1 + i)]));
// [clé, fonctions inscrites, {type: jours de validité restants (négatif = périmé)}]
const MA = [
  ["gesperrt", ["100 SI"], { tSi: -10 }],
  ["planbar", ["100 SI"], { tSi: 300 }],
  ["doppel", ["100 SI", "200 HELFER"], { tSi: -10, tHelfer: 300, tMed: 300 }],
  ["streng", ["200 HELFER"], { tSi: 300, tMed: 300 }],          // pas de Prüfschein Helfer : « sperrt auch wenn fehlt »
  ["medStreng", ["200 HELFER"], { tSi: 300, tHelfer: 300 }],    // pas de Tauglichkeit : type médical, le niveau neuf n'y vaut pas
  ["hiba", ["HIBA"], { tHib: -10 }],                             // ancienne graphie (n473)
];
const MID = Object.fromEntries(MA.map(([k], i) => [k, U(20 + i)]));
const NAME = Object.fromEntries(MA.map(([k]) => [k, "Testperson Psp " + k]));

const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const HEUTE = berlinHeute();
const NAECHSTE = plusTage(montagVon(HEUTE), 7);
const LETZTE = plusTage(montagVon(HEUTE), -7);
const TAG = (mon) => "PSP-" + mon;
// la requête de comptage de la fiche, LUE dans la fiche (pas retapée)
const ZAEHLUNG = (() => {
  const s = fs.readFileSync("docs/schalter/plan-sperre-serveur.md", "utf8");
  const m = /```sql\n(-- ZAEHLUNG[\s\S]*?)```/.exec(s);
  if (!m) throw new Error("la requête ZAEHLUNG n'est plus dans la fiche");
  return m[1];
})();

// une cellule de ligne : [funktion, gemeldet, abgerechnet, auto, kvId, abKvId, zweitfunktion, lnw]
const zelle = (k, funktion, { mitId = true, zweit = "" } = {}) => [funktion, NAME[k], "", "", mitId ? MID[k] : "", "", zweit, ""];
// une semaine d'un Kasten ; lignen = [[tag, zelle], ...] par ligne
const woche = (mon, zeilen) => ({
  monday: mon,
  blocks: [{
    t: ["Baustelle Psp"], a: "Gleis 1",
    d: Array.from({ length: 7 }, (_, i) => ["07:00-15:00", "", "", "", "", "", "", "", "", "", "", "", "", `psp-${mon}-${i}`]),
    p: zeilen.map((zl) => Array.from({ length: 7 }, (_, i) => { const c = zl.find(([t]) => t === i); return c ? c[1] : null; })),
    m: [],
  }],
});

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setz = async (klef, wert) => (wert == null
  ? q("update public.app_config set value = value - $1 where key = 'read_from'", [klef])
  : q("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text) where key = 'read_from'", [klef, wert]));
const schreiben = async (mon, zeilen, gelesen = null) => (await als(db, "einsatzleiter",
  () => q("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) r", [TAG(mon), JSON.stringify(woche(mon, zeilen)), gelesen && JSON.stringify(gelesen)])))[0].r;
const zeilenDerWoche = async (mon) => (await q(`select s.wochentag, z.zeilen_index, z.funktion, z.gemeldet_mitarbeiter_id::text ma
  from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id
  where w.tag = $1 order by 1, 2`, [TAG(mon)])).map((r) => `${r.wochentag}:${r.zeilen_index}:${r.funktion}:${Object.keys(MID).find((k) => MID[k] === r.ma) || r.ma}`);
// un geste dans une transaction annulée : la base reste la même pour le suivant
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const kurz = (r) => ({ ok: r.ok, code: r.code || null });

// le verdict du client (la porte : maPlanbar sur la fonction de la ligne)
const akte = ([k, , docs]) => Object.entries(docs).map(([t, n]) => ({ id: `${k}-${t}`, mitarbeiterId: k, typId: t, createdAt: "2026-01-15T08:00:00.000Z", ablaufAm: plusTage(HEUTE, n) }));
const clientGesperrt = (k, fn) => !maPlanbar(akte(MA.find(([x]) => x === k)), TYPEN, [fn], new Date(), { dokumentRegel: "nur_abgelaufen" }, { lokal: true, maId: k }).planbar;

const VERDIKT_FAELLE = [["gesperrt", "100 SI"], ["planbar", "100 SI"], ["doppel", "100 SI"], ["doppel", "200 HELFER"],
  ["streng", "200 HELFER"], ["medStreng", "200 HELFER"], ["hiba", "375 HIB"]];

// tout ce qu'on mesure dans un état d'interrupteurs donné
const messen = async () => {
  const m = {};
  m.neuGesperrt = await probe(async () => { const r = await schreiben(NAECHSTE, [[[0, zelle("gesperrt", "100 SI")]]]); return { ...kurz(r), zeilen: await zeilenDerWoche(NAECHSTE), meldung: r.meldung || null, sperre: r.zeilen || null, kaesten: r.kaesten || null }; });
  m.neuGesperrtNurName = await probe(async () => kurz(await schreiben(NAECHSTE, [[[2, zelle("gesperrt", "100 SI", { mitId: false })]]])));
  m.neuGesperrtOhneFunktion = await probe(async () => kurz(await schreiben(NAECHSTE, [[[1, zelle("gesperrt", "")]]])));
  m.neuPlanbar = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("planbar", "100 SI")]]])));
  m.doppelAlsHelfer = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("doppel", "200 HELFER")]]])));
  m.doppelAlsSi = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("doppel", "200 HELFER", { zweit: "100 SI" })]]])));
  m.streng = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("streng", "200 HELFER")]]])));
  m.medStreng = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("medStreng", "200 HELFER")]]])));
  m.hiba = await probe(async () => kurz(await schreiben(NAECHSTE, [[[0, zelle("hiba", "375 HIB")]]])));
  m.vergangen = await probe(async () => kurz(await schreiben(LETZTE, [[[0, zelle("gesperrt", "100 SI")], [6, zelle("gesperrt", "100 SI")]]])));
  // une semaine qui porte DÉJÀ le gesperrt (posé quand le serveur ne jugeait pas)
  m.bestand = await probe(async () => {
    const alt = await q("select value from public.app_config where key = 'read_from'");
    await setz(KLEF, null);
    const r0 = await schreiben(NAECHSTE, [[[0, zelle("gesperrt", "100 SI")], [3, zelle("planbar", "100 SI")]]]);
    const zaehlung = (await q(ZAEHLUNG)).map((r) => ({ woche: r.woche, zeilen: r.zeilen, personen: r.personen }));
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(alt[0].value)]);
    // réécriture : le gesperrt reste où il est, on ajoute un planbar dans une seconde ligne
    const r1 = await schreiben(NAECHSTE, [[[0, zelle("gesperrt", "100 SI")]], [[0, zelle("planbar", "100 SI")]]], r0.gelesen);
    const nach1 = await zeilenDerWoche(NAECHSTE);
    // puis le gesperrt AJOUTÉ un autre jour : refus, rien d'écrit
    const r2 = await schreiben(NAECHSTE, [[[0, zelle("gesperrt", "100 SI")], [1, zelle("gesperrt", "100 SI")]], [[0, zelle("planbar", "100 SI")]]], r1.gelesen);
    const nach2 = await zeilenDerWoche(NAECHSTE);
    // ... et sa fonction changée sur la même Schicht : ce n'est plus la même affectation
    const r3 = await schreiben(NAECHSTE, [[[0, zelle("gesperrt", "")]], [[0, zelle("planbar", "100 SI")]]], (r2.ok ? r2 : r1).gelesen);
    return { zaehlung, r0: kurz(r0), r1: kurz(r1), nach1, r2: kurz(r2), nach2, r3: kurz(r3) };
  });
  m.verdikt = Object.fromEntries(await Promise.all(VERDIKT_FAELLE.map(async ([k, fn]) => {
    const has = (await q("select to_regprocedure('public.plan_sperre_ma_gesperrt(uuid,text,text)') is not null h"))[0].h;
    const [r] = has ? await q("select public.plan_sperre_ma_gesperrt($1::uuid, $2, null) g", [MID[k], fn]) : [{ g: null }];
    return [`${k}|${fn}`, r.g];
  })));
  m.spiegel = Object.fromEntries(await Promise.all(MA.map(async ([k]) => {
    const [r] = await q("select public.ma_voraussetzung_offen($1::uuid) offen, public.ma_gesperrte_funktionen($1::uuid) g", [MID[k]]);
    return [k, { offen: r.offen, gesperrt: [...r.g].sort() }];
  })));
  // mitarbeiter.planbar tel que trg_60_planbar le pose à la prochaine écriture de pièce
  m.planbar = await probe(async () => {
    await q("update public.ma_dokumente set ablauf_am = ablauf_am where mitarbeiter_id = any($1::uuid[])", [Object.values(MID)]);
    return Object.fromEntries((await q("select id::text, planbar from public.mitarbeiter where id = any($1::uuid[])", [Object.values(MID)])).map((r) => [Object.keys(MID).find((k) => MID[k] === r.id), r.planbar]));
  });
  return m;
};
const defs = async () => (await q(`select p.proname, md5(pg_get_functiondef(p.oid)) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname in ('plan_woche_schreiben_kern', 'plan_woche_schreiben', 'ma_voraussetzung_offen', 'ma_gesperrte_funktionen',
    'plan_sperre_serveur_ein', 'plansperre_streng_codes', 'plan_sperre_ma_gesperrt', 'plan_sperre_pruefen', 'funktions_code') order by 1`)).map((r) => `${r.proname}:${r.h}`);

let VOR, AUS, EIN_OHNE_JE, EIN, EIN_N473, ZURUECK, DEFS, DEFS2, RECHTE;
beforeAll(async () => {
  db = await basisAufbauen({ ohne: [MIG] });
  await db.exec("set session_replication_role = replica");
  for (const t of TYPEN) {
    await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
      values ($1, $2, 'sonstiges', false, $3, $4, $5::jsonb)`, [TID[t.id], t.name, t.voraussetzungFuerFunktionen, t.id, JSON.stringify(t)]);
  }
  for (const [k, fn, docs] of MA) {
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [MID[k], NAME[k], fn]);
    for (const [t, n] of Object.entries(docs))
      await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MID[k], TID[t], n]);
  }
  await db.exec("set session_replication_role = origin");
  VOR = await messen();
  if (PROD) { AUS = EIN_OHNE_JE = EIN = EIN_N473 = ZURUECK = VOR; return; }
  await spielen(db, MIG);
  DEFS = await defs();
  AUS = await messen();
  await setz(KLEF, "ein");
  EIN_OHNE_JE = await messen();
  await setz(JE, "ein");
  EIN = await messen();
  await setz(N473, "ein");
  EIN_N473 = await messen();
  await setz(N473, null); await setz(JE, null); await setz(KLEF, null);
  await spielen(db, MIG);   // rejeu
  DEFS2 = await defs();
  ZURUECK = await messen();
  RECHTE = await q(`select f, has_function_privilege('authenticated', f, 'execute') auth, has_function_privilege('anon', f, 'execute') anon
    from unnest(array['public.plan_sperre_ma_gesperrt(uuid,text,text)', 'public.plan_sperre_pruefen(text,date,uuid,jsonb,integer[])',
                      'public.plansperre_streng_codes(uuid)', 'public.plan_sperre_serveur_ein()']) f`);
}, 1800000);
afterAll(async () => { _readFromFuerBank({}); if (db) await db.close(); });

describe("zéro Plansperre serveur · constat sur la prod (sans 20261111429900)", () => {
  it("(1) plan_woche_schreiben écrit un homme gesperrt (la porte n'est que chez le client)", () => {
    expect(clientGesperrt("gesperrt", "100 SI")).toBe(true);
    expect(VOR.neuGesperrt.ok).toBe(true);
    expect(VOR.neuGesperrt.zeilen).toEqual(["0:0:100 SI:gesperrt"]);
    expect(VOR.neuGesperrtOhneFunktion.ok).toBe(true);
  });
  it("(2) « sperrt auch wenn fehlt » : le client ferme, le serveur laisse planbar", () => {
    _readFromFuerBank({ [JE]: "ein" });
    try { expect(clientGesperrt("streng", "200 HELFER")).toBe(true); } finally { _readFromFuerBank({}); }
    expect(VOR.spiegel.streng).toEqual({ offen: false, gesperrt: [] });
    expect(VOR.planbar.streng).toBe(true);
    expect(VOR.streng.ok).toBe(true);
  });
});

describe("20261111429900 · AUS = la prod mot pour mot", () => {
  it("mêmes réponses, mêmes lignes, même verdict", () => {
    const ohne = (e) => { const rest = { ...e }; delete rest.verdikt; return rest; };
    expect(ohne(AUS)).toEqual(ohne(VOR));
  });
});

describe("20261111429900 · EIN : l'AJOUT d'un gesperrt est refusé", () => {
  it("homme gesperrt ajouté : nicht_planbar, rien d'écrit, motif sans nom", () => {
    expect(EIN.neuGesperrt.ok).toBe(false);
    expect(EIN.neuGesperrt.code).toBe("nicht_planbar");
    expect(EIN.neuGesperrt.zeilen).toEqual([]);
    expect(EIN.neuGesperrt.kaesten).toEqual([0]);
    expect(EIN.neuGesperrt.sperre).toEqual([{ kasten: 0, tag: 0, zeile: 0, funktion: "100 SI" }]);
    expect(EIN.neuGesperrt.meldung).toBe("Mitarbeiter nicht planbar (Plansperre: Nachweis fehlt oder abgelaufen) — nicht planbar als 100 SI. Die Woche wurde nicht übernommen.");
    expect(EIN.neuGesperrt.meldung).not.toContain("Testperson");
  });
  it("résolu par le nom seul, ou ligne sans fonction : refusé aussi (la porte juge toutes ses fonctions)", () => {
    expect(EIN.neuGesperrtNurName).toEqual({ ok: false, code: "nicht_planbar" });
    expect(EIN.neuGesperrtOhneFunktion).toEqual({ ok: false, code: "nicht_planbar" });
  });
  it("témoins : homme planbar, fonction non fermée, jour passé passent", () => {
    expect(EIN.neuPlanbar).toEqual({ ok: true, code: null });
    expect(EIN.doppelAlsHelfer).toEqual({ ok: true, code: null });
    expect(EIN.vergangen).toEqual({ ok: true, code: null });
  });
  it("Zweitfunktion fermée : refusée (la porte juge la paire)", () => {
    expect(EIN.doppelAlsSi).toEqual({ ok: false, code: "nicht_planbar" });
  });
  it("affectation DÉJÀ présente et inchangée : la réécriture de la semaine passe", () => {
    expect(EIN.bestand.r0).toEqual({ ok: true, code: null });
    // la requête de comptage de la fiche voit l'homme gesperrt déjà planifié (et lui seul)
    expect(EIN.bestand.zaehlung).toEqual([{ woche: TAG(NAECHSTE), zeilen: 1, personen: 1 }]);
    expect(EIN.bestand.r1).toEqual({ ok: true, code: null });
    expect(EIN.bestand.nach1).toEqual(["0:0:100 SI:gesperrt", "0:1:100 SI:planbar"]);
    expect(EIN.bestand.r2).toEqual({ ok: false, code: "nicht_planbar" });
    expect(EIN.bestand.nach2).toEqual(EIN.bestand.nach1);
    expect(EIN.bestand.r3).toEqual({ ok: false, code: "nicht_planbar" });
    // AUS : les trois passent
    expect([AUS.bestand.r1, AUS.bestand.r2, AUS.bestand.r3].every((r) => r.ok)).toBe(true);
  });
});

describe("20261111429900 · EIN : « sperrt auch wenn fehlt »", () => {
  it("lu seulement avec plansperre.je_funktion (comme le client)", () => {
    expect(EIN_OHNE_JE.spiegel.streng).toEqual({ offen: false, gesperrt: [] });
    expect(EIN_OHNE_JE.streng).toEqual({ ok: true, code: null });
    expect(EIN_OHNE_JE.planbar.streng).toBe(true);
  });
  it("EIN + je_funktion : la pièce manquante ferme la fonction, planbar suit", () => {
    expect(EIN.spiegel.streng).toEqual({ offen: true, gesperrt: ["200 HELFER"] });
    expect(EIN.planbar.streng).toBe(false);
    expect(EIN.streng).toEqual({ ok: false, code: "nicht_planbar" });
  });
  it("type médical (jugé au serveur pour le profil sans droit médical) : non concerné", () => {
    expect(EIN.spiegel.medStreng).toEqual({ offen: false, gesperrt: [] });
    expect(EIN.medStreng).toEqual({ ok: true, code: null });
  });
  it("témoin doppel (sa pièce Helfer est là) : verdict inchangé", () => {
    expect(EIN.spiegel.doppel).toEqual(AUS.spiegel.doppel);
  });
});

describe("20261111429900 · cohérence n473 et porte du client", () => {
  it("ancienne graphie « HIBA » : n473 AUS le serveur ne la rapproche pas (clément) ; n473 EIN refusé", () => {
    expect(EIN.hiba).toEqual({ ok: true, code: null });
    expect(EIN_N473.hiba).toEqual({ ok: false, code: "nicht_planbar" });
    expect(EIN_N473.spiegel.hiba).toEqual({ offen: true, gesperrt: ["HIBA"] });
  });
  it("tous interrupteurs EIN : verdict serveur = verdict de la porte du client, ligne par ligne", () => {
    _readFromFuerBank({ [JE]: "ein" });
    try {
      for (const [k, fn] of VERDIKT_FAELLE) expect([k, fn, EIN_N473.verdikt[`${k}|${fn}`]]).toEqual([k, fn, clientGesperrt(k, fn)]);
    } finally { _readFromFuerBank({}); }
  });
});

describe("20261111429900 · rejeu, retour AUS, droits", () => {
  it("rejouable : aucune définition ne bouge", () => { expect(DEFS2).toEqual(DEFS); });
  it("retour AUS : la prod mot pour mot", () => {
    const ohne = (e) => { const rest = { ...e }; delete rest.verdikt; return rest; };
    expect(ohne(ZURUECK)).toEqual(ohne(VOR));
  });
  it("le verdict et le contrôle ne sont pas appelables par une session", () => {
    const r = Object.fromEntries(RECHTE.map((x) => [x.f, [x.auth, x.anon]]));
    expect(r["public.plan_sperre_ma_gesperrt(uuid,text,text)"]).toEqual([false, false]);
    expect(r["public.plan_sperre_pruefen(text,date,uuid,jsonb,integer[])"]).toEqual([false, false]);
    expect(r["public.plansperre_streng_codes(uuid)"][1]).toBe(false);
    expect(r["public.plan_sperre_serveur_ein()"][1]).toBe(false);
  });
});
