// ============================================================
//  LÜCKE G20 (Audit 24 #1) · DIE ZWEITE MELDUNG ERGÄNZT DEN FALL — AUCH AM
//  SERVER.
//
//  `nichtkonformitaeten.js` (erfassen, herkunft „meldung“, Zwilling offen)
//  hängt an einen FREMDEN Eintrag `ergaenzungen: [...alt, { von, rolle, am,
//  beschreibung, ref }]` an (Inhaber R3.3, Punkt 5). Keine Teilregel
//  (`nichtkonformitaet*`) und nicht die MA-Regel erlaubten diesen Teil: nur
//  `sicherung` (config.write) kam durch. Die Migration
//  20261109070000 erlaubt NUR das Anhängen: nichts entfernen, nichts ändern,
//  der neue Eintrag trägt `von` und `am` (beim Mitarbeiter: den EIGENEN Namen).
//  Kein Recht wird vergeben oder entzogen; die Regel gilt für die Halter von
//  `nichtkonformitaet_melden`, wie das Erfassen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, aendern as restAendern, eigenAendern, eigenLesen, U } from "./_ma-schreiben.js";

const aendern = async (db, wer, key, fn) => {
  const r = await restAendern(db, wer, key, fn);
  return r.code === "0ROWS" ? eigenAendern(db, wer, key, fn) : r;
};
const K = "state:nichtkonformitaeten";
// 22.11.2026 (n°972, ex-n°32 G20) : contre-épreuves du chemin réel du MA (it « ① » ci-dessous) :
//   G20_OHNE_MIGRATION=1 → la base jouée SANS 20261113432270 (trg_14) ; G20_AUS=1 → read_from sans « nk:zweite_meldung ».
// Dans les deux cas ① doit être ROUGE ; par défaut (migration jouée, AN comme en prod) il est VERT.
const MIG = "20261113432270_g20_nk_zweite_meldung_ergaenzt.sql";
const OHNE = process.env.G20_OHNE_MIGRATION === "1";
const AUS = process.env.G20_AUS === "1";
const PROFILE = ["qm", "einsatzleiter", "fuhrpark", "chefin"];
let db;
const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
const nein = (r, wer) => { expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false); expect(r.code).toBe("42501"); };

const NK = () => [{ id: "NK-1", titel: "Kabel offen", erfasstVon: "Lili Lang", erfasstRolle: "mitarbeiter",
  herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "A-1" }, beschreibung: "Kabel liegt offen",
  bewertung: null, ursache: null, abschluss: null, massnahmen: [],
  ergaenzungen: [{ von: "Otto Ost", rolle: "einsatzleiter", am: "2026-10-30T08:00:00Z", beschreibung: "auch am Tor", ref: null }] }];
const ergaenzt = (e) => (l) => l.map((n) => (n.id === "NK-1" ? { ...n, ergaenzungen: [...(n.ergaenzungen || []), e] } : n));
const E = (von, rolle) => ({ von, rolle, am: "2026-10-30T09:00:00Z", beschreibung: "Absperrung fehlt", ref: null });

