// ============================================================
//  M3 (30.11.2026) · state:ln — un Mitarbeiter ne s'ouvre pas le fichier LN d'un collègue de sa Schicht
//  (migration 20261130195000_ma_ln_fileid_eigene_datei.sql, suite de 20261130190000).
//  PGlite, TOUTES les migrations, CLIENT RÉEL (supabase.js, lib/storage.js, lib/files.js) contre la porte
//  PostgREST jouée (w4/_pglite-rest.js), droits de PROD (rollenrechte-produktion.json, carte read_from du 30.11).
//  LE CIRCUIT FERMÉ : app_state_ma_ln_sicht montre au MA toutes les entrées des cellules de ses Schichten (fileId
//  des collègues compris) ; trg_15 (« karte/blocktag ») ne juge que la clé, trg_15w que « st » et « pruefer » ;
//  app_state_ma_datei ouvre un fichier LN si « wer » = son nom. Donc, AVANT 195000 :
//   (r1) le fileId d'un collègue (entrée ACCEPTÉE) recopié dans une autre cellule de sa Schicht, à son nom ;
//   (r2) « wer » réécrit à son nom sur l'entrée non acceptée d'un collègue ;
//   (r3) un fichier sans auteur noté cité à neuf ;
//   (r4, relecture) le fichier EN ATTENTE d'autrui (fiche avant binaire), cité à son nom avant l'arrivée du binaire ;
//   → la ligne passait, puis le fichier s'ouvrait. APRÈS : 42501 « state:ln: fremde Datei », fichier fermé.
//  CE QUI PASSE TOUJOURS : (p1) le dépôt LN normal (fichier neuf, puis la fiche) ; (p2) la reprise par empreinte
//  (files.js dateiAblegen, nurIn "state:ln") d'un fichier déjà ouvert au MA (déposé par la Dispo pour lui) ;
//  (p3) la file hors ligne (la fiche avant le binaire) ; (p4) la réécriture inchangée d'entrées déposées par la
//  Dispo ; (p5) l'acceptation et le refus par le Prüfer (session bureau), puis la correction du MA.
//  Rouge sans la migration : LNFG_OHNE=1 npx vitest run --maxWorkers=1 src/__tests__/l5/ln-fileid-garde-pglite.test.js
//  Vague 4 G1 (20261130196000_ma_ln_bedingung3_zitiert.sql) : (r5) un fichier qu'Anna LIT par un autre chemin (sa pièce
//  de Personalakte), cité à son nom dans state:ln, est refusé — sinon la citation lui en donnait la réécriture. La
//  reprise par empreinte (p2) passe toujours : l'ancienne valeur cite déjà le fichier.
//  Rouge sans 196000 : LNFG_OHNE_196=1 npx vitest run --maxWorkers=1 src/__tests__/l5/ln-fileid-garde-pglite.test.js
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { baseAufbauen, setzen, lesen, aendern, schreiben, U } from "../w4/_ma-schreiben.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__lnfgRest || (globalThis.__lnfgRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__lnfgRest || (globalThis.__lnfgRest = await import("../w4/_pglite-rest.js"));

const MIG = "20261130195000_ma_ln_fileid_eigene_datei.sql";
const MIG196 = "20261130196000_ma_ln_bedingung3_zitiert.sql";
const SPAETER = ["20261130198500_g4_ln_dateien_bedingung3.sql"];   // G4 : redéfinit la même fonction sur le corps de 196000 — hors des mondes SANS
const OHNE = process.env.LNFG_OHNE === "1";
const OHNE196 = OHNE || process.env.LNFG_OHNE_196 === "1";
const K = "state:ln";
const PROD = JSON.parse(fs.readFileSync(new URL("./prod-karte-1130.json", import.meta.url), "utf8"));
const ROLLEN = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
const BUERO = "00000000-0000-4000-8000-0000000a4a19";   // le bureau (LN-Management) : role disposition, drole lnb (ln_manager)
const KONTO = { ...U, buero: BUERO };

