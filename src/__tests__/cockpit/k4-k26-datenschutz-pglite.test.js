// ============================================================
//  COCKPIT-TEST K4 · Kapitel 26 „Datenschutz und verlässliche Interpretation“ — Server-Seite.
//  PGlite mit ALLEN Migrationen und der Saat (wie supabase db reset).
//  Katalog: docs/COCKPIT-TEST/K4-K26-KATALOG.md. Grün = Wache ; `it.fails` = ROT.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const srv = (d) => SERVER[d] || d;
const U = (i) => `00000000-0000-4000-8000-0000000c26${String(i).padStart(2, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA1 = U(80), MA2 = U(81);

const WERTE = {
  "state:verwaltung": {
    dokumentTypen: [{ id: "fs", name: "Führerschein", kategorie: "qualifikation" }, { id: "au", name: "AU", kategorie: "medizinisch" }],
    maDokumente: [
      { id: "d1", mitarbeiterId: "ma-1", typId: "fs", dateiId: "file-d1" },
      { id: "d2", mitarbeiterId: "ma-2", typId: "au", dateiId: "file-d2", notiz: "Befund" },
      { id: "d3", mitarbeiterId: "ma-2", typId: "fs", dateiId: "file-d3" }],
    urlaubKonto: { "ma-1": { anspruch: 30 }, "ma-2": { anspruch: 24 } },
  },
  "state:notation": {
    bewertungEreignisse: [{ id: "e1", mitarbeiterId: "ma-2", quelle: "stellungnahme", delta: -5, notiz: "intern" }],
    stellungnahmen: [{ id: "s1", betreff: "Absicherung", baustelle: "Probe Gleis", status: "offen", createdAt: "2026-10-10",
      text: "Bericht der Einsatzleitung über Bert", verursacher: ["ma-2"],
      schuldfrage: { "ma-2": { status: "verschuldet", begruendung: "Absicherung nicht aufgebaut" } },
      antworten: { "ma-2": { text: "Ich war da." } } }],
    notenVorschlaege: [], regeln: null,
  },
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const sicht = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await q("select public.app_state_eigen_lesen($1) e", [key]))[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null };
});
const darf = (sub, recht) => als(sub, async () => (await q("select public.authorize($1) ok", [recht]))[0].ok);
const rollenMit = async (recht) => (await q("select array_agg(rolle::text order by rolle::text) r from public.role_permissions where permission = $1", [recht]))[0].r || [];
const recht = async (d, p) => (await q("select 1 from public.role_permissions where rolle::text = $1 and permission = $2", [srv(d), p])).length > 0;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const ma = await q(`insert into public.mitarbeiter (name, source_key, tel, notfall_name, notfall_tel)
    values ('Anna Muster', 'ma-1', '0100 1', 'Kontakt A', '0100 9'), ('Bert Beispiel', 'ma-2', '0100 2', 'Kontakt B', '0100 8')
    returning id, source_key`);
  const MID = Object.fromEntries(ma.map((r) => [r.source_key, r.id]));
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@k26.invalid"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@k26.invalid", ref, name]);
    await q("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [sub, MID[ref]]);
  }
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@k26.invalid"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@k26.invalid", d]);
  }
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  // Eine gemeinsame Schicht : Anna und Bert sind Kollegen.
  const bst = (await q("insert into public.baustellen (source_key, name) values ('bst:k26', 'Probe Gleis') returning id"))[0].id;
  const s = (await q(`insert into public.schichten (source_key, baustelle_id, datum, von, bis, status)
    values ('plan:k26:b0:t0', $1, date '2026-11-02', time '06:00', time '15:00', 'geplant') returning id`, [bst]))[0].id;
  for (const ref of ["ma-1", "ma-2"])
    await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, funktion) values ($1, $2, 'SIPO')", [s, MID[ref]]);
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("K26 · Persönliche Konten und Bereichsrechte", () => {
  it("K26.1 · Konto und zugewiesenes Profil steuern den Zugang ; ein deaktiviertes Konto hat keinen", async () => {
    expect(await darf(KONTO.lohn, "schreiben.lohn")).toBe(true);
    expect(await darf(KONTO.material, "schreiben.lohn")).toBe(false);
    await q("update public.profiles set aktiv = false where id = $1", [KONTO.lohn]);
    expect(await darf(KONTO.lohn, "schreiben.lohn")).toBe(false);
    await q("update public.profiles set aktiv = true where id = $1", [KONTO.lohn]);
  });

  it("K26.2 · die Rollenmatrix unterscheidet Planung, Material, Fuhrpark, Lohn, Personalunterlagen und QM", async () => {
    const bereiche = { Planung: "schreiben.plan", Material: "schreiben.material", Fuhrpark: "schreiben.fuhrpark",
      Lohn: "schreiben.lohn", Personalunterlagen: "schreiben.verwaltung", QM: "schreiben.qm_freigabe" };
    const inhaber = {};
    for (const [b, r] of Object.entries(bereiche)) {
      inhaber[b] = (await rollenMit(r)).join(",");
      expect(inhaber[b], b).not.toBe("");
    }
    expect(new Set(Object.values(inhaber)).size).toBe(Object.keys(bereiche).length);   // sechs verschiedene Kreise
    expect(await recht("material", "schreiben.material")).toBe(true);
    expect(await recht("material", "schreiben.lohn")).toBe(false);
    expect(await recht("lohn", "schreiben.material")).toBe(false);
  });

  it("K26.3 · eine sichtbare Übersicht und ein Schreibrecht sind unterschiedliche Berechtigungen", async () => {
    const leser = await rollenMit("ansicht.plan");
    const schreiber = await rollenMit("schreiben.plan");
    const nurLesen = leser.filter((r) => !schreiber.includes(r));
    expect(nurLesen.length).toBeGreaterThan(0);
    expect(await darf(KONTO.statistiker, "ansicht.plan")).toBe(true);
    expect(await darf(KONTO.statistiker, "schreiben.plan")).toBe(false);
  });

  it("K26.4 · Backend-Regeln ergänzen die Oberfläche : ohne Recht kein Lesen der Zeile, kein Schreiben", async () => {
    const r = await als(KONTO.material, () => q("update public.app_state set value = '{}' where key = 'state:notation' returning key"));
    expect(r).toEqual([]);
    expect((await sicht(KONTO.material, "state:notation")).ganz).toBe(false);
    expect((await sicht(MA1, "state:verwaltung")).ganz).toBe(false);
  });
});

describe("K26 · Sensible Informationen brauchen den passenden Kontext", () => {
  it("K26.5 · der Mitarbeiterzugang ist auf die eigene Arbeit zugeschnitten : kein Profilrecht, nur die eigene Part", async () => {
    expect(await rollenMit("ansicht.plan")).not.toContain("mitarbeiter");
    expect(await darf(MA1, "ansicht.plan")).toBe(false);
    const v = (await sicht(MA1, "state:verwaltung")).wert;
    expect(v.maDokumente.map((d) => d.id)).toEqual(["d1"]);
    expect(v.urlaubKonto).toEqual({ "ma-1": { anspruch: 30 } });
  });

  it("K26.6 · die Schichtzuordnung öffnet keine fremde Personalakte : nur Name, Telefon, Funktionen des Kollegen", async () => {
    const kollege = await als(MA1, () => q("select * from public.team_kontakte where name = 'Bert Beispiel'"));
    expect(kollege).toHaveLength(1);
    expect(kollege[0].tel).toBe("0100 2");
    expect(Object.keys(kollege[0]).sort()).toEqual(["aktiv", "email", "funktionen", "id", "name", "tel"]);
    const zeile = await als(MA1, () => q("select notfall_tel from public.mitarbeiter where source_key = 'ma-2'"));
    expect(zeile).toEqual([]);
    const v = (await sicht(MA1, "state:verwaltung")).wert;
    expect(v.maDokumente.some((d) => d.mitarbeiterId === "ma-2")).toBe(false);
  });

  it("K26.7a · medizinische Unterlagen : ohne Verwaltungsrecht ist die Datei eines medizinischen Dokuments maskiert", async () => {
    expect(await recht("material", "verwaltung.daten_lesen")).toBe(false);
    const v = (await sicht(KONTO.material, "state:verwaltung")).wert;
    const d2 = v.maDokumente.find((d) => d.id === "d2");
    const d3 = v.maDokumente.find((d) => d.id === "d3");
    expect(d2).not.toHaveProperty("dateiId");
    expect(d2).not.toHaveProperty("notiz");
    expect(d3.dateiId).toBe("file-d3");
    expect(v).not.toHaveProperty("urlaubKonto");
  });

  it("K26.7b · interne Bewertung, Vergütung, Gesundheit haben je ein eigenes Recht", async () => {
    const kreise = ["ansicht.notation", "ansicht.lohn", "ansicht.medizinisch"];
    const inhaber = [];
    for (const r of kreise) inhaber.push((await rollenMit(r)).join(","));
    expect(new Set(inhaber).size).toBe(kreise.length);
  });

  it.fails("K26.7c · ROT : ein Büroprofil ohne Menü Notation erhält Stellungnahme-Bericht und Schuld-Begründung", async () => {
    expect(await recht("material", "ansicht.notation")).toBe(false);
    const n = (await sicht(KONTO.material, "state:notation")).wert;
    expect(n.stellungnahmen[0]).not.toHaveProperty("text");
    expect(JSON.stringify(n.stellungnahmen[0].schuldfrage || {})).not.toContain("Absicherung nicht aufgebaut");
  });

  it("K26.7d · Ist-Stand (FRAGE F2) : neun Büroprofile ohne Menü Notation sehen Notenpunkte je Person ; Notfallkontakte sieht, wer `mitarbeiter.select` hat", async () => {
    const ohneMenue = [];
    for (const d of ALLE_PROFILE) {
      if (await recht(d, "ansicht.notation")) continue;
      const n = (await sicht(KONTO[d], "state:notation")).wert;
      if (n && Array.isArray(n.bewertungEreignisse) && n.bewertungEreignisse.some((e) => e.delta === -5)) ohneMenue.push(d);
    }
    const notfall = [];
    for (const d of ALLE_PROFILE) {
      const r = await als(KONTO[d], () => q("select notfall_tel from public.mitarbeiter where source_key = 'ma-2'"));
      if (r.length && r[0].notfall_tel) notfall.push(d);
    }
    const ziel = globalThis.process && globalThis.process.env.K4_MESSUNG;
    if (ziel) fs.appendFileSync(ziel, JSON.stringify({ k: "K26.7d", ohneMenue, notfall }) + "\n");
    expect(ohneMenue).toEqual(["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung",
      "lohn", "material", "lnb", "projektmanager"]);
    expect(notfall).toEqual(ALLE_PROFILE);   // alle 15 Büroprofile lesen den Notfallkontakt jedes MA
    // Der Grund, aus dem K26.7c rot ist, gemessen :
    const m = (await sicht(KONTO.material, "state:notation")).wert.stellungnahmen[0];
    expect(m.text).toBe("Bericht der Einsatzleitung über Bert");
    expect(m.schuldfrage["ma-2"].begruendung).toBe("Absicherung nicht aufgebaut");
  });
});

describe("K26 · Automatik hat verschiedene Bedeutungen", () => {
  it("K26.9 · eine fachliche Entscheidung braucht ihre Freigabe : Vorschlagen und Entscheiden sind getrennte Rechte", async () => {
    const vorschlagen = await rollenMit("schreiben.entscheidung_vorschlag");
    const entscheiden = await rollenMit("schreiben.entscheidung");
    expect(vorschlagen.filter((r) => !entscheiden.includes(r)).length).toBeGreaterThan(0);
  });
});
