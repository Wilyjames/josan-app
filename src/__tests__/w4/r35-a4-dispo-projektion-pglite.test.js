// ============================================================
//  r35 · 27.10.2026 — A4 : NOTATION, FUHRPARK, VERWALTUNG GANZ NUR MIT MENÜ
//  (20261029180500 ; Koordination, Frage 1 und « Alternative »).
//
//  Alle Migrationen in PGlite, ein Konto je Dispo-Profil und ein Mitarbeiter,
//  Rolle `authenticated`, RLS aktiv.
//   ① *.daten_lesen trägt genau, wer das Menü hat (+ Admin, GF) ; ganz liest
//     ausserdem, wer eine benannte Ausnahme trägt (Lesezeile « a|b ») :
//     schreiben.durchfuehrung (notation), schreiben.abschluss (alle drei) ;
//   ② ohne Menü : die Dispo-Projektion — kein Schirm verliert ein gemessenes
//     Feld (VORHER/NACHHER je Profil und Schlüssel), Gesundheit maskiert,
//     Kosten nur mit Statistik/Cockpit, « Quelle fehlt » statt stiller Leere ;
//   ③ Kopplung : Menü vergeben ⇒ ganz lesbar ; Menü entziehen ⇒ Projektion ;
//   ④ lohn schreibt notation weiter (Durchführung) ; über die Projektion
//     schreibt niemand (42501) ; der Mitarbeiter behält seine Part.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { ALLE_PROFILE } from "../../lib/roles.js";

const ERSTE = "20261029180500";
const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const srv = (d) => SERVER[d] || d;
const U = (i) => `00000000-0000-4000-8000-0000000e6${String(i).padStart(3, "0")}`;
const KONTO = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, U(i)]));
const MA = U(90);
const FZ = ["fzliste", "fzzuord", "fzprotokoll", "fzpostfach", "fzfuehrerschein", "fzadac", "fzwartung", "fzereignis",
  "fzfahrten", "fzversicherung", "fzkosten"];
const MENUE = {
  "state:notation": ["notation"], "state:fuhrpark": FZ,
  "state:verwaltung": ["dokumente", "schulungen", "urlaubverw", "psakleidung", "kosten", "medizinisch", "stamm"],
};
const RECHT = { "state:notation": "notation.daten_lesen", "state:fuhrpark": "fuhrpark.daten_lesen", "state:verwaltung": "verwaltung.daten_lesen" };
const AUSNAHME = { "state:notation": ["schreiben.durchfuehrung", "schreiben.abschluss"], "state:fuhrpark": ["schreiben.abschluss"],
  "state:verwaltung": ["schreiben.abschluss"] };

