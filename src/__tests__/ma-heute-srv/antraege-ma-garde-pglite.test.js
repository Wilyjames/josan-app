// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv · 20261108250600 — LE MITARBEITER NE
//  JUGE PAS SA PROPRE ABWESENHEIT (EI-10 Rückfrage, EI-03 AU nachreichen ;
//  décision de B). Monde complet (toutes les migrations), chemin du client :
//  app_state_eigen_lesen puis app_state_eigen_schreiben. DONNÉES INVENTÉES.
//   ① les gestes légitimes PASSENT : dépôt neuf, AU nachreichen, réponse à une
//     Rückfrage, selbstrueckzug, réécriture sans changement
//   ② l'auto-accord est REFUSÉ : rueckfrage/eingereicht → genehmigt, ligne neuve
//     déjà genehmigt (avec ou sans id)
//   ③ la prolongation et le changement de typ d'une ligne jugée : REFUSÉS
//   ④ chaque geste ne porte QUE ses champs : AU sur un Krank qui a déjà son AU,
//     AU + bis, AU sur un Urlaub, réponse sans texte, réponse hors Rückfrage,
//     reprise d'une ligne tranchée, retrait d'une ligne : REFUSÉS
//   ⑤ la Disposition et le serveur ne sont pas touchés (master accorde)
//   ⑥ personne n'exécute la fonction de garde
//   ⑦ la sonde de C.aud-droits (genehmigt, puis bis après décision) : 42501 ;
//     une ligne neuve qui porte une décision : refusée
//   ⑧ state:sonstige_antraege : retrait et réponse du collègue depuis un état
//     ouvert PASSENT ; « abgelehnt → entfallen » et le Tausch refusé ranimé :
//     REFUSÉS
//   ⑨ la preuve AU (C.aud-droits, 4bnh) : une pièce absente (illisible) ou déposée
//     par un autre compte est refusée ; SA pièce passe — MUTANT ANTR_MUTANT=2
//     (la garde ne regarde plus l'auteur de la pièce) : ⑨ tombe
//  Contre-preuve : ANTR_MUTANT=1 ôte le trigger → ②, ③, ④, ⑦ et ⑧ tombent (le
//  trou mesuré avant la migration).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA1 = "00000000-0000-4000-8000-0000000e1001";
const MA2 = "00000000-0000-4000-8000-0000000e1002";
const DISPO = "00000000-0000-4000-8000-0000000e1d01";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const L = [
  { id: "k1", name: "Anna Muster", maId: "m-1", typ: "krank", von: "2026-11-02", bis: "2026-11-04", status: "genehmigt", erstellt: "2026-11-02T06:00:00Z" },
  { id: "k2", name: "Anna Muster", maId: "m-1", typ: "krank", von: "2026-10-12", bis: "2026-10-13", status: "genehmigt", fileId: "au-alt", fname: "au.pdf", auVorhanden: true },
  { id: "u1", name: "Anna Muster", maId: "m-1", typ: "urlaub", art: "Urlaub", von: "2026-12-01", bis: "2026-12-05", status: "rueckfrage", grund: "Bitte Zeitraum prüfen", erstellt: "2026-11-01T06:00:00Z" },
  { id: "u2", name: "Anna Muster", maId: "m-1", typ: "urlaub", art: "Urlaub", von: "2027-01-04", bis: "2027-01-08", status: "eingereicht", erstellt: "2026-11-05T06:00:00Z" },
  { id: "x1", name: "Bert Beispiel", maId: "m-2", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "eingereicht" }];

async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const zuruecksetzen = () => q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(L)]);
const zeile = async (id) => JSON.parse((await q("select value from public.app_state where key = 'state:antraege'"))[0].value).find((a) => a.id === id);
let letzterCode = null;
/** Le geste du MA par le chemin du client : sa part, modifiée, réécrite. → null si passé, sinon le message. */
async function ma(f, { key = "state:antraege", sub = MA1, reset = zuruecksetzen } = {}) {
  await reset();
  letzterCode = null;
  try {
    await als(sub, async () => {
      const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [key]);
      await q("select public.app_state_eigen_schreiben($1, $2, $3)", [key, JSON.stringify(f(JSON.parse(r.value))), r.version]);
    });
    return null;
  } catch (e) { letzterCode = e.code; return String(e.message); }
}
const SONST = { antraege: [
  { id: "v2", typ: "vorschuss", mitarbeiterId: "m-1", name: "Anna Muster", status: "beantragt", betrag: 100 },
  { id: "s1", typ: "sonstige", mitarbeiterId: "m-1", name: "Anna Muster", status: "abgelehnt" },
  { id: "t1", typ: "tausch", mitarbeiterId: "m-1", zielMitarbeiterId: "m-2", name: "Anna Muster", status: "abgelehnt", kollegeAntwort: "ja" },
  { id: "t2", typ: "tausch", mitarbeiterId: "m-1", zielMitarbeiterId: "m-2", name: "Anna Muster", status: "kollege" }], checkins: [] };