beforeAll(async () => {
  db = await baseAufbauen(OHNE ? { ohne: [MIG] } : {});
  let i = 10;
  for (const d of PROFILE) {
    const id = `00000000-0000-4000-8000-0000000c2c${i++}`;
    U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${d}@test`, d]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("G20 · Dispo-Profile mit nichtkonformitaet_melden", () => {
  for (const wer of ["qm", "einsatzleiter", "fuhrpark"]) {
    it(`${wer} hängt eine Ergänzung an einen fremden Fall an → passt`, async () => {
      await setzen(db, K, NK());
      ok(await aendern(db, wer, K, ergaenzt(E("Pia Prüf", wer))), wer);
      const v = (await lesen(db, K)).value;
      expect(v[0].ergaenzungen.map((e) => e.von)).toEqual(["Otto Ost", "Pia Prüf"]);
    });
  }
  it("nur anhängen: ändern, entfernen, ohne `von`, oder zugleich die Beschreibung → abgelehnt", async () => {
    await setzen(db, K, NK());
    nein(await aendern(db, "einsatzleiter", K, (l) => l.map((n) => ({ ...n, ergaenzungen: [{ ...n.ergaenzungen[0], beschreibung: "anders" }] }))), "ändern");
    nein(await aendern(db, "einsatzleiter", K, (l) => l.map((n) => ({ ...n, ergaenzungen: [] }))), "entfernen");
    nein(await aendern(db, "einsatzleiter", K, ergaenzt({ am: "t", beschreibung: "anonym" })), "ohne von");
    nein(await aendern(db, "einsatzleiter", K, (l) => ergaenzt(E("Pia Prüf", "einsatzleiter"))(l).map((n) => ({ ...n, beschreibung: "überschrieben" }))), "Beschreibung");
    nein(await aendern(db, "fuhrpark", K, (l) => l.map((n) => ({ ...n, bewertung: "gering" }))), "bewerten bleibt QM");
    expect((await lesen(db, K)).value).toEqual(NK());
  });
  it("Sicherung (config.write) unverändert frei", async () => {
    await setzen(db, K, NK());
    ok(await aendern(db, "chefin", K, () => []), "chefin");
  });
});

describe("G20 · Mitarbeiter (Regel trg_15)", () => {
  // 09.11 (Audit-Business) : ce qui compte est ce qui RESTE dans la base. Selon le chemin (REST ou
  // app_state_eigen_schreiben), un geste hors règle est refusé OU neutralisé ; jamais il ne s'inscrit.
  const stand = async () => (await lesen(db, K)).value[0].ergaenzungen.map((e) => e.von);
  // 22.11.2026 (n°972, ex-n°32 G20) : l'ancien `it.fails` rejouait un geste PÉRIMÉ — le MA qui écrit
  // sur la fiche d'autrui, ce que la confidentialité interdit depuis le 12.11 (sa part ne porte pas
  // le dossier d'autrui). Le chemin RÉEL : il envoie une fiche NEUVE par app_state_eigen_schreiben ;
  // sous read_from["nk:zweite_meldung"]="an" (AN en prod), trg_14 (20261113432270) la range comme
  // Ergänzung du jumeau ouvert. Couvert en détail par g20-1112/g20-zweite-meldung-server-pglite.
  const schalter = (an) => db.query(an
    ? `insert into public.app_config (key, value) values ('read_from', '{"nk:zweite_meldung":"an"}')
         on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"nk:zweite_meldung":"an"}'`
    : "update public.app_config set value = value - 'nk:zweite_meldung' where key = 'read_from'");
  const MELDUNG = () => ({ id: "NK-20261030-0002", sid: "s-anna-1", titel: "Kabel offen", erfasstVon: "Anna Arndt", erfasstRolle: "mitarbeiter",
    erfasstAm: "2026-10-30T09:00:00Z", herkunft: { art: "meldung", ref: null }, ziel: { art: "baustelle", id: "A-1" },
    beschreibung: "Absperrung fehlt", bewertung: null, ursache: null, abschluss: null, massnahmen: [] });
  it("① der reale Weg (AN) : neue Meldung → EIN Fall, als Ergänzung des Zwillings eingetragen", async () => {
    await db.query("update public.app_state_ma_schalter set scharf = true");
    await schalter(!AUS);
    try {
      await setzen(db, K, NK());
      const vor = await eigenLesen(db, "anna", K);
      expect(vor.value, "le décor : sa part ne porte pas le dossier d'autrui").toEqual([]);
      ok(await eigenAendern(db, "anna", K, (l) => [...(l || []), MELDUNG()]), "anna");
      const v = (await lesen(db, K)).value;
      expect(v.map((n) => n.id), "un seul dossier (pas de doublon)").toEqual(["NK-1"]);
      expect(await stand()).toEqual(["Otto Ost", "Anna Arndt"]);
    } finally { await schalter(false); }
  });
  it("② Vertraulichkeit (Zeuge) : die direkte Geste auf den fremden Fall bleibt ohne Wirkung, AN wie AUS", async () => {
    await db.query("update public.app_state_ma_schalter set scharf = true");
    try {
      for (const an of [true, false]) {
        await schalter(an);
        await setzen(db, K, NK());
        await aendern(db, "anna", K, ergaenzt(E("Anna Arndt", "mitarbeiter")));
        expect(await stand(), an ? "AN" : "AUS").toEqual(["Otto Ost"]);
      }
    } finally { await schalter(false); }
  });
  it("eine fremde Ergänzung entfernen → bleibt", async () => {
    await db.query("update public.app_state_ma_schalter set scharf = true");
    await setzen(db, K, NK());
    await aendern(db, "anna", K, (l) => l.map((n) => ({ ...n, ergaenzungen: [] })));
    expect(await stand()).toEqual(["Otto Ost"]);
  });
  it("ohne `von` → schreibt sich nicht ein", async () => {
    await setzen(db, K, NK());
    await aendern(db, "anna", K, ergaenzt({ rolle: "mitarbeiter", am: "t", beschreibung: "anonym" }));
    expect(await stand()).toEqual(["Otto Ost"]);
  });
  it("im Namen eines anderen → schreibt sich nicht ein", async () => {
    await setzen(db, K, NK());
    await aendern(db, "anna", K, ergaenzt(E("Bert Brandt", "mitarbeiter")));
    expect(await stand()).toEqual(["Otto Ost"]);
  });
});