// Die Werte : ein Fall je gemessenem Feld (Messung r35, Bericht an die Koordination 27.10).
const WERTE = {
  "state:notation": {
    stellungnahmen: [{ id: "s1", baustelle: "B1", betreff: "Absicherung", status: "offen", createdAt: "2026-10-01", erstellt: "EL",
      verursacher: ["ma-2"], text: "Kurztext der Stellungnahme", beschreibung: "lang",
      schuldfrage: { "ma-2": { status: "schuld", begruendung: "zu spät", entschiedenAm: "2026-10-02", entschiedenVon: "EL" } },
      antworten: { "ma-2": "meine Antwort" } }],
    bewertungEreignisse: [{ id: "e1", mitarbeiterId: "ma-2", delta: -3, quelle: "durchfuehrung", refId: "x", notiz: "intern" }],
    regeln: { start: 100 }, notenVorschlaege: [{ id: "v1", mitarbeiterId: "ma-2" }], regelnVerlauf: [{ am: "2026-09-01" }],
  },
  "state:fuhrpark": {
    fahrzeuge: [{ id: "f1", kennzeichen: "KA-J 1", name: "Bus 1", typ: "bus", status: "aktiv", tuevBis: "2027-01-01", mitarbeiterId: "ma-2", verbrauch: 9 }],
    zuordnungen: [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "ma-2", von: "2026-10-01", bis: null }],
    protokolle: [{ id: "p1", fahrzeugId: "f1", art: "uebergabe", ts: "2026-10-01T06:00:00Z", widerrufen: false, km: 100, kennzeichen: "KA-J 1",
      maName: "Bert Beispiel", unterschriftId: "u1", wer: "Fuhrpark" }],
    dokumente: [{ id: "fd1", dateiId: "file-fd1", titel: "Fahrzeugschein", dateiName: "schein.pdf", fahrzeugId: "f1", gueltigBis: "2028-01-01" }],
    fuehrerscheine: { "ma-2": { klasse: "C", gueltigBis: "2030-01-01", privatAuto: true, geprueftAm: "2026-09-01" } },
    einstellungen: { verbrauchAuto: 7, verbrauchBus: 10 },
    kfzKosten: [{ id: "k1", art: "reparatur", betrag: 100, fahrzeugId: "f1", datum: "2026-10-03" }],
    versicherungen: [{ id: "vs1", fahrzeugId: "f1", beitrag: 500 }],
    ereignisse: [{ id: "r1", fahrzeugId: "f1", text: "Panne", kosten: 80 }],
    fahrzeugAnfragen: [{ id: "a1", maId: "ma-2", maName: "Bert Beispiel" }],
  },
  "state:verwaltung": {
    maDokumente: [
      { id: "d-fs", mitarbeiterId: "ma-2", typId: "t-fs", ablaufAm: "2027-01-01", ausgestelltAm: "2020-01-01", createdAt: "2026-01-01",
        dateiId: "file-fs", fname: "FS.pdf", notiz: "Notiz", pruefung: { status: "ok", am: "2026-09-01", wer: "Verwaltung" },
        quelle: { art: "nachweis", id: "n1" }, fuehrerschein: { nummer: "B072", klasse: "C", privatAuto: true } },
      { id: "d-med", mitarbeiterId: "ma-2", typId: "t-med", ablaufAm: "2027-02-01", pruefung: { status: "ok" },
        dateiId: "file-med", fname: "G41_Bert.pdf", notiz: "Befund" }],
    dokumentTypen: [{ id: "t-fs", name: "Führerschein", kategorie: "fahrerlaubnis", warnungTage: 30, pflicht: false },
      { id: "t-med", name: "G41", kategorie: "medizinisch", pflicht: true, voraussetzungFuerFunktionen: ["sakra"] }],
    schulungen: [{ id: "sch1", mitarbeiterId: "ma-2", thema: "Sicherung", datum: "2026-10-10", bisDatum: "2026-10-11", von: "08:00", bis: "16:00",
      stundenProTag: 8, kosten: 200 }],
    maFunktionen: { "ma-2": ["sakra"] },
    urlaubFreigaben: [{ antragId: "u1", maId: "ma-2", maName: "Bert Beispiel", von: "2026-11-01", bis: "2026-11-03", status: "offen",
      schichten: [{ baustelle: "B1" }] }],
    kostenPositionen: [{ id: "kp1", kategorie: "material", betrag: 50, datum: "2026-10-05" }],
    urlaubKonto: { "ma-2": { anspruch: 24 } }, urlaubVorlage: { text: "Vorlage" }, medizinischZugriffe: [{ id: "mz1", maId: "ma-2" }],
    psaArtikel: [{ id: "pa1" }], psaBestellungen: [{ id: "pb1", maId: "ma-2" }],
  },
};
const VW_ALLE = ["maDokumente.id", "maDokumente.mitarbeiterId", "maDokumente.typId", "maDokumente.ablaufAm", "maDokumente.ausgestelltAm",
  "maDokumente.createdAt", "maDokumente.pruefung", "maDokumente.quelle", "maDokumente.fuehrerschein", "dokumentTypen",
  "schulungen.id", "schulungen.mitarbeiterId", "schulungen.thema", "schulungen.datum", "schulungen.bisDatum", "schulungen.von",
  "schulungen.bis", "maFunktionen"];
