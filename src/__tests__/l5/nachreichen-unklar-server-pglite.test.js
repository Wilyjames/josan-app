// ============================================================
//  M3 (30.11.2026) · banc serveur de ma:nachreichen_unklar_1130 (M9 L5-v2, C40) — la réserve de la relecture :
//  l'écriture qu'un Mitarbeiter produit par « Datei nachreichen » (ProfilMaquette.jsx dateiNachreichen :
//  anhangOderOhneNetz → nachreichenZiel → setQualis = qualisZumSchreiben → sSet) passe-t-elle les gardes
//  serveur de state:qualis (RLS, déclencheurs trg_15/16/17/19…, portes app_state) ?
//  PGlite, TOUTES les migrations, CLIENT RÉEL (supabase.js, lib/storage.js, lib/files.js) contre la porte
//  PostgREST jouée (w4/_pglite-rest.js), droits de PROD :
//   · role_permissions = supabase/baseline/rollenrechte-produktion.json ;
//   · read_from = la carte de prod relevée le 30.11.2026 (./prod-karte-1130.json : 1227 clés, sans les
//     horodatages « :seit » ; ma:nachreichen_unklar_1130 y est ABSENTE = AUS), au serveur ET au client ;
//   · app_state_ma_schalter, c15, matrix, c12 : comme relevés en prod (tout scharf, c12 non).
//   (a) AN : le fichier d'une pièce contrôlée « unklar » / « ungültig » part en pièce NOUVELLE
//       (nachgereichtFuer) — le geste réel passe, et le même geste en CAS nu (w4/_ma-schreiben.js) aussi ;
//   (b) AUS : les écritures d'hier (ligne partie sans réseau, addQuali avec fichier) passent toujours ;
//   (c) une MA n'écrit pas, par ce chemin, une pièce pour un autre : maId d'un autre, id d'une pièce
//       d'un autre, sans maId — refusés PAR LE SERVEUR (403 de la porte), et la part de l'autre reste à l'octet.
//  La porte que le client prend : state:qualis est cachée à la MA (droits-fuites B1), il écrit SA part par
//  rpc/app_state_eigen_schreiben (CAS sur la version lue), que trg_15 (règle « liste », eigen id:maId) juge ;
//  le fichier part avant, en file:<id> (règle « datei », datei:eigene_mit_rolle = an).
//  (c') DÉFAUT OBSERVÉ hors du chemin de M9 : citer le fileId d'autrui ouvrait sa lecture. FERMÉ par
//       20261130190000 (trg_15 : un fileId cité à neuf est un dépôt de CE compte, ou pas encore arrivé).
//  (d)–(f) les chemins légitimes que cette garde laisse : pièce déposée par la Verwaltung pour la MA (et la MA
//       qui réécrit sa part sans toucher ce fileId), la Verwaltung qui lit les fichiers de tous, la file hors
//       ligne (la liste avant le binaire).
//  (g) le même circuit sur state:antraege (demande neuve citant le fichier d'autrui) : fermé par la même garde.
//  (g') 20261130195000 : sur state:antraege, réécrire « name » d'une demande qui cite une pièce d'autrui n'est plus
//       une « citation inchangée ».
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { baseAufbauen, setzen, lesen, schreiben, U } from "../w4/_ma-schreiben.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__nruRest || (globalThis.__nruRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__nruRest || (globalThis.__nruRest = await import("../w4/_pglite-rest.js"));

const Q = "state:qualis";
const SCHALTER = "ma:nachreichen_unklar_1130";
const PROD = JSON.parse(fs.readFileSync(new URL("./prod-karte-1130.json", import.meta.url), "utf8"));
const ROLLEN = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));