// la semaine COURANTE (la sicht LN ne lit que les semaines proches)
const montag = (() => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d; })();
const dd = (d) => String(d.getUTCDate()).padStart(2, "0") + "." + String(d.getUTCMonth() + 1).padStart(2, "0");
const sonntag = new Date(montag.getTime() + 6 * 86400000);
const TAG = `${dd(montag)}-${dd(sonntag)}.${String(sonntag.getUTCFullYear()).slice(2)}`;
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
// bloc 0 : Anna et Bert, même Schicht, lundi → dimanche ; bloc 1 : Bert seul (une Schicht hors de celles d'Anna)
const WOCHE = {
  tag: TAG, monday: montag.toISOString(),
  blocks: [
    { a: "Baustelle A", rn: "", t: ["A", "A", "A", "A", "A", "A", "A"], d: [], m: [],
      p: [Array.from({ length: 7 }, () => zelle("Anna Arndt", "anna-a")), Array.from({ length: 7 }, () => zelle("Bert Brandt", "bert-b"))] },
    { a: "Baustelle Z", rn: "", t: ["Z", "Z", "Z", "Z", "Z", "Z", "Z"], d: [], m: [],
      p: [Array.from({ length: 7 }, () => zelle("Bert Brandt", "bert-b"))] },
  ],
};
const Z = (bi, d) => `${TAG}|${bi}|${d}`;
const DATEI = (name, inhalt = name) => ({ name, type: "application/pdf", data: "data:application/pdf;base64," + Buffer.from("%PDF-1.4\n" + inhalt).toString("base64") });
const rec = (fileId, wer, extra = {}) => ({ st: "hochgeladen", quelle: "sakra", fileId, fname: fileId + ".pdf", wer, ts: "2026-11-30T08:00:00.000Z", ...extra });

import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;
const admin = async (text, p) => {
  await ruhe(); await G.reihe(async () => {}); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
/** La lecture REST d'une ligne (RLS) sous le compte `wer`. */
const liest = (wer, key) => G.reihe(async () => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO[wer], role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { const r = (await G.db.query("select value from public.app_state where key = $1", [key])).rows[0]; return r ? JSON.parse(r.value).name || "?" : null; }
  catch { return null; }
  finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
});
const server = async () => (await lesen(G.db, K)).value;
const autor = async (fid) => ((await admin("select profil::text p from public.app_state_ma_dateiautor where key = $1", ["file:" + fid]))[0] || {}).p || null;
const fehler = (n0) => G.protokoll.slice(n0).filter((p) => p.status >= 400 && (p.key || p.tabelle === "app_state"));

const lsMaps = new Map();
async function geraet(wer) {
  await ruhe();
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
  (await import("../../data/backendFlag.js"))._readFromFuerBank(PROD);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(wer === "buero" ? { name: "Rita LNB", drole: "lnb" }
    : { name: wer === "anna" ? "Anna Arndt" : "Bert Brandt", drole: "mitarbeiter" });
  const F = await import("../../lib/files.js");
  return { S, F };
}
/** Le dépôt LN du client (ln/hooks.js einreichen) : le binaire par saveFile(uid(), pf, { einmal, nurIn }), puis la fiche. */
async function lnHochladen(D, key, datei, wer, neuId) {
  const fileId = await D.F.saveFile(neuId, datei, { einmal: true, nurIn: K });
  await ruhe();
  const ln = (await D.S.sGet(K, {})) || {};
  try { await D.S.sSet(K, { ...ln, [key]: rec(fileId, wer, { fname: datei.name }) }); await ruhe(); return { ok: true, fileId }; }
  catch (e) { await ruhe(); return { ok: false, fileId, e: String((e && e.message) || e) }; }
}
/** Le geste forgé du MA : sa part lue (app_state_eigen_lesen), modifiée, réécrite (app_state_eigen_schreiben). */
const forge = (wer, fn) => aendern(G.db, wer, K, (v) => fn({ ...(v || {}) }));

const START = {
  [Z(0, 1)]: rec("f-bert1", "Bert Brandt"),                                                    // Bert, non acceptée
  [Z(0, 2)]: rec("f-bert2", "Bert Brandt", { st: "geprueft", pruefer: "Rita LNB", pruefTs: "2026-11-30T09:00:00.000Z" }),   // Bert, acceptée
  [Z(0, 4)]: rec("f-ohne", "Bert Brandt"),                                                     // fichier sans auteur noté (déposé hors session)
  [Z(1, 2)]: rec("f-bert-z", "Bert Brandt"),                                                   // hors des Schichten d'Anna
};