const FZ_ALLE = ["fahrzeuge", "zuordnungen", "protokolle", "dokumente", "fuehrerscheine", "einstellungen"];
const FZ_KOSTEN = ["kfzKosten", "versicherungen", "ereignisse"];
const NOT_ALLE = ["stellungnahmen.id", "stellungnahmen.baustelle", "stellungnahmen.betreff", "stellungnahmen.status", "stellungnahmen.createdAt",
  "stellungnahmen.erstellt", "stellungnahmen.verursacher", "stellungnahmen.text", "stellungnahmen.beschreibung", "stellungnahmen.schuldfrage",
  "bewertungEreignisse.id", "bewertungEreignisse.mitarbeiterId", "bewertungEreignisse.delta", "bewertungEreignisse.quelle", "regeln"];
// Was jeder gemessene Leser OHNE Menü braucht : Schlüssel → Profil → Pfade.
const BEDARF = {
  "state:verwaltung": {
    unterkunft: [...VW_ALLE, "urlaubFreigaben"], fahrgemeinschaft: [...VW_ALLE, "urlaubFreigaben"],
    statistiker: [...VW_ALLE, "kostenPositionen", "schulungen.kosten"], projektmanager: [...VW_ALLE, "kostenPositionen", "schulungen.kosten"],
    kraftstoff: VW_ALLE, fuhrpark: VW_ALLE, material: VW_ALLE, lnb: VW_ALLE,
    lohn: [...VW_ALLE, "urlaubFreigaben", "schulungen.stundenProTag"],
  },
  "state:fuhrpark": {
    teamleiter: [...FZ_ALLE, ...FZ_KOSTEN], statistiker: [...FZ_ALLE, ...FZ_KOSTEN], projektmanager: [...FZ_ALLE, ...FZ_KOSTEN],
    unterkunft: FZ_ALLE, lohn: FZ_ALLE, material: FZ_ALLE, lnb: FZ_ALLE,
  },
  "state:notation": Object.fromEntries(["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung",
    "material", "lnb", "projektmanager"].map((d) => [d, NOT_ALLE])),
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
/** Was das Profil vom Schlüssel sieht : die Zeile, sonst die Part (wie supabase.js). */
/** DROITS-FUITES B2 : la valeur sans les pièces d'un type médical (ou non classé) ni le journal des accès médicaux. */
// 24.12.2026 (20261223674000, ordre COORD4) : sans dokumente.medizinisch.select, le NOM d'un type médical est « Pflichtuntersuchung » ; rien d'autre ne change.
const typNameZu = (w) => (w && Array.isArray(w.dokumentTypen) ? { ...w, dokumentTypen: w.dokumentTypen.map((t) => (t.kategorie === "medizinisch" ? { ...t, name: "Pflichtuntersuchung" } : t)) } : w);
const ohneMedizin = (w) => {
  if (!w || !Array.isArray(w.maDokumente)) return w;
  const frei = new Set((w.dokumentTypen || []).filter((t) => t && t.kategorie && t.kategorie !== "medizinisch").map((t) => t.id));
  const { medizinischZugriffe, ...rest } = w; void medizinischZugriffe;
  return { ...rest, maDokumente: w.maDokumente.filter((x) => !(x && typeof x === "object" && !frei.has(x.typId))) };
};
const sicht = (sub, key) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [key]);
  if (z.length) return { ganz: true, wert: JSON.parse(z[0].value) };
  const e = (await q("select public.app_state_eigen_lesen($1) e", [key]))[0].e;
  return { ganz: false, wert: e && e.value != null ? JSON.parse(e.value) : null, quelleFehlt: !!(e && e.quelle_fehlt) };
});
const pfad = (w, p) => p.split(".").reduce((o, k) => (o == null ? undefined : k === "*" ? Object.values(o) : Array.isArray(o) ? o.map((x) => x && x[k]) : o[k]), w);
// jsonb ordnet die Schlüssel eines Objekts neu : verglichen wird kanonisch.
const kanon = (v) => (Array.isArray(v) ? v.map(kanon) : v && typeof v === "object"
  ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, kanon(v[k])])) : v);
