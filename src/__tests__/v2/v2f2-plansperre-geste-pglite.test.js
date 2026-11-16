// ============================================================
//  V2.f2 (16.11.2026, DIAG, règle R9 de M4) — essai de geste AVANT la prod
//  de la vague V2. DONNÉES INVENTÉES. Rien n'est posé ni en prod ni au staging.
//
//  Base : toutes les migrations du code en prod (8b2c35a640), droits de
//  production (_basis.js). La carte read_from ENTIÈRE est chargée, pas une
//  clé isolée (leçon HF2.b : une clé voisine peut fermer une écriture) :
//    V1 = carte cible « après V1 » (état prod attendu avant V2) ;
//    V2 = carte cible « après V2 » (+ plan.sperre_serveur, plansperre.je_funktion,
//         funktion.code_normalisieren, smart.auftragsbuch_server, gf:*, josan.gedaechtnis).
//  Les cartes sont lues dans le dossier de contrôle (V2F2_KARTEN) ; sans lui, le
//  banc se saute avec sa raison (jamais un vert inventé).
//
//  Mesures, V1 puis V2, profil par profil :
//   ① planifier (plan_woche_schreiben) : un homme planbar, un gesperrt, un
//      « sperrt auch wenn fehlt », une ancienne graphie (n473) ;
//   ② envoyer : app_state_schreibbar de state:msgs, state:wa, state:notifv2 ;
//   ③ la Plansperre elle-même (le réglage par fonction vit dans state:verwaltung) ;
//   ④ smart.auftragsbuch_server : smart_konto_schreiben / lesen ;
//   ⑤ josan.gedaechtnis : josan_gedaechtnis_schreiben / lesen (favoris).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";

const DIR = process.env.V2F2_KARTEN || "";
const KARTE = (n) => path.join(DIR, `read-from-cible-43-apres-${n}.json`);
const DA = !!DIR && fs.existsSync(KARTE("V1")) && fs.existsSync(KARTE("V2"));
const lade = (n) => { const j = JSON.parse(fs.readFileSync(KARTE(n), "utf8")); return j.read_from || j; };

const U = (n) => `e0000000-0000-4000-8000-00000098${String(n).padStart(4, "0")}`;
const TYPEN = [
  { id: "tSi", name: "Prüfschein SI v2f2", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["100 SI"] },
  { id: "tHelfer", name: "Prüfschein Helfer v2f2", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["200 HELFER"], fehltSperrtFuerFunktionen: ["200 HELFER"] },
  { id: "tHib", name: "Prüfschein HIB v2f2", kategorie: "pruefung", pflicht: false, voraussetzungFuerFunktionen: ["375 HIB"] },
];
const TID = Object.fromEntries(TYPEN.map((t, i) => [t.id, U(1 + i)]));
const MA = [
  ["planbar", ["100 SI"], { tSi: 300 }],
  ["gesperrt", ["100 SI"], { tSi: -10 }],
  ["streng", ["200 HELFER"], {}],
  ["hiba", ["HIBA"], { tHib: -10 }],
];
const MID = Object.fromEntries(MA.map(([k], i) => [k, U(20 + i)]));
const NAME = Object.fromEntries(MA.map(([k]) => [k, "Testperson V2f2 " + k]));
const berlinHeute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
const plusTage = (iso, n) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => plusTage(iso, -((new Date(iso + "T12:00:00Z").getUTCDay() + 6) % 7));
const NAECHSTE = plusTage(montagVon(berlinHeute()), 7);
const zelle = (k, fn) => [fn, NAME[k], "", "", MID[k], "", "", ""];
const woche = (mon, zeilen) => ({ monday: mon, blocks: [{ t: ["Baustelle V2f2"], a: "Gleis 1",
  d: Array.from({ length: 7 }, (_, i) => ["07:00-15:00", "", "", "", "", "", "", "", "", "", "", "", "", `v2f2-${mon}-${i}`]),
  p: zeilen.map((zl) => Array.from({ length: 7 }, (_, i) => { const c = zl.find(([t]) => t === i); return c ? c[1] : null; })), m: [] }] });