beforeAll(async () => {
  for (const k of ["warn", "log", "info", "error"]) vi.spyOn(console, k).mockImplementation(() => {});
  G.db = await baseAufbauen({ ohne: OHNE ? [MIG, MIG196, ...SPAETER] : OHNE196 ? [MIG196, ...SPAETER] : [] });
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(ROLLEN.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  await admin("insert into auth.users (id, email) values ($1, 'buero@test')", [BUERO]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'buero@test', 'disposition', 'lnb')", [BUERO]);
  await admin("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true, teil_scharf = true, feld_scharf = true, lesen_scharf = true");
  await admin("update public.app_state_c15_schalter set scharf = true where tuer in ('e16','e18','e20','e42_40','e19','e21','e22_14','e16_01','e22_12','e42_43','e42_42','e18_01','e23','e19_01','e21_02')");
  await admin("update public.app_state_matrix_schalter set scharf = true, schreiben_scharf = true");
  await admin("update public.app_state_c12_schalter set scharf = false");
  await admin("update public.app_state_ma_schreibregel set scharf = true where muster in ('state:ln', 'file:*')");
  await admin("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(PROD)]);
  await setzen(G.db, "plan:week:" + TAG, WOCHE);
  await setzen(G.db, "file:f-ohne", DATEI("ohne.pdf"));
  // (r5) une pièce de la Personalakte d'Anna (déposée hors session) : Anna la LIT (app_state_ma_lese_datei), sans plus
  await setzen(G.db, "file:f-akte", DATEI("akte.pdf", "Personalakte"));
  await setzen(G.db, "state:personalakte", { dokumente: { "d-akte": { dateiId: "f-akte" } } });
  await setzen(G.db, "state:verwaltung", { dokumentTypen: [{ id: "typ-akte", name: "Vertrag" }], maDokumente: [{ id: "d-akte", typId: "typ-akte", mitarbeiterId: "anna-a" }] });
  await setzen(G.db, K, START);
  // Bert dépose ses trois LN par le client (auteur noté : son compte)
  const B = await geraet("bert");
  for (const [fid, nom] of [["f-bert1", "bert1.pdf"], ["f-bert2", "bert2.pdf"], ["f-bert-z", "bertz.pdf"]]) {
    expect((await B.F.anhangOderOhneNetz(fid, DATEI(nom))).gespeichert).toBe(true);
  }
  await ruhe();
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

describe(`state:ln · un fileId cité à neuf par le MA ${OHNE ? "(SANS 20261130195000 : attendu ROUGE)" : OHNE196 ? "(SANS 20261130196000 : attendu ROUGE en r5)" : "(20261130195000 + 196000)"}`, () => {
  it("le monde : règle « karte/blocktag » armée ; Anna voit les entrées de sa Schicht (fileId de Bert compris), pas celles du bloc 1 ; les fichiers de Bert lui sont fermés", async () => {
    const r = await admin("select regel::text r, scharf from public.app_state_ma_schreibregel where muster = 'state:ln'");
    expect(r[0].scharf).toBe(true);
    expect(JSON.parse(r[0].r)).toMatchObject({ form: "karte", schluessel: "blocktag" });
    for (const f of ["f-bert1", "f-bert2", "f-bert-z"]) expect(await autor(f), f).toBe(U.bert);
    expect(await autor("f-ohne")).toBeNull();
    const D = await geraet("anna");
    const sicht = await D.S.sGet(K, {});
    expect(Object.keys(sicht).sort()).toEqual([Z(0, 1), Z(0, 2), Z(0, 4)].sort());
    expect(sicht[Z(0, 2)].fileId).toBe("f-bert2");
    for (const f of ["f-bert1", "f-bert2", "f-bert-z", "f-ohne"]) expect(await liest("anna", "file:" + f), f).toBeNull();
    expect(await liest("bert", "file:f-bert1")).toBe("bert1.pdf");
  }, 300000);

  it("(r1) le fileId d'une entrée ACCEPTÉE de Bert recopié dans une autre cellule de la Schicht, au nom d'Anna — refusé, le fichier reste fermé", async () => {
    const vor = await server();
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 5)]: rec("f-bert2", "Anna Arndt") }));
    expect(await liest("anna", "file:f-bert2"), "Anna lit le fichier d'autrui").toBeNull();
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.code).toBe("42501");
    expect(r.message).toMatch(/state:ln: fremde Datei/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(r1) le fileId de l'entrée non acceptée de Bert recopié dans une cellule libre — refusé", async () => {
    const vor = await server();
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 6)]: rec("f-bert1", "Anna Arndt") }));
    expect(await liest("anna", "file:f-bert1"), "Anna lit le fichier d'autrui").toBeNull();
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.message).toMatch(/fremde Datei/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(r2) « wer » réécrit au nom d'Anna sur l'entrée non acceptée de Bert (même fileId) — refusé", async () => {
    const vor = await server();
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 1)]: { ...v[Z(0, 1)], wer: "Anna Arndt" } }));
    expect(await liest("anna", "file:f-bert1"), "Anna lit le fichier d'autrui").toBeNull();
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.message).toMatch(/state:ln: fremde Datei/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(r3) un fichier sans auteur noté (déposé hors session) cité à neuf par Anna — refusé", async () => {
    const vor = await server();
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 5)]: rec("f-ohne", "Anna Arndt") }));
    expect(await liest("anna", "file:f-ohne"), "Anna lit le fichier d'autrui").toBeNull();
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.message).toMatch(/fremde Datei/);
    expect(await server()).toEqual(vor);
  }, 300000);

  it("(r4) le fichier EN ATTENTE d'autrui (la fiche du bureau avant le binaire, wer = Bert) : Anna le cite à son nom — refusé ; le binaire arrive, Anna ne le lit pas", async () => {
    const vor = await server();
    const Bu = await geraet("buero");
    const n0 = G.protokoll.length;
    await Bu.S.sSet(K, { ...await Bu.S.sGet(K, {}), [Z(0, 0)]: rec("f-pend", "Bert Brandt", { quelle: "ln_management" }) }); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect((await admin("select count(*)::int n from public.app_state where key = 'file:f-pend'"))[0].n, "le binaire n'est pas encore là").toBe(0);
    const mitte = await server();
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 0)]: { ...v[Z(0, 0)], wer: "Anna Arndt" } }));
    // le binaire arrive (dépôt du bureau, hors du jugement de trg_15)
    await Bu.F.saveFile("f-pend", DATEI("pend.pdf", "in der Warteschlange"));
    await ruhe();
    expect(await liest("anna", "file:f-pend"), "Anna lit le fichier d'autrui").toBeNull();
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.message).toMatch(/state:ln: fremde Datei/);
    expect((await server())[Z(0, 0)]).toEqual(mitte[Z(0, 0)]);
    expect(await liest("bert", "file:f-pend"), "Bert, nommé dans la fiche, le lit").toBe("pend.pdf");
    await setzen(G.db, K, vor);   // le monde des cas suivants : la cellule Z(0, 0) libre
  }, 300000);

  it(`(r5) un fichier qu'Anna LIT par un autre chemin (sa pièce de Personalakte), cité à son nom dans state:ln — ${OHNE196 ? "passe (défaut, sans 196000)" : "refusé (196000)"} ; la pièce ne devient pas une pièce LN`, async () => {
    expect(await liest("anna", "file:f-akte"), "Anna lit sa pièce de Personalakte").toBe("akte.pdf");
    expect(await autor("f-akte")).toBeNull();
    const vor = await server();
    expect(JSON.stringify(vor)).not.toContain("f-akte");
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 3)]: rec("f-akte", "Anna Arndt") }));
    expect(r.ok, "la ligne a passé : " + JSON.stringify(r)).toBe(false);
    expect(r.code).toBe("42501");
    expect(r.message).toMatch(/state:ln: fremde Datei/);
    expect(await server()).toEqual(vor);
    // même par le client réel (sa vue relue, une cellule de plus)
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    let err = null;
    try { await D.S.sSet(K, { ...await D.S.sGet(K, {}), [Z(0, 3)]: rec("f-akte", "Anna Arndt") }); } catch (e) { err = e; }
    await ruhe();
    expect(err || fehler(n0).length ? "refusé" : "passé").toBe("refusé");
    expect(await server()).toEqual(vor);
    // la pièce reste en lecture seule pour Anna : sa réécriture est refusée
    const w = await schreiben(G.db, "anna", "file:f-akte", DATEI("akte.pdf", "überschrieben"));
    expect(w.ok, "Anna réécrit sa pièce de Personalakte : " + JSON.stringify(w)).toBe(false);
    expect(await liest("anna", "file:f-akte")).toBe("akte.pdf");
  }, 300000);

  it("(r2) même par le client réel (sSet de sa vue) : « wer » à son nom sur l'entrée de Bert — refusé par le serveur", async () => {
    const D = await geraet("anna");
    const vor = await server();
    const ln = await D.S.sGet(K, {});
    const n0 = G.protokoll.length;
    let err = null;
    try { await D.S.sSet(K, { ...ln, [Z(0, 1)]: { ...ln[Z(0, 1)], wer: "Anna Arndt" } }); } catch (e) { err = e; }
    await ruhe();
    expect(err || fehler(n0).length ? "refusé" : "passé").toBe("refusé");
    expect(await server()).toEqual(vor);
    expect(await liest("anna", "file:f-bert1")).toBeNull();
  }, 300000);

  it("(p1) le dépôt LN normal d'Anna (fichier neuf, puis la fiche, dans une cellule de la Schicht) — passe ; Bert ne lit pas ce fichier", async () => {
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    const r = await lnHochladen(D, Z(0, 3), DATEI("anna-ln.pdf", "anna eins"), "Anna Arndt", "f-anna1");
    expect(r.ok, r.e).toBe(true);
    expect(r.fileId).toBe("f-anna1");
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect((await server())[Z(0, 3)]).toMatchObject({ st: "hochgeladen", fileId: "f-anna1", wer: "Anna Arndt" });
    expect(await autor("f-anna1")).toBe(U.anna);
    expect(await liest("anna", "file:f-anna1")).toBe("anna-ln.pdf");
    expect(await liest("bert", "file:f-anna1")).toBeNull();
    // la même fiche sur plusieurs jours (MaPlan) : même fichier, son dépôt — passe
    const r2 = await forge("anna", (v) => ({ ...v, [Z(0, 0)]: v[Z(0, 3)] }));
    expect(r2.ok, JSON.stringify(r2)).toBe(true);
  }, 300000);

  it("(p2) reprise par empreinte : la Dispo a déposé le LN d'Anna (wer = Anna) ; Anna renvoie le même PDF pour un autre jour → le client reprend l'id, le serveur laisse passer", async () => {
    const PDF = DATEI("dispo-fuer-anna.pdf", "derselbe Scan");
    const Bu = await geraet("buero");
    const n0 = G.protokoll.length;
    const fid = await Bu.F.saveFile("f-dispo1", PDF, { einmal: true, nurIn: K });
    expect(fid).toBe("f-dispo1");
    await ruhe();
    await Bu.S.sSet(K, { ...await Bu.S.sGet(K, {}), [Z(0, 5)]: rec("f-dispo1", "Anna Arndt", { quelle: "ln_management", fname: "dispo-fuer-anna.pdf" }) }); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    expect(await autor("f-dispo1"), "le dépôt du bureau est noté à son compte").toBe(BUERO);
    expect(await liest("anna", "file:f-dispo1"), "déjà ouvert à Anna (wer = son nom)").toBe("dispo-fuer-anna.pdf");
    expect(await liest("bert", "file:f-dispo1")).toBeNull();
    // Anna : le même contenu, même nom, même type → dateiAblegen rend l'id existante (lisible pour elle, citée par state:ln)
    const D = await geraet("anna");
    const n1 = G.protokoll.length;
    const r = await lnHochladen(D, Z(0, 6), PDF, "Anna Arndt", "f-anna-neu");
    expect(r.fileId, "la reprise par empreinte du client").toBe("f-dispo1");
    expect(r.ok, r.e).toBe(true);
    expect(fehler(n1), JSON.stringify(fehler(n1))).toEqual([]);
    expect((await server())[Z(0, 6)]).toMatchObject({ fileId: "f-dispo1", wer: "Anna Arndt" });
    expect((await admin("select count(*)::int n from public.app_state where key = 'file:f-anna-neu'"))[0].n).toBe(0);
  }, 300000);

  it("(p3) file hors ligne : la fiche cite un fichier pas encore arrivé, puis le binaire arrive — passe, au compte d'Anna", async () => {
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 3)]: rec("f-off-1", "Anna Arndt") }));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const D = await geraet("anna");
    expect((await D.F.anhangOderOhneNetz("f-off-1", DATEI("off.pdf"))).gespeichert).toBe(true);
    await ruhe();
    expect(await autor("f-off-1")).toBe(U.anna);
    expect(await liest("anna", "file:f-off-1")).toBe("off.pdf");
    expect((await server())[Z(0, 3)].fileId).toBe("f-off-1");
  }, 300000);

  it("(p4) la réécriture INCHANGÉE d'entrées déposées par la Dispo (et des entrées de Bert, du fichier sans auteur) — passe", async () => {
    const Bu = await geraet("buero");
    await Bu.F.saveFile("f-dispo2", DATEI("dispo2.pdf", "zwei"));
    await ruhe();
    // la Dispo remplace l'entrée au fichier sans auteur par son propre dépôt, au nom du bureau
    await Bu.S.sSet(K, { ...await Bu.S.sGet(K, {}), [Z(0, 4)]: rec("f-dispo2", "Rita LNB", { quelle: "ln_management" }) }); await ruhe();
    expect(await autor("f-dispo2")).toBe(BUERO);
    const vor = await server();
    // la vue entière d'Anna, réécrite telle quelle, plus un champ hors (fileId, wer) sur sa propre entrée
    const r = await forge("anna", (v) => ({ ...v, [Z(0, 6)]: { ...v[Z(0, 6)], zeitraum: { von: "2026-11-30", bis: "2026-11-30" } } }));
    expect(r.ok, JSON.stringify(r)).toBe(true);
    const nach = await server();
    for (const k of [Z(0, 0), Z(0, 1), Z(0, 2), Z(0, 4), Z(0, 5), Z(1, 2)]) expect(nach[k], k).toEqual(vor[k]);
    // par le client réel : sa vue relue puis renvoyée à l'identique — passe
    const D = await geraet("anna");
    const n0 = G.protokoll.length;
    await D.S.sSet(K, { ...await D.S.sGet(K, {}) }); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
  }, 300000);

  it("(p5) le Prüfer (session bureau) accepte et refuse ; Anna corrige le refus avec un fichier neuf — tout passe", async () => {
    const Bu = await geraet("buero");
    const n0 = G.protokoll.length;
    const v0 = await Bu.S.sGet(K, {});
    await Bu.S.sSet(K, { ...v0,
      [Z(0, 3)]: { ...v0[Z(0, 3)], st: "geprueft", pruefer: "Rita LNB", pruefTs: "2026-11-30T10:00:00.000Z" },
      [Z(0, 5)]: { ...v0[Z(0, 5)], st: "abgelehnt", motiv: "unleserlich", anzahlAblehnungen: 1, pruefer: "Rita LNB", pruefTs: "2026-11-30T10:01:00.000Z" } }); await ruhe();
    expect(fehler(n0), JSON.stringify(fehler(n0))).toEqual([]);
    const v = await server();
    expect(v[Z(0, 3)].st).toBe("geprueft");
    expect(v[Z(0, 5)].st).toBe("abgelehnt");
    // Anna corrige le LN refusé (déposé par la Dispo pour elle) avec un fichier neuf
    const D = await geraet("anna");
    const n1 = G.protokoll.length;
    const r = await lnHochladen(D, Z(0, 5), DATEI("korrektur.pdf", "neu lesbar"), "Anna Arndt", "f-anna-korr");
    expect(r.ok, r.e).toBe(true);
    expect(fehler(n1), JSON.stringify(fehler(n1))).toEqual([]);
    expect((await server())[Z(0, 5)]).toMatchObject({ st: "hochgeladen", fileId: "f-anna-korr", wer: "Anna Arndt", anzahlAblehnungen: 1 });
  }, 300000);

  it("après tout cela : les fichiers de Bert restent fermés à Anna, ses propres pièces ouvertes", async () => {
    for (const f of ["f-bert1", "f-bert2", "f-bert-z", "f-ohne"]) expect(await liest("anna", "file:" + f), f).toBeNull();
    for (const [f, n] of [["f-anna1", "anna-ln.pdf"], ["f-dispo1", "dispo-fuer-anna.pdf"], ["f-off-1", "off.pdf"], ["f-anna-korr", "korrektur.pdf"]]) expect(await liest("anna", "file:" + f), f).toBe(n);
  }, 300000);
});