const flach = (v) => (Array.isArray(v) ? v.flat(Infinity) : [v]).filter((x) => x !== undefined && x !== null);
const recht = async (d, p) => (await q("select 1 from public.role_permissions where rolle::text = $1 and permission = $2", [srv(d), p])).length > 0;
const menueVon = async (d) => (await q("select permission from public.role_permissions where rolle::text = $1 and permission like 'ansicht.%'", [srv(d)]))
  .map((r) => r.permission.slice(8));

const VORHER = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await q("insert into auth.users (id, email) values ($1, 'ma@r35a4.test')", [MA]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@r35a4.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA]);
  for (const d of ALLE_PROFILE) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@r35a4.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, 'dispo', $3, $3)", [KONTO[d], d + "@r35a4.test", d]);
  }
  for (const [k, v] of Object.entries(WERTE))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  // VORHER : was jedes Profil heute sieht.
  for (const d of ALLE_PROFILE) { VORHER[d] = {}; for (const k of Object.keys(WERTE)) VORHER[d][k] = await sicht(KONTO[d], k); }
  VORHER.ma = {}; for (const k of Object.keys(WERTE)) VORHER.ma[k] = await sicht(MA, k);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r35 · A4 Dispo-Projektion", () => {
  it("vorher : alle 15 Dispo-Profile lasen die drei Schlüssel ganz", () => {
    for (const d of ALLE_PROFILE) for (const k of Object.keys(RECHT)) expect(VORHER[d][k].ganz, `${d} ${k}`).toBe(true);
  });

  it("① *.daten_lesen = Menü-Inhaber + Admin + GF", async () => {
    const falsch = [];
    for (const d of ALLE_PROFILE) {
      const m = await menueVon(d);
      for (const [k, r] of Object.entries(RECHT)) {
        const soll = ["master", "chefin"].includes(d) || MENUE[k].some((v) => m.includes(v));
        if ((await recht(d, r)) !== soll) falsch.push(`${d}:${r}`);
      }
    }
    expect(falsch).toEqual([]);
    for (const r of Object.values(RECHT)) expect(await recht("lohn", r), "lohn : " + r).toBe(r === "verwaltung.daten_lesen");   // QCM B7 b (30.10.2026) : le Lohn porte le menu « urlaubverw » → verwaltung.daten_lesen (20261031150000)
  });

  it("① ganz lesen nur mit Menü oder benannter Ausnahme (A4, ohne Journal)", async () => {
    const ohne = [];
    for (const d of ALLE_PROFILE) {
      const m = await menueVon(d);
      for (const k of Object.keys(RECHT)) {
        const s = await sicht(KONTO[d], k);
        let darf = MENUE[k].some((v) => m.includes(v));
        for (const a of AUSNAHME[k]) darf = darf || await recht(d, a);
        // DROITS-FUITES B2 (06.11.2026, décision de Proprietaire) : state:verwaltung ENTIÈRE (pièces médicales comprises)
        // seulement avec dokumente.medizinisch.select ; le menu et l'exception « abschluss » ouvrent la part sans le médical.
        if (k === "state:verwaltung") darf = await recht(d, "dokumente.medizinisch.select");
        if (s.ganz !== darf) ohne.push(`${d}:${k}`);
      }
    }
    expect(ohne).toEqual([]);
    for (const k of Object.keys(RECHT)) expect((await sicht(KONTO.lohn, k)).ganz, "lohn (Monatsabschluss) : " + k).toBe(k !== "state:verwaltung");
    // B2 : le Lohn (Monatsabschluss) garde dans la part de state:verwaltung tout ce qui n'est pas médical
    const lohnVw = (await sicht(KONTO.lohn, "state:verwaltung")).wert;
    for (const f of ["urlaubKonto", "urlaubVorlage", "psaArtikel", "kostenPositionen"]) expect(lohnVw, "lohn " + f).toHaveProperty(f);
  });

  it("② kein Schirm verliert ein gemessenes Feld (Projektion ⊇ Leser, vorher/nachher)", async () => {
    const fehlt = [];
    for (const [k, leser] of Object.entries(BEDARF)) for (const [d, pfade] of Object.entries(leser)) {
      const s = await sicht(KONTO[d], k);
      for (const p of pfade) {
        // DROITS-FUITES B2 : la pièce MÉDICALE quitte la lecture de qui n'a pas dokumente.medizinisch.select (décidé) ;
        // tout le reste doit être là comme avant.
        const vorWert = k === "state:verwaltung" && !(await recht(d, "dokumente.medizinisch.select")) ? typNameZu(ohneMedizin(VORHER[d][k].wert)) : VORHER[d][k].wert;
        const vor = JSON.stringify(kanon(flach(pfad(vorWert, p))));
        const nach = JSON.stringify(kanon(flach(pfad(s.wert, p))));
        if (vor !== nach) fehlt.push(`${d} ${k} ${p}: ${vor} → ${nach}`);
      }
    }
    expect(fehlt).toEqual([]);
  });
});