// Les profils qui planifient et envoient (droit plan) ; les autres doivent être refusés proprement.
const PLANER = ["master", "chefin", "einsatzleiter", "teamleiter"];
const ANDERE = ["lohn", "qm", "fuhrpark", "material"];
const SENDE_KEYS = ["state:msgs", "state:wa", "state:notifv2"];

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const probe = async (fn) => { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } };
const karteSetzen = (k) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]);
// Un refus attendu ne doit pas casser la transaction de la sonde : chaque appel vit dans un SAVEPOINT.
const versuch = async (fn) => { await db.exec("savepoint v2f2"); try { const x = await fn(); await db.exec("release savepoint v2f2"); return x; } catch (e) { await db.exec("rollback to savepoint v2f2"); throw e; } };
const fehler = (e) => ({ ok: false, code: e.code || "exception", meldung: String(e.message || e).slice(0, 160) });
const planen = (rolle, k, fn) => probe(() => als(db, rolle, async () => {
  try {
    const [{ r }] = await versuch(() => q("select public.plan_woche_schreiben($1, $2::jsonb, null) r", ["V2F2-" + NAECHSTE, JSON.stringify(woche(NAECHSTE, [[[0, zelle(k, fn)]]]))]));
    const n = (await q("select count(*)::int n from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 and z.gemeldet_mitarbeiter_id is not null", ["V2F2-" + NAECHSTE]))[0].n;
    return { ok: !!r.ok, code: r.code || null, meldung: r.meldung || null, geschrieben: n };
  } catch (e) { return { ...fehler(e), geschrieben: 0 }; }
}));
const schreibbar = (rolle, keys) => als(db, rolle, async () => Object.fromEntries((await q(
  "select k, public.app_state_schreibbar(k) s from unnest($1::text[]) k", [keys])).map((r) => [r.k, r.s])));
const smart = (rolle) => probe(() => als(db, rolle, async () => {
  try {
    const w = await versuch(() => q("select public.smart_konto_schreiben('auftraege', '[{\"id\":\"v2f2\"}]'::jsonb, 0) r"));
    const l = await versuch(() => q("select public.smart_konto_lesen('auftraege') r"));
    return { ok: true, schreiben: w[0].r, lesen: l[0].r };
  } catch (e) { return fehler(e); }
}));

// ⑤ josan.gedaechtnis (ajouté 16.11 14:2xZ, demande M4) : l'historique, les favoris et les veilles de l'assistant, par compte.
const gedaechtnis = (rolle) => probe(() => als(db, rolle, async () => {
  try {
    const w = await versuch(() => q("select public.josan_gedaechtnis_schreiben('favoriten', '[\"Wer arbeitet heute?\"]'::jsonb, 0) r"));
    const l = await versuch(() => q("select public.josan_gedaechtnis_lesen('favoriten') r"));
    return { ok: true, schreiben: w[0].r, lesen: l[0].r };
  } catch (e) { return fehler(e); }
}));

const messen = async () => {
  const m = { plan: {}, senden: {}, verwaltung: {}, smart: {}, gedaechtnis: {} };
  for (const r of [...PLANER, ...ANDERE]) {
    m.plan[r] = {};
    for (const [k, fn] of [["planbar", "100 SI"], ["gesperrt", "100 SI"], ["streng", "200 HELFER"], ["hiba", "375 HIB"]]) m.plan[r][k] = await planen(r, k, fn);
    m.senden[r] = await schreibbar(r, SENDE_KEYS);
    m.verwaltung[r] = (await schreibbar(r, ["state:verwaltung"]))["state:verwaltung"];
    m.smart[r] = await smart(r);
    m.gedaechtnis[r] = await gedaechtnis(r);
  }
  return m;
};