const START = [
  { id: "q-a1", maId: "anna-a", name: "Kran", ablauf: "2027-01-31", fileId: "f-a1", fname: "kran.pdf" },
  { id: "q-a2", maId: "anna-a", name: "Stapler", ablauf: "", dateiNachreichen: true },                  // partie sans réseau
  { id: "q-a3", maId: "anna-a", name: "Schweißerschein", ablauf: "2027-03-31", fileId: "f-a3", fname: "alt.pdf" },   // reprise au lieu (dok-a3)
  { id: "q-b1", maId: "bert-b", name: "Gerüst", ablauf: "2027-05-31", fileId: "f-b1", fname: "bert.pdf" },
];
const TYPEN = [{ id: "typ-sw", name: "Schweißerschein", kategorie: "sonstiges" }, { id: "typ-eh", name: "Ersthelfer", kategorie: "sonstiges", ausNachweis: true }];
const DOKS = [
  { id: "dok-a3", typId: "typ-sw", mitarbeiterId: "anna-a", ablaufAm: "2027-03-31", quelle: { art: "qualis", id: "q-a3" },
    pruefung: { status: "unklar", am: "2026-11-28T09:00:00Z", wer: "Verwaltung" }, createdAt: "2026-11-20T08:00:00Z" },
  { id: "dok-a4", typId: "typ-eh", mitarbeiterId: "anna-a", ablaufAm: "2027-06-30",
    pruefung: { status: "ungueltig", am: "2026-11-28T09:05:00Z", wer: "Verwaltung" }, createdAt: "2026-11-21T08:00:00Z" },
  { id: "dok-b1", typId: "typ-eh", mitarbeiterId: "bert-b", ablaufAm: "2027-02-28",
    pruefung: { status: "unklar", am: "2026-11-28T09:10:00Z", wer: "Verwaltung" }, createdAt: "2026-11-22T08:00:00Z" },
];
/** Ce que l'écran de la MA lit de la Verwaltung : ses pièces (useVerwaltung, part MA). */
const verwFuer = (maId) => ({ dokumentTypen: TYPEN, maDokumente: DOKS.filter((d) => d.mitarbeiterId === maId) });
const DATEI = (name) => ({ name, type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQKJeLjz9MK" + Buffer.from(name).toString("base64") });

import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;
const admin = async (text, p) => {
  await ruhe(); await G.reihe(async () => {}); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const server = async () => (await lesen(G.db, Q)).value;
const bertTeil = async () => (await server()).filter((x) => x && x.maId === "bert-b");
const ab = (n0) => G.protokoll.slice(n0);
// les refus du magasin (app_state : clés, fichiers, index) ; la lecture des droits du client par la porte jouée
// (role_permissions « rolle, permission ») échoue dans le banc pour une raison de la porte jouée, hors sujet ici
const fehler = (n0) => ab(n0).filter((p) => p.status >= 400 && (p.key || p.tabelle === "app_state"));
const tuer = (n0, status) => ab(n0).filter((p) => p.rpc === "app_state_eigen_schreiben" && p.key === Q && p.status === status);

let karte = { ...PROD };
async function schalter(an) {
  karte = an ? { ...PROD, [SCHALTER]: "an" } : { ...PROD };
  await admin("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(karte)]);
}

// la Verwaltung (compte bureau : role disposition, drole verwaltung — comme w4/r34), pour (d)–(e)
const VERW = "00000000-0000-4000-8000-0000000a4a09";
const KONTO = { ...U, verw: VERW };
const lsMaps = new Map();
async function geraet(wer) {
  vi.resetModules();
  G.anmelden(KONTO[wer]);
  if (!lsMaps.has(wer)) lsMaps.set(wer, new Map());
  const ls = lsMaps.get(wer);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../data/backendFlag.js"))._readFromFuerBank(karte);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(wer === "verw" ? { name: "Verwaltung", drole: "verwaltung" }
    : { name: wer === "anna" ? "Anna Arndt" : "Bert Brandt", drole: "mitarbeiter" });
  const F = await import("../../lib/files.js");
  const N = await import("../../modules/ma-profil/nachweisStand.js");
  const B = await import("../../lib/befaehigungen.js");
  return { S, F, N, B, maId: wer === "anna" ? "anna-a" : wer === "bert" ? "bert-b" : null };
}

/** Le geste de ProfilMaquette `dateiNachreichen`, pas à pas, avec le client réel. `maId` = me.id (falsifiable en (c)). */
async function nachreichen(D, id0, { neuId, maId = D.maId, verw = verwFuer(D.maId), name = "neu.pdf", liste = null } = {}) {
  const roh = await D.S.sGet(Q, null);
  const qualis = D.B.nachweisSicht(roh, verw);
  const fileId = "f-" + neuId;
  const a = await D.F.anhangOderOhneNetz(fileId, DATEI(name));
  const nz = D.N.nachreichenZiel(qualis, id0, fileId, name, { neuId, maId });
  const wert = D.B.qualisZumSchreiben(liste ? liste(nz.liste) : nz.liste, roh);   // App.jsx setQualis
  try { await D.S.sSet(Q, wert); await ruhe(); return { ok: true, a, roh, qualis, nz, wert, fileId }; }
  catch (e) { await ruhe(); return { ok: false, a, roh, qualis, nz, wert, fileId, e: String((e && e.message) || e), code: e && e.code }; }
}

beforeAll(async () => {
  for (const k of ["warn", "log", "info", "error"]) vi.spyOn(console, k).mockImplementation(() => {});
  G.db = await baseAufbauen();
  // les droits de prod remplacent la semence (monde de banc seulement)
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(ROLLEN.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  await admin("insert into auth.users (id, email) values ($1, 'verw@test')", [VERW]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'verw@test', 'disposition', 'verwaltung')", [VERW]);
  await admin("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true, teil_scharf = true, feld_scharf = true, lesen_scharf = true");
  await admin("update public.app_state_c15_schalter set scharf = true where tuer in ('e16','e18','e20','e42_40','e19','e21','e22_14','e16_01','e22_12','e42_43','e42_42','e18_01','e23','e19_01','e21_02')");
  await admin("update public.app_state_matrix_schalter set scharf = true, schreiben_scharf = true");
  await admin("update public.app_state_c12_schalter set scharf = false");
  await admin("update public.app_state_ma_schreibregel set scharf = true where muster in ('state:qualis', 'file:*')");
  await schalter(false);
  await setzen(G.db, Q, START);
  for (const f of ["f-a1", "f-a3"]) await setzen(G.db, "file:" + f, DATEI(f + ".pdf"));
  await setzen(G.db, "file:f-b1", DATEI("bert.pdf"));
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

describe("ma:nachreichen_unklar_1130 · l'écriture de la MA passe les gardes serveur de state:qualis (droits de prod)", () => {
  it("le monde : la carte de prod sans la clé (AUS), la règle MA de state:qualis armée, la ligne cachée à la MA", async () => {
    expect(PROD[SCHALTER]).toBeUndefined();
    expect(Object.keys(PROD).length).toBeGreaterThan(1000);
    expect(PROD["datei:eigene_mit_rolle"]).toBe("an");
    const r = await admin("select regel::text r, scharf from public.app_state_ma_schreibregel where muster = 'state:qualis'");
    expect(r[0].scharf).toBe(true);
    expect(JSON.parse(r[0].r)).toEqual({ form: "liste", eigen: "id:maId" });
    const D = await geraet("anna");
    expect(D.N.nachreichenUnklarAn()).toBe(false);
    const sicht = await D.S.sGet(Q, null);
    expect(sicht.map((x) => x.id).sort()).toEqual(["q-a1", "q-a2", "q-a3"]);   // sa part, jamais celle de Bert
  }, 300000);

  it("(b) AUS : la ligne partie sans réseau reçoit son fichier (qualisDateiNachgereicht) — passe, comme hier", async () => {
    await schalter(false);
    const D = await geraet("anna");
    const bert0 = await bertTeil();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a2", { neuId: "aus-1", name: "stapler.pdf" });
    expect(r.a.gespeichert).toBe(true);
    expect(r.nz.nachweisId).toBe("q-a2");
    expect(r.ok, r.e).toBe(true);
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(tuer(n0, 200).length, "la porte de la part (app_state_eigen_schreiben, CAS sur la version lue)").toBe(1);
    const v = await server();
    const q2 = v.find((x) => x.id === "q-a2");
    expect(q2).toEqual({ id: "q-a2", maId: "anna-a", name: "Stapler", ablauf: "", fileId: "f-aus-1", fname: "stapler.pdf" });
    expect(v.some((x) => x.nachgereichtFuer)).toBe(false);
    expect(await bertTeil()).toEqual(bert0);
    expect((await lesen(G.db, "file:f-aus-1")).value.name).toBe("stapler.pdf");
  }, 300000);

  it("(b) AUS : addQuali avec fichier (pièce neuve d'hier) — passe", async () => {
    await schalter(false);
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    const a = await D.F.anhangOderOhneNetz("f-add-1", DATEI("ersthelfer.pdf"));
    expect(a.gespeichert).toBe(true);
    const roh = await D.S.sGet(Q, null);
    const qualis = D.B.nachweisSicht(roh, verwFuer("anna-a"));
    const { qualisMit } = await import("../../lib/qualisStand.js");
    const neu = { id: "q-add-1", maId: "anna-a", name: "Ersthelfer", ablauf: "2028-01-31", fileId: "f-add-1", fname: "ersthelfer.pdf" };
    const liste = qualisMit(qualis, neu);   // ProfilMaquette addQuali
    await D.S.sSet(Q, D.B.qualisZumSchreiben(liste, roh)); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(tuer(n0, 200).length, "la porte de la part (app_state_eigen_schreiben, CAS sur la version lue)").toBe(1);
    expect((await server()).find((x) => x.id === "q-add-1")).toEqual(neu);
  }, 300000);

  it("(a) AN : addQuali avec fichier neuf — passe (la garde fileId de 20261130190000 le laisse : dépôt de ce compte)", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    expect((await D.F.anhangOderOhneNetz("f-add-an", DATEI("an-neu.pdf"))).gespeichert).toBe(true);
    const roh = await D.S.sGet(Q, null);
    const { qualisMit } = await import("../../lib/qualisStand.js");
    const neu = { id: "q-add-an", maId: "anna-a", name: "Kran2", ablauf: "2028-03-31", fileId: "f-add-an", fname: "an-neu.pdf" };
    await D.S.sSet(Q, D.B.qualisZumSchreiben(qualisMit(D.B.nachweisSicht(roh, verwFuer("anna-a")), neu), roh)); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(tuer(n0, 200).length).toBe(1);
    expect((await server()).find((x) => x.id === "q-add-an")).toEqual(neu);
  }, 300000);

  it("(a) AN : la pièce reprise « unklar » (dok-a3, ersetzt q-a3) — le fichier part en pièce NOUVELLE et passe", async () => {
    await schalter(true);
    const D = await geraet("anna");
    expect(D.N.nachreichenUnklarAn()).toBe(true);
    const bert0 = await bertTeil();
    const vor = await server();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a3", { neuId: "an-1", name: "schweiss-neu.pdf" });
    const zeile = r.qualis.find((x) => x.id === "q-a3");
    expect(zeile.ausDokument).toBe("dok-a3");
    expect(D.N.dateiNachreichenMoeglich(zeile, D.N.nachweisPruefung(zeile, verwFuer("anna-a")))).toBe(true);   // le bouton est là
    expect(r.nz.nachweisId).toBe("an-1");
    expect(r.ok, r.e).toBe(true);
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(tuer(n0, 200).length, "la porte de la part (app_state_eigen_schreiben, CAS sur la version lue)").toBe(1);
    const v = await server();
    expect(v.find((x) => x.id === "an-1")).toEqual({ id: "an-1", maId: "anna-a", name: "Schweißerschein", ablauf: "2027-03-31",
      fileId: "f-an-1", fname: "schweiss-neu.pdf", nachgereichtFuer: "dok-a3" });
    expect(v.find((x) => x.id === "q-a3")).toEqual(vor.find((x) => x.id === "q-a3"));   // la pièce contrôlée reste telle quelle
    expect(v.length).toBe(vor.length + 1);
    expect(await bertTeil()).toEqual(bert0);
  }, 300000);

  it("(a) AN : la pièce du lieu « ungültig » (dok-a4, type ausNachweis, sans entrée libre) — passe", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const bert0 = await bertTeil();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "dok-a4", { neuId: "an-2", name: "eh-neu.pdf" });
    expect(D.N.nachweisPruefung(r.qualis.find((x) => x.id === "dok-a4"), verwFuer("anna-a")).status).toBe("ungueltig");
    expect(r.ok, r.e).toBe(true);
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(tuer(n0, 200).length, "la porte de la part (app_state_eigen_schreiben, CAS sur la version lue)").toBe(1);
    expect((await server()).find((x) => x.id === "an-2")).toEqual({ id: "an-2", maId: "anna-a", name: "Ersthelfer", ablauf: "2027-06-30",
      fileId: "f-an-2", fname: "eh-neu.pdf", nachgereichtFuer: "dok-a4" });
    expect(await bertTeil()).toEqual(bert0);
  }, 300000);

  it("(a) AN : la même valeur en CAS nu sur la version lue (w4/_ma-schreiben.js schreiben) — passe", async () => {
    await schalter(true);
    const vor = await server();
    const anna = vor.filter((x) => x.maId === "anna-a");
    const neu = { id: "an-3", maId: "anna-a", name: "Kran", ablauf: "2027-01-31", fileId: "f-an-3", fname: "kran2.pdf", nachgereichtFuer: "dok-a3" };
    const r = await schreiben(G.db, "anna", Q, [...anna, neu]);
    expect(r.ok, r.message).toBe(true);
    const v = await server();
    expect(v.find((x) => x.id === "an-3")).toEqual(neu);
    expect(v.filter((x) => x.maId === "bert-b")).toEqual(vor.filter((x) => x.maId === "bert-b"));
  }, 300000);

  it("(c) AN : une pièce nachgereicht au nom d'un AUTRE (maId falsifié) — refusée, la part de Bert intacte", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const vor = await server();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a3", { neuId: "fremd-1", maId: "bert-b", name: "fremd.pdf" });
    expect(r.nz.liste.find((x) => x.id === "fremd-1").maId).toBe("bert-b");
    expect(r.ok).toBe(false);
    expect(tuer(n0, 403)[0].fehler).toMatch(/neuer Eintrag gehört nicht zum eigenen Bereich/);   // le SERVEUR refuse
    const v = await server();
    expect(v.some((x) => x.id === "fremd-1")).toBe(false);
    expect(v).toEqual(vor);
  }, 300000);

  it("(c) AN : une pièce qui prend l'id d'une pièce de Bert (q-b1) — refusée, Bert intact", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const vor = await server();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a3", { neuId: "q-b1", name: "fremd2.pdf" });
    expect(r.ok).toBe(false);
    expect(tuer(n0, 403)[0].fehler).toMatch(/fremder Eintrag wird nicht verändert/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(c) AN : une pièce sans maId — refusée", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const vor = await server();
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a3", { neuId: "ohne-1", name: "ohne.pdf",
      liste: (l) => l.map((x) => { if (x.id !== "ohne-1") return x; const y = { ...x }; delete y.maId; return y; }) });
    expect(r.wert.find((x) => x.id === "ohne-1").maId).toBeUndefined();
    expect(r.ok).toBe(false);
    expect(tuer(n0, 403)[0].fehler).toMatch(/neuer Eintrag gehört nicht zum eigenen Bereich/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(c) AN : même visant la pièce contrôlée de Bert (dok-b1), le chemin n'écrit qu'au nom de la MA (maId = me.id)", async () => {
    await schalter(true);
    const D = await geraet("anna");
    const bert0 = await bertTeil();
    // l'écran de la MA ne voit jamais dok-b1 (sa part) ; on la lui MET sous les yeux pour éprouver la règle de maId
    const r = await nachreichen(D, "dok-b1", { neuId: "an-4", name: "b-ziel.pdf", verw: { dokumentTypen: TYPEN, maDokumente: DOKS } });
    expect(r.nz.liste.find((x) => x.id === "an-4").maId).toBe("anna-a");
    expect(r.ok, r.e).toBe(true);
    expect(await bertTeil()).toEqual(bert0);
    expect((await server()).find((x) => x.id === "an-4").maId).toBe("anna-a");
  }, 300000);

  // DÉFAUT OBSERVÉ, HORS DU CHEMIN DE M9 (nachreichenZiel prend toujours un fileId neuf, uid()) : une entrée À SON NOM
  // qui cite le fileId d'un fichier d'autrui passait trg_15 (la règle « id:maId » ne regarde pas fileId), puis la lecture
  // MA de file:* (app_state_ma_datei, « kommt_vor_wert » sur state:qualis) l'ouvrait. Il faut connaître l'id (uid).
  // FERMÉ par 20261130190000 : trg_15 refuse un fileId cité à neuf qui n'est pas un dépôt de ce compte.
  const lies = async (wer, fid) => { const A = await geraet(wer); try { const l = await A.S.sGet("file:" + fid, null); return l && l.name ? l.name : null; } catch { return null; } };
  it("(c') une entrée de la MA qui cite le fichier de Bert ne lui ouvre pas ce fichier — refusée par le serveur", async () => {
    await schalter(true);
    const B = await geraet("bert");
    expect((await B.F.anhangOderOhneNetz("f-b9", DATEI("bert-b9.pdf"))).gespeichert).toBe(true);
    await B.S.sSet(Q, [...await B.S.sGet(Q, null), { id: "q-b9", maId: "bert-b", name: "Gerüst2", ablauf: "", fileId: "f-b9", fname: "bert-b9.pdf" }]); await ruhe();
    expect((await server()).find((x) => x.id === "q-b9").fileId).toBe("f-b9");
    expect(await lies("anna", "f-b9"), "avant : illisible pour Anna").toBeNull();
    const vor = await server();
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    const r = await nachreichen(D, "q-a3", { neuId: "fb-1", name: "x.pdf",
      liste: (l) => l.map((x) => (x.id === "fb-1" ? { ...x, fileId: "f-b9", fname: "bert-b9.pdf" } : x)) });
    expect(r.ok).toBe(false);
    expect(tuer(n0, 403)[0].fehler).toMatch(/state:qualis: fremde Datei/);   // le SERVEUR refuse
    expect(await server()).toEqual(vor);
    expect(await lies("anna", "f-b9"), "après : le fichier de Bert reste illisible pour Anna").toBeNull();
    // ni réécrit : sans citation, la règle « datei » refuse le fichier d'autrui
    const A = await geraet("anna");
    await expect(A.S.sSet("file:f-b9", DATEI("boese.pdf"))).rejects.toBeTruthy(); await ruhe();
    expect((await lesen(G.db, "file:f-b9")).value.name).toBe("bert-b9.pdf");
  }, 300000);

  it("(c') le fileId de SA pièce existante changé pour celui de Bert — refusé", async () => {
    await schalter(true);
    const vor = await server();
    const anna = vor.filter((x) => x.maId === "anna-a").map((x) => (x.id === "q-a1" ? { ...x, fileId: "f-b9" } : x));
    const r = await schreiben(G.db, "anna", Q, anna);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/fremde Datei/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(c') une pièce de la MA qui cite un fichier déposé pour Bert hors session (f-b1, sans auteur noté) — refusée", async () => {
    await schalter(true);
    const vor = await server();
    const anna = vor.filter((x) => x.maId === "anna-a");
    const r = await schreiben(G.db, "anna", Q, [...anna, { id: "fb-2", maId: "anna-a", name: "Gerüst", ablauf: "", fileId: "f-b1", fname: "bert.pdf" }]);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/fremde Datei/);
    expect(await server()).toEqual(vor);
    expect(await lies("anna", "f-b1")).toBeNull();
  }, 300000);

  it("(d) la Verwaltung dépose une pièce pour la MA : la MA la lit, et réécrit sa part sans toucher ce fileId — passe", async () => {
    await schalter(true);
    const V = await geraet("verw");
    expect((await V.F.anhangOderOhneNetz("f-v1", DATEI("verw-fuer-anna.pdf"))).gespeichert).toBe(true);
    const n0 = G.protokoll.length;
    await V.S.sSet(Q, [...await V.S.sGet(Q, null), { id: "q-v1", maId: "anna-a", name: "Unterweisung", ablauf: "2027-12-31", fileId: "f-v1", fname: "verw-fuer-anna.pdf" }]); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect((await server()).find((x) => x.id === "q-v1").fileId).toBe("f-v1");
    const autor = await admin("select profil::text p from public.app_state_ma_dateiautor where key = 'file:f-v1'");
    expect(autor[0].p, "le dépôt de la Verwaltung est noté à son compte (trg_16_d4_datei_autor)").toBe(VERW);
    expect(await lies("anna", "f-v1"), "la MA lit la pièce que la Verwaltung lui a déposée").toBe("verw-fuer-anna.pdf");
    // la MA ajoute une pièce (addQuali, fichier neuf) : sa part entière repart, q-v1 inchangée
    const D = await geraet("anna");
    expect((await D.F.anhangOderOhneNetz("f-add-2", DATEI("neu2.pdf"))).gespeichert).toBe(true);
    const roh = await D.S.sGet(Q, null);
    const { qualisMit } = await import("../../lib/qualisStand.js");
    const neu = { id: "q-add-2", maId: "anna-a", name: "Höhe", ablauf: "2028-02-29", fileId: "f-add-2", fname: "neu2.pdf" };
    const n1 = G.protokoll.length;
    await D.S.sSet(Q, D.B.qualisZumSchreiben(qualisMit(D.B.nachweisSicht(roh, verwFuer("anna-a")), neu), roh)); await ruhe();
    expect(fehler(n1), JSON.stringify(fehler(n1))).toEqual([]);
    expect(tuer(n1, 200).length).toBe(1);
    // la MA change le libellé de la pièce de la Verwaltung (même fileId) : passe
    const vor = await server();
    const anna = vor.filter((x) => x.maId === "anna-a").map((x) => (x.id === "q-v1" ? { ...x, ablauf: "2028-01-31" } : x));
    const r = await schreiben(G.db, "anna", Q, anna);
    expect(r.ok, r.message).toBe(true);
    const v = await server();
    expect(v.find((x) => x.id === "q-add-2")).toEqual(neu);
    expect(v.find((x) => x.id === "q-v1")).toEqual({ id: "q-v1", maId: "anna-a", name: "Unterweisung", ablauf: "2028-01-31", fileId: "f-v1", fname: "verw-fuer-anna.pdf" });
    expect(await lies("anna", "f-v1")).toBe("verw-fuer-anna.pdf");
    expect(await lies("bert", "f-v1"), "Bert ne lit pas la pièce d'Anna").toBeNull();
  }, 300000);

  it("(e) la Verwaltung lit les fichiers de tous", async () => {
    await schalter(true);
    for (const [fid, name] of [["f-b9", "bert-b9.pdf"], ["f-b1", "bert.pdf"], ["f-a1", "f-a1.pdf"], ["f-add-2", "neu2.pdf"], ["f-v1", "verw-fuer-anna.pdf"]]) {
      expect(await lies("verw", fid), fid).toBe(name);
    }
  }, 300000);

  it("(f) file hors ligne : la liste cite un fichier pas encore arrivé, puis le binaire arrive — passe, la MA le lit", async () => {
    await schalter(true);
    const vor = await server();
    const anna = vor.filter((x) => x.maId === "anna-a");
    const neu = { id: "q-off-1", maId: "anna-a", name: "Stapler", ablauf: "", fileId: "f-off-1", fname: "off.pdf" };
    const r = await schreiben(G.db, "anna", Q, [...anna, neu]);
    expect(r.ok, r.message).toBe(true);
    const D = await geraet("anna");
    expect((await D.F.anhangOderOhneNetz("f-off-1", DATEI("off.pdf"))).gespeichert).toBe(true);   // la file des binaires rejoue
    const autor = await admin("select profil::text p from public.app_state_ma_dateiautor where key = 'file:f-off-1'");
    expect(autor[0].p).toBe(U.anna);
    expect(await lies("anna", "f-off-1")).toBe("off.pdf");
    expect((await server()).find((x) => x.id === "q-off-1")).toEqual(neu);
  }, 300000);

  // (g) le MÊME circuit sur state:antraege (demande neuve à son nom, lue par app_state_ma_lese_datei / _datei_gesundheit)
  const A_KEY = "state:antraege";
  const antrag = (id, fileId) => ({ id, maId: "anna-a", name: "Anna  Arndt", typ: "krank", status: "eingereicht", von: "2026-12-01", bis: "2026-12-02", fileId, auVorhanden: true });
  it("(g) state:antraege : une demande neuve de la MA qui cite le fichier de Bert — refusée, le fichier reste fermé", async () => {
    await schalter(true);
    if (!await lesen(G.db, A_KEY)) await setzen(G.db, A_KEY, [{ id: "a-b1", maId: "bert-b", name: "Bert Brandt", typ: "urlaub", status: "eingereicht" }]);
    const vor = (await lesen(G.db, A_KEY)).value;
    const r = await schreiben(G.db, "anna", A_KEY, [...vor.filter((x) => x.maId === "anna-a"), antrag("a-a9", "f-b9")]);
    expect(r.ok).toBe(false);
    expect(r.message).toMatch(/state:antraege: fremde Datei/);
    expect((await lesen(G.db, A_KEY)).value).toEqual(vor);
    expect(await lies("anna", "f-b9")).toBeNull();
  }, 300000);

  it("(g) state:antraege : la demande avec SA pièce (déposée d'abord) et celle dont la pièce attend hors ligne — passent", async () => {
    await schalter(true);
    const D = await geraet("anna");
    expect((await D.F.anhangOderOhneNetz("f-au-1", DATEI("au.pdf"))).gespeichert).toBe(true);
    const vor = (await lesen(G.db, A_KEY)).value;
    const r = await schreiben(G.db, "anna", A_KEY, [...vor.filter((x) => x.maId === "anna-a"), antrag("a-a1", "f-au-1"), antrag("a-a2", "f-au-off")]);
    expect(r.ok, r.message).toBe(true);
    const v = (await lesen(G.db, A_KEY)).value;
    expect(v.find((x) => x.id === "a-a1").fileId).toBe("f-au-1");
    expect(v.find((x) => x.id === "a-a2").fileId).toBe("f-au-off");
    expect(v.filter((x) => x.maId === "bert-b")).toEqual(vor.filter((x) => x.maId === "bert-b"));
    expect(await lies("anna", "f-au-1")).toBe("au.pdf");
  }, 300000);

  // (g') 20261130195000 (relecture de 190000, point 2) : l'exemption « citation inchangée » (même id, même maId, même
  // fileId) exige aussi, sur state:antraege, le même « name » — app_state_ma_datei ouvre la pièce d'une demande par le nom.
  // Défense en profondeur : trg_15v (app_state_antraege_ma_garde) refusait déjà ce changement (« nur durch ») ; désormais
  // trg_15 le refuse d'abord (« fremde Datei »), quel que soit l'état de trg_15v.
  it("(g') state:antraege : la MA réécrit « name » (autre graphie de son nom) d'une demande qui cite une pièce d'autrui — refusé dès trg_15 ; sans rien toucher, passe", async () => {
    await schalter(true);
    const alt = (await lesen(G.db, A_KEY)).value;
    await setzen(G.db, A_KEY, [...alt, { id: "a-v9", maId: "anna-a", name: "Anna Arndt", typ: "krank", status: "eingereicht", von: "2026-12-03", bis: "2026-12-03", fileId: "f-b1", auVorhanden: true }]);
    const vor = (await lesen(G.db, A_KEY)).value;
    const mit = (f) => vor.filter((x) => x.maId === "anna-a").map((x) => (x.id === "a-v9" ? f(x) : x));
    const r = await schreiben(G.db, "anna", A_KEY, mit((x) => ({ ...x, name: "Anna  Arndt" })));
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.message, r.message).toMatch(/state:antraege: fremde Datei/);
    expect((await lesen(G.db, A_KEY)).value).toEqual(vor);
    // la même demande réécrite sans rien toucher : passe
    const r2 = await schreiben(G.db, "anna", A_KEY, mit((x) => x));
    expect(r2.ok, r2.message).toBe(true);
  }, 300000);
});