describe("r35 · A4 Dispo-Projektion — was wegfällt, und für wen", () => {
  it("Gesundheit : la pièce médicale n'est plus là du tout (DROITS-FUITES B2), medizinischZugriffe non plus", async () => {
    for (const d of ["kraftstoff", "statistiker", "lnb"]) {
      const v = (await sicht(KONTO[d], "state:verwaltung")).wert;
      const med = v.maDokumente.find((x) => x.id === "d-med"), fs = v.maDokumente.find((x) => x.id === "d-fs");
      // r35 retirait le fichier et la note ; B2 (décision de Proprietaire, 06.11.2026) retire la pièce entière.
      expect(med, d).toBeUndefined();
      expect(fs.dateiId, d + " : ein Führerschein bleibt im Datencenter").toBe("file-fs");
      for (const f of ["medizinischZugriffe", "urlaubKonto", "urlaubVorlage", "psaArtikel", "psaBestellungen"]) expect(v, `${d} ${f}`).not.toHaveProperty(f);
    }
  });

  it("Kosten nur mit Statistik-/Cockpit-Menü", async () => {
    const v = (await sicht(KONTO.kraftstoff, "state:verwaltung")).wert;
    expect(v).not.toHaveProperty("kostenPositionen");
    expect(v.schulungen[0]).not.toHaveProperty("kosten");
    for (const d of ["unterkunft", "material", "lnb"]) {
      const f = (await sicht(KONTO[d], "state:fuhrpark")).wert;
      for (const k of FZ_KOSTEN) expect(f, `${d} ${k}`).not.toHaveProperty(k);
      expect(f, d).not.toHaveProperty("fahrzeugAnfragen");
    }
  });

  it("notation ohne Menü : keine Vorschläge, kein Regelverlauf, keine Antworten", async () => {
    const v = (await sicht(KONTO.kraftstoff, "state:notation")).wert;
    expect(v).not.toHaveProperty("notenVorschlaege");
    expect(v).not.toHaveProperty("regelnVerlauf");
    expect(v.stellungnahmen[0]).not.toHaveProperty("antworten");
    expect(v.bewertungEreignisse[0]).not.toHaveProperty("notiz");
  });

  it("« Quelle fehlt » statt stiller Leere", async () => {
    await q("insert into public.app_state (key, value, version) values ('demo:state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify({ fahrzeugAnfragen: [{ id: "a9" }] })]);
    const s = await sicht(KONTO.lnb, "demo:state:fuhrpark");
    expect(s.ganz).toBe(false);
    expect(s.quelleFehlt).toBe(true);
    expect((await sicht(KONTO.lnb, "state:fuhrpark")).quelleFehlt).toBe(false);
  });

  it("über die Projektion geht nichts verloren (42501 oder folgenlos), die Zeile bleibt ganz", async () => {
    const vorher = (await q("select value, version from public.app_state where key = 'state:verwaltung'"))[0];
    // Die Projektion OHNE ein Feld zurückschreiben (urlaubKonto fehlt in der Sicht) : abgewiesen oder
    // folgenlos — nie ein Verlust. Und eine Änderung an fremden Einträgen : 42501.
    const sichtWert = (await sicht(KONTO.kraftstoff, "state:verwaltung")).wert;
    let r1 = null, f1 = null;
    try { r1 = await als(KONTO.kraftstoff, () => q("select public.app_state_eigen_schreiben('state:verwaltung', $1, $2) r", [JSON.stringify(sichtWert), vorher.version])); }
    catch (e) { f1 = e; }
    expect(f1 ? String(f1.code) : JSON.stringify(r1[0].r)).toMatch(/42501|unveraendert/);
    let f2 = null;
    try {
      await als(KONTO.kraftstoff, () => q("select public.app_state_eigen_schreiben('state:verwaltung', $1, $2)",
        [JSON.stringify({ ...sichtWert, maDokumente: [] }), vorher.version]));
    } catch (e) { f2 = e; }
    if (f2) expect(String(f2.code), "fremde Einträge entfernen").toBe("42501");
    const nach = JSON.parse((await q("select value from public.app_state where key = 'state:verwaltung'"))[0].value);
    expect(nach.maDokumente.map((x) => x.id), "kein fremder Eintrag verloren").toEqual(["d-fs", "d-med"]);
    expect(nach.urlaubKonto, "kein verborgenes Feld verloren").toEqual({ "ma-2": { anspruch: 24 } });
    expect((await q("select value from public.app_state where key = 'state:verwaltung'"))[0].value).toBe(vorher.value);
  });

  it("④ AUSNAHME schreiben.durchfuehrung : lohn liest notation ganz und bucht eine Bewertung", async () => {
    const s = await sicht(KONTO.lohn, "state:notation");
    expect(s.ganz).toBe(true);
    const neu = { ...s.wert, bewertungEreignisse: [...s.wert.bewertungEreignisse, { id: "e-lohn", mitarbeiterId: "ma-2", delta: -1, quelle: "durchfuehrung" }] };
    const r = await als(KONTO.lohn, () => q("update public.app_state set value = $1, version = version + 1 where key = 'state:notation' returning key",
      [JSON.stringify(neu)]));
    expect(r).toHaveLength(1);
    expect(JSON.parse((await q("select value from public.app_state where key = 'state:notation'"))[0].value).bewertungEreignisse.map((e) => e.id))
      .toEqual(["e1", "e-lohn"]);
  });

  it("der Mitarbeiter behält seine Part (MA-Projektion unverändert)", async () => {
    // notation-brett 07.11.2026 (20261107132500, N-3 Wortlaut 32) : le barème `regeln` quitte la part MA de
    // state:notation ; le reste de sa part est inchangé.
    const ohneRegeln = (k, v) => (k === "state:notation" && v && v.wert
      ? { ...v, wert: Object.fromEntries(Object.entries(v.wert).filter(([f]) => f !== "regeln")) } : v);
    const typZu = (k, v) => (k === "state:verwaltung" && v && v.wert ? { ...v, wert: typNameZu(v.wert) } : v);
    for (const k of Object.keys(RECHT)) expect(await sicht(MA, k), k).toEqual(typZu(k, ohneRegeln(k, VORHER.ma[k])));
  });

  it("③ Kopplung : Menü vergeben ⇒ ganz lesbar ; Menü entziehen ⇒ nur noch Projektion", async () => {
    const setzen = (aend) => als(KONTO.master, () => q("select public.rechte_setzen($1::jsonb)", [JSON.stringify(aend)]));
    expect((await sicht(KONTO.lnb, "state:fuhrpark")).ganz).toBe(false);
    await setzen([{ rolle: "ln_manager", recht: "ansicht.fzliste", an: true }]);
    expect(await recht("lnb", "fuhrpark.daten_lesen")).toBe(true);
    expect((await sicht(KONTO.lnb, "state:fuhrpark")).ganz).toBe(true);
    await setzen([{ rolle: "ln_manager", recht: "ansicht.fzliste", an: false }]);
    expect(await recht("lnb", "fuhrpark.daten_lesen")).toBe(false);
    expect((await sicht(KONTO.lnb, "state:fuhrpark")).ganz).toBe(false);
    // ein zweites Menü hält das Recht : verwaltung verliert dokumente, behält stamm … → bleibt ganz
    await setzen([{ rolle: "verwaltung", recht: "ansicht.dokumente", an: false }]);
    expect(await recht("verwaltung", "verwaltung.daten_lesen")).toBe(true);
    await setzen([{ rolle: "verwaltung", recht: "ansicht.dokumente", an: true }]);
    // die Ausnahme hängt am Recht, nicht am Menü : einsatzleiter verliert notation (und notation.daten_lesen),
    // liest den Schlüssel aber ganz weiter (schreiben.durchfuehrung bucht Bewertungen)
    await setzen([{ rolle: "einsatzleiter", recht: "ansicht.notation", an: false }]);
    expect(await recht("einsatzleiter", "notation.daten_lesen")).toBe(false);
    expect((await sicht(KONTO.einsatzleiter, "state:notation")).ganz).toBe(true);
    await setzen([{ rolle: "einsatzleiter", recht: "ansicht.notation", an: true }]);
    expect(await recht("einsatzleiter", "notation.daten_lesen")).toBe(true);
    // gibt der Administrator « abschluss » einem Profil, liest es die drei Schlüssel ganz — state:verwaltung
    // seit DROITS-FUITES B2 ohne die medizinischen Stücke : die Part, aber mit allem anderen (Urlaubskonto …)
    expect((await sicht(KONTO.lnb, "state:verwaltung")).ganz).toBe(false);
    expect((await sicht(KONTO.lnb, "state:verwaltung")).wert).not.toHaveProperty("urlaubKonto");
    await setzen([{ rolle: "ln_manager", recht: "schreiben.abschluss", an: true }]);
    expect((await sicht(KONTO.lnb, "state:fuhrpark")).ganz).toBe(true);
    expect((await sicht(KONTO.lnb, "state:verwaltung")).ganz).toBe(false);
    expect((await sicht(KONTO.lnb, "state:verwaltung")).wert).toHaveProperty("urlaubKonto");
    await setzen([{ rolle: "ln_manager", recht: "schreiben.abschluss", an: false }]);
    expect((await sicht(KONTO.lnb, "state:verwaltung")).ganz).toBe(false);
    expect((await sicht(KONTO.lnb, "state:verwaltung")).wert).not.toHaveProperty("urlaubKonto");
  });

  it("der Rückschnitt läuft einmal : ein Wiederholen nimmt nichts mehr (Guard)", async () => {
    await q("insert into public.role_permissions (rolle, permission) values ('ln_manager', 'verwaltung.daten_lesen') on conflict do nothing");
    const f = migrationsListe().find((x) => x.startsWith(ERSTE));
    await spielen(db, f);
    expect(await recht("lnb", "verwaltung.daten_lesen"), "vom Administrator gesetzt, bleibt").toBe(true);
    await q("delete from public.role_permissions where rolle = 'ln_manager' and permission = 'verwaltung.daten_lesen'");
  });
});