const sonstReset = () => q("insert into public.app_state (key, value, version) values ('state:sonstige_antraege', $1, 1) on conflict (key) do update set value = excluded.value, version = 1", [JSON.stringify(SONST)]);
const sonst = (id, g) => (w) => ({ ...w, antraege: w.antraege.map((a) => (a.id === id ? g(a) : a)) });
const sonstZeile = async (id) => JSON.parse((await q("select value from public.app_state where key = 'state:sonstige_antraege'"))[0].value).antraege.find((a) => a.id === id);
const an = (id, g) => (w) => w.map((a) => (a.id === id ? g(a) : a));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (source_key, name) values ('m-1', 'Anna Muster'), ('m-2', 'Bert Beispiel')");
  await q("insert into auth.users (id, email) values ($1, 'anna@e10.test'), ($2, 'dispo@e10.test'), ($3, 'bert@e10.test')", [MA1, DISPO, MA2]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@e10.test', 'mitarbeiter', 'm-1', 'Anna Muster'), ($2, 'bert@e10.test', 'mitarbeiter', 'm-2', 'Bert Beispiel')", [MA1, MA2]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@e10.test', 'disposition', 'master')", [DISPO]);
  // les pièces : « au-neu » déposée par Anna, « au-bert » par Bert (app_state_ma_dateiautor, comme trg_16_d4_datei_autor)
  await q("insert into public.app_state (key, value, version) values ('file:au-neu', '{}', 1), ('file:au-bert', '{}', 1)");
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:au-neu', $1), ('file:au-bert', $2)", [MA1, MA2]);
  if (process.env.ANTR_MUTANT === "2") {   // ROUGE prouvé : la garde ne regarde plus l'auteur de la pièce
    const src = (await q("select pg_get_functiondef('public.app_state_antraege_ma_garde()'::regprocedure) d"))[0].d;
    const n = src.replace("and d.profil = auth.uid()", "");
    if (n === src) throw new Error("Mutant : motif introuvable");
    await db.exec(n);
  }
  if (process.env.ANTR_MUTANT === "1")   // ROUGE prouvé : sans la garde, le trou d'avant revient
    await q("drop trigger if exists trg_15v_app_state_antraege_ma on public.app_state");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("250600 · state:antraege — le MA dépose, répond, reprend ; il ne juge pas", () => {
  it("① les gestes légitimes passent", async () => {
    expect(await ma((w) => w), "réécriture sans changement").toBeNull();
    expect(await ma((w) => [...w, { id: "n1", typ: "urlaub", art: "Urlaub", name: "Anna Muster", status: "eingereicht", erstellt: "2026-11-08T05:00:00Z", von: "2027-02-01", bis: "2027-02-03" }]), "dépôt neuf").toBeNull();
    expect((await zeile("n1")).status).toBe("eingereicht");
    expect(await ma(an("k1", (a) => ({ ...a, fileId: "au-neu", fname: "AU.pdf", auNachgereicht: { am: "2026-11-08T05:00:00Z", von: "Anna Muster" }, auVorhanden: true }))), "AU nachreichen").toBeNull();
    expect(await zeile("k1")).toMatchObject({ fileId: "au-neu", auVorhanden: true, status: "genehmigt", bis: "2026-11-04" });
    expect(await ma(an("u1", (a) => ({ ...a, status: "eingereicht", rueckfrageAntwort: "Zeitraum stimmt so", rueckfrageAntwortAm: "2026-11-08T05:01:00Z" }))), "réponse à la Rückfrage").toBeNull();
    expect(await zeile("u1")).toMatchObject({ status: "eingereicht", rueckfrageAntwort: "Zeitraum stimmt so", grund: "Bitte Zeitraum prüfen" });
    expect(await ma(an("u2", (a) => ({ ...a, status: "storniert", zurueckGrund: "Termin fällt weg", zurueckgezogenVon: "Anna Muster", zurueckgezogenAm: "2026-11-08T05:02:00Z" }))), "selbstrueckzug").toBeNull();
    expect((await zeile("u2")).status).toBe("storniert");
  });

  it("② l'auto-accord est refusé", async () => {
    expect(await ma(an("u1", (a) => ({ ...a, status: "genehmigt" })))).toMatch(/entscheidet|nur durch/);
    expect((await zeile("u1")).status).toBe("rueckfrage");
    expect(await ma(an("u2", (a) => ({ ...a, status: "genehmigt" })))).toMatch(/nur durch/);
    expect(await ma(an("u1", (a) => ({ ...a, status: "eingereicht", rueckfrageAntwort: "ok", entschieden: "2026-11-08" })))).toMatch(/nur durch/);
    expect(await ma((w) => [...w, { id: "n2", typ: "urlaub", name: "Anna Muster", status: "genehmigt", von: "2027-03-01", bis: "2027-03-02" }])).toMatch(/entscheidet ihn nicht/);
    expect(await ma((w) => [...w, { typ: "urlaub", name: "Anna Muster", status: "genehmigt", von: "2027-03-01", bis: "2027-03-02" }]), "sans id").not.toBeNull();
  });

  it("③ prolongation et changement de typ d'une ligne jugée : refusés", async () => {
    expect(await ma(an("k1", (a) => ({ ...a, bis: "2026-11-30" })))).toMatch(/nur durch .*bis/);
    expect((await zeile("k1")).bis).toBe("2026-11-04");
    expect(await ma(an("k1", (a) => ({ ...a, typ: "urlaub" })))).toMatch(/nur durch/);
    expect(await ma(an("u1", (a) => ({ ...a, von: "2026-11-20" })))).toMatch(/nur durch/);
  });

  it("④ chaque geste ne porte que ses champs", async () => {
    const au = { fileId: "au-neu", fname: "AU.pdf", auVorhanden: true };
    expect(await ma(an("k2", (a) => ({ ...a, ...au }))), "le Krank a déjà son AU").toMatch(/nur durch/);
    expect(await ma(an("k1", (a) => ({ ...a, ...au, bis: "2026-11-30" }))), "AU + prolongation").toMatch(/nur durch/);
    expect(await ma(an("u2", (a) => ({ ...a, ...au }))), "AU sur un Urlaub").toMatch(/nur durch/);
    expect(await ma(an("k1", (a) => ({ ...a, fileId: "au-neu", fname: "AU.pdf" }))), "AU sans auVorhanden").toMatch(/nur durch/);
    expect(await ma(an("u1", (a) => ({ ...a, status: "eingereicht" }))), "réponse sans texte").toMatch(/braucht einen Text/);
    expect(await ma(an("u1", (a) => ({ ...a, status: "eingereicht", rueckfrageAntwort: "x".repeat(1001) }))), "réponse trop longue").toMatch(/braucht einen Text/);
    expect(await ma(an("u2", (a) => ({ ...a, rueckfrageAntwort: "nebenbei" }))), "réponse hors Rückfrage").toMatch(/nur durch/);
    expect(await ma(an("k1", (a) => ({ ...a, status: "storniert", zurueckGrund: "doch nicht" }))), "reprise d'une ligne tranchée").toMatch(/nur durch/);
    expect(await ma(an("u2", (a) => ({ ...a, status: "storniert" }))), "reprise sans motif").toMatch(/nur durch/);
    expect(await ma((w) => w.filter((a) => a.id !== "u2")), "retrait").toMatch(/nicht entfernt/);
    // la ligne d'autrui est hors de sa part (projection) ; la reposer sous son id ne la tranche pas
    const fremd = await ma((w) => [...w, { id: "x1", name: "Bert Beispiel", maId: "m-2", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "genehmigt" }]);
    expect(fremd, "la ligne d'autrui reposée genehmigt").not.toBeNull();
    expect((await zeile("x1")).status).toBe("eingereicht");
  });

  it("⑤ la Disposition et le serveur ne sont pas touchés", async () => {
    await zuruecksetzen();
    const neu = L.map((a) => (a.id === "u1" ? { ...a, status: "genehmigt", entschieden: "2026-11-08T06:00:00Z" } : a.id === "k1" ? { ...a, bis: "2026-11-05" } : a));
    await als(DISPO, () => q("update public.app_state set value = $1 where key = 'state:antraege'", [JSON.stringify(neu)]));
    expect((await zeile("u1")).status).toBe("genehmigt");
    expect((await zeile("k1")).bis).toBe("2026-11-05");
    await q("update public.app_state set value = $1 where key = 'state:antraege'", [JSON.stringify(L)]);   // sans session (semis)
    expect((await zeile("u1")).status).toBe("rueckfrage");
  });

  it("⑥ personne n'exécute la fonction de garde", async () => {
    for (const rolle of ["anon", "authenticated", "service_role"]) {
      const [{ d }] = await q("select has_function_privilege($1, 'public.app_state_antraege_ma_garde()', 'execute') d", [rolle]);
      expect(d, rolle).toBe(false);
    }
  });

  it("⑦ la sonde de C.aud-droits : 42501 ; une ligne neuve ne porte pas de décision", async () => {
    expect(await ma(an("u1", (a) => ({ ...a, status: "genehmigt" })))).not.toBeNull();
    expect(letzterCode).toBe("42501");
    expect(await ma(an("k1", (a) => ({ ...a, bis: "2026-11-30" })))).not.toBeNull();
    expect(letzterCode).toBe("42501");
    expect(await ma((w) => [...w, { id: "n3", typ: "urlaub", name: "Anna Muster", status: "eingereicht", von: "2027-04-01", bis: "2027-04-02", entschieden: "2026-11-08T05:00:00Z", entschiedenVon: "Anna Muster" }])).toMatch(/trägt keine Entscheidung.*entschieden/);
    expect(letzterCode).toBe("42501");
  });

  it("⑧ state:sonstige_antraege : un statut ne part que d'un état ouvert", async () => {
    const S = { key: "state:sonstige_antraege", reset: sonstReset };
    expect(await ma(sonst("v2", (a) => ({ ...a, status: "entfallen", entfallenGrund: "brauche ihn nicht" })), S), "retrait d'une demande ouverte").toBeNull();
    expect((await sonstZeile("v2")).status).toBe("entfallen");
    expect(await ma(sonst("t2", (a) => ({ ...a, status: "beantragt", kollegeAntwort: "ja", kollegeAm: "2026-11-08T05:00:00Z" })), { ...S, sub: MA2 }), "le collègue dit oui").toBeNull();
    expect(await ma(sonst("s1", (a) => ({ ...a, status: "entfallen" })), S), "abgelehnt → entfallen").toMatch(/bereits entschiedener/);
    expect((await sonstZeile("s1")).status).toBe("abgelehnt");
    expect(await ma(sonst("t1", (a) => ({ ...a, status: "beantragt" })), { ...S, sub: MA2 }), "Tausch refusé ranimé").toMatch(/bereits entschiedener/);
    expect(letzterCode).toBe("42501");
    expect((await sonstZeile("t1")).status).toBe("abgelehnt");
  });

  it("⑨ la preuve AU : une pièce absente ou d'un autre est refusée ; la sienne passe", async () => {
    const au = (fileId) => an("k1", (a) => ({ ...a, fileId, fname: "AU.pdf", auNachgereicht: { am: "2026-11-08T05:00:00Z", von: "Anna Muster" }, auVorhanden: true }));
    expect(await ma(au("au-nirgends")), "pièce absente").toMatch(/nur durch/);
    expect(letzterCode).toBe("42501");
    // M3 30.11 (20261130190000) : la pièce d'un autre est refusée dès trg_15 (« fremde Datei »), avant trg_15v
    expect(await ma(au("au-bert")), "pièce de Bert").toMatch(/nur durch|state:antraege: fremde Datei/);
    expect(letzterCode).toBe("42501");
    expect((await zeile("k1")).fileId).toBeUndefined();
    expect(await ma(au("au-neu")), "sa pièce").toBeNull();
    expect((await zeile("k1")).fileId).toBe("au-neu");
  });
});