let V1, V2;
beforeAll(async () => {
  if (!DA) return;
  db = await basisAufbauen();
  await db.exec("set session_replication_role = replica");
  for (const t of TYPEN) await q(`insert into public.dokument_typen (id, name, kategorie, pflicht, voraussetzung_fuer_funktionen, source_key, daten)
      values ($1, $2, 'sonstiges', false, $3, $4, $5::jsonb)`, [TID[t.id], t.name, t.voraussetzungFuerFunktionen, t.id, JSON.stringify(t)]);
  for (const [k, fn, docs] of MA) {
    await q("insert into public.mitarbeiter (id, name, funktionen) values ($1, $2, $3)", [MID[k], NAME[k], fn]);
    for (const [t, n] of Object.entries(docs)) await q("insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, current_date + $3::int)", [MID[k], TID[t], n]);
  }
  await db.exec("set session_replication_role = origin");
  await karteSetzen(lade("V1")); V1 = await messen();
  await karteSetzen(lade("V2")); V2 = await messen();
  fs.writeFileSync(path.join(DIR || ".", "..", "v2f2-mesure.json"), JSON.stringify({ V1, V2 }, null, 1));
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe.skipIf(!DA)("V2.f2 · le geste sous la carte V2 entière", () => {
  it("① les profils du plan : un homme planbar s'écrit, V1 comme V2", () => {
    for (const r of PLANER) for (const m of [V1, V2]) expect(m.plan[r].planbar, r).toMatchObject({ ok: true, geschrieben: 1 });
  });
  it("① V2 : l'AJOUT d'un gesperrt est refusé proprement (nicht_planbar, phrase sans nom, rien d'écrit) ; V1 l'écrivait", () => {
    for (const r of PLANER) {
      expect(V1.plan[r].gesperrt, r).toMatchObject({ ok: true, geschrieben: 1 });
      expect(V2.plan[r].gesperrt, r).toMatchObject({ ok: false, code: "nicht_planbar", geschrieben: 0 });
      expect(V2.plan[r].gesperrt.meldung, r).toMatch(/^Mitarbeiter nicht planbar \(Plansperre/);
      expect(V2.plan[r].gesperrt.meldung, r).not.toContain("Testperson");
    }
  });
  it("① V2 : « sperrt auch wenn fehlt » (je_funktion) et l'ancienne graphie (n473) sont jugés au serveur", () => {
    for (const r of PLANER) {
      expect(V2.plan[r].streng, r).toMatchObject({ ok: false, code: "nicht_planbar", geschrieben: 0 });
      expect(V2.plan[r].hiba, r).toMatchObject({ ok: false, code: "nicht_planbar", geschrieben: 0 });
    }
  });
  it("① les profils sans droit de plan restent refusés, rien d'écrit, V1 comme V2 (aucun droit ouvert par la vague)", () => {
    for (const r of ANDERE) for (const k of ["planbar", "gesperrt", "streng", "hiba"]) for (const m of [V1, V2]) {
      expect(m.plan[r][k].ok, `${r} ${k}`).toBe(false);
      expect(m.plan[r][k].geschrieben, `${r} ${k}`).toBe(0);
    }
  });
  it("① CONSTAT mesuré : sans droit de colonne (fuhrpark, material), un homme gesperrt répond « nicht_planbar » au lieu de « spalten_recht » sous V2 (la Plansperre est jugée avant le droit de colonne) — refus et rien d'écrit dans les deux cas", () => {
    for (const r of ["fuhrpark", "material"]) {
      expect(V1.plan[r].gesperrt.code, r).toBe("spalten_recht");
      expect(V2.plan[r].gesperrt.code, r).toBe("nicht_planbar");
      expect(V2.plan[r].planbar.code, r).toBe("spalten_recht");
    }
    for (const r of ["lohn", "qm"]) for (const k of ["planbar", "gesperrt"]) expect(V2.plan[r][k].code, `${r} ${k}`).toBe(V1.plan[r][k].code);
  });
  it("② envoyer : state:msgs, state:wa, state:notifv2 s'écrivent pour les profils du plan, V2 = V1 (pas de « unvollständig » venu de V2)", () => {
    for (const r of PLANER) {
      expect(V2.senden[r], r).toEqual(V1.senden[r]);
      expect(V2.senden[r], r).toEqual(Object.fromEntries(SENDE_KEYS.map((k) => [k, true])));
    }
    for (const r of ANDERE) expect(V2.senden[r], r).toEqual(V1.senden[r]);
  });
  it("③ le réglage de la Plansperre (state:verwaltung) : V2 = V1 pour chaque profil", () => {
    for (const r of [...PLANER, ...ANDERE]) expect(V2.verwaltung[r], r).toBe(V1.verwaltung[r]);
  });
  it("④ smart.auftragsbuch_server : V1 refuse (42501, clé AUS), V2 écrit et relit sur le compte", () => {
    for (const r of [...PLANER, ...ANDERE]) {
      expect(V1.smart[r], r).toMatchObject({ ok: false, code: "42501" });
      expect(V2.smart[r].ok, `${r} ${JSON.stringify(V2.smart[r])}`).toBe(true);
      expect(V2.smart[r].lesen.wert, r).toEqual([{ id: "v2f2" }]);
    }
  });
  it("⑤ josan.gedaechtnis : V1 refuse (42501, clé AUS), V2 écrit et relit les favoris sur le compte", () => {
    for (const r of [...PLANER, ...ANDERE]) {
      expect(V1.gedaechtnis[r], r).toMatchObject({ ok: false, code: "42501" });
      expect(V2.gedaechtnis[r].ok, `${r} ${JSON.stringify(V2.gedaechtnis[r])}`).toBe(true);
      expect(V2.gedaechtnis[r].lesen.wert, r).toEqual(["Wer arbeitet heute?"]);
    }
  });
});
