// 08.11.2026 · KOMM-DESIGN-7 — BANC DE CONTRAT (C.rel-k4) : le client KOMM lit EXACTEMENT la forme de retour des RPC de B.k7-s
// (e, f, g, et c/a/d/b), noms, champs et types, contre le SQL de coord/team-dispo-server-k7 — ou des migrations posées, dès qu'elles
// sont dans supabase/migrations — et contre _vertrag.js de B (les clés que SON banc PGlite prouve sur les réponses réelles).
// ① chaque champ de KOMM_LIEST est une clé que la DERNIÈRE définition de la fonction construit ; le type, quand le client en dépend ;
// ② les arguments nommés envoyés par kommServer existent dans la signature ; ③ ⊆ _vertrag.js ; ④ le client lit bien ces champs-là
// (une réponse à la forme du contrat donne l'affichage attendu ; un champ renommé, non) ; ⑤ mutants internes (tués).
import { describe, it, expect, vi } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const rpcSpy = vi.fn();
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpcSpy(...a) } }));
const { KOMM_LIEST, alleAnzeige, gruppeErledigbar, kommServer } = await import("../kommServer.js");
const { statusAusServer } = await import("../komm/kommRubriken.js");
const { chatZeilen } = await import("../komm/kommAnsicht.js");
const { gruppeNormalisieren } = await import("../gruppe.js");
const { REAKTIONEN } = await import("../../chat/reaktionen.js");
const { REAKTIONEN_SCHNELL } = await import("../modern.js");

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const ZWEIG = "origin/coord/team-dispo-server-k7";
const MIG = /^supabase\/migrations\/20261108260\d{3}_.+\.sql$/;
const git = (...a) => execFileSync("git", a, { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 << 20 });

/** Les migrations 260500–260999 de B.k7-s : posées dans l'arbre, sinon lues sur la branche du serveur. Ni l'un ni l'autre : rouge. */
function migrationen() {
  const dir = path.join(WURZEL, "supabase/migrations");
  const lokal = fs.readdirSync(dir).map((f) => "supabase/migrations/" + f).filter((f) => MIG.test(f));
  if (lokal.some((f) => f.includes("260970"))) return lokal.sort().map((f) => [f, fs.readFileSync(path.join(WURZEL, f), "utf8")]);
  return git("ls-tree", "-r", "--name-only", ZWEIG, "supabase/migrations").split("\n").filter((f) => MIG.test(f)).sort().map((f) => [f, git("show", ZWEIG + ":" + f)]);
}
const SQL = migrationen();
/** Les migrations déjà dans l'arbre (signatures plus anciennes, ex. team_alle_senden(p_id, p_text) : le repli de c). */
const ALT = fs.readdirSync(path.join(WURZEL, "supabase/migrations")).filter((f) => f.endsWith(".sql")).map((f) => [f, fs.readFileSync(path.join(WURZEL, "supabase/migrations", f), "utf8")]);

/** La DERNIÈRE définition de public.<name> : signature + corps (jusqu'au $$; qui la ferme). */
function definition(sqls, name) {
  let d = null;
  for (const [, s] of sqls) {
    const re = new RegExp("create or replace function public\\." + name + "\\(", "g");
    let m;
    while ((m = re.exec(s))) { const fin = s.indexOf("$$;", s.indexOf("$$", m.index) + 2); d = s.slice(m.index, fin < 0 ? undefined : fin); }
  }
  return d;
}
const ohneKommentar = (s) => s.split("\n").map((l) => l.replace(/--.*$/, "")).join("\n");
/** Les clés construites : 'k', valeur (jsonb_build_object). */
const schluessel = (body) => new Set([...ohneKommentar(body).matchAll(/'([A-Za-z_]+)'\s*,/g)].map((m) => m[1]));
/** Le type de la valeur d'une clé, d'après son expression SQL (le premier 'k', rencontré). */
function sqlTyp(body, k) {
  const b = ohneKommentar(body), i = b.search(new RegExp("'" + k + "'\\s*,"));
  if (i < 0) return "absent";
  const v = b.slice(b.indexOf(",", i) + 1).trimStart().slice(0, 80);
  if (/^\(?\s*select count\(\*\)/i.test(v) || /^\(?\s*\(?\s*select count\(\*\)/i.test(v)) return "number";
  if (/^(exists\b|n\.von\s*=\s*ich|true\b|false\b)/i.test(v)) return "boolean";
  if (/^(left\(|to_char\(|btrim\(|public\.dispo_anzeige_vorname\(|case when n\.zurueckgezogen_am is null then (left\(|to_char\())/i.test(v)) return "string";
  return "?";
}
const argumente = (def) => [...def.slice(0, def.indexOf(")")).matchAll(/\b(p_[a-z_]+)\s+[a-z]/g)].map((m) => m[1]);
const spalten = (def) => { const m = /returns table\s*\(([^)]*)\)/i.exec(def); return m ? m[1].split(",").map((x) => x.trim().split(/\s+/)[0]) : []; };

/** Le contrat vérifié contre un jeu de migrations : la liste des écarts (vide = vert). */
function pruefen(sqls) {
  const fehler = [];
  for (const [name, c] of Object.entries(KOMM_LIEST)) {
    const def = definition(sqls, name) || definition(ALT, name);   // B12 : les RPC plus anciennes (240400, Umfragen) vivent hors 260xxx
    if (!def) { fehler.push(name + " : fonction absente"); continue; }
    const k = schluessel(def);
    for (const teil of ["nachricht", "gruppe", "letzte", "zeile", "status", "zaehler"]) for (const f of c[teil] || []) if (!k.has(f)) fehler.push(name + "." + teil + "." + f + " : pas construit");
    if (c.inhalt) for (const f of c.inhalt) if (!k.has(f) && !def.includes("'" + f + "'")) fehler.push(name + ".inhalt." + f + " : inconnu du serveur");
    for (const [f, t] of Object.entries(c.typ || {})) { const ist = sqlTyp(def, f); if (ist !== t) fehler.push(name + "." + f + " : type " + ist + " ≠ " + t); }
    if (c.args) { const a = argumente(def); for (const x of c.args) if (!a.includes(x)) fehler.push(name + "(" + x + ") : argument absent (" + a.join(", ") + ")"); }
    if (c.spalten) { const s = spalten(def); if (JSON.stringify(s) !== JSON.stringify(c.spalten)) fehler.push(name + " : colonnes " + s.join(",")); }
  }
  return fehler;
}

/** _vertrag.js de B : dans l'arbre s'il est posé, sinon copié de la branche du serveur. */
async function vertragB() {
  const rel = "src/__tests__/team-dispo-server-k7/_vertrag.js";
  let datei = path.join(WURZEL, rel);
  if (!fs.existsSync(datei)) { datei = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "komm-vertrag-")), "_vertrag.mjs"); fs.writeFileSync(datei, git("show", ZWEIG + ":" + rel)); }
  return import(pathToFileURL(datei).href);
}

/** Les appels RÉELS de kommServer (mock supabase.rpc, hors monde komm, hors nurLesen) : [[nom, [clés des arguments]]].
 *  Une RPC qui répond « absente » (PGRST202) d'abord, pour suivre aussi les replis (ex. team_alle_senden(p_id, p_text)). */
async function aufrufe() {
  const l = [];
  const mit = async (antwort, f) => { rpcSpy.mockReset(); rpcSpy.mockImplementation(async (name, args) => { l.push([name, Object.keys(args || {}).sort()]); return antwort(name); }); try { await f(); } catch { /* le refus compte peu : l'appel est relevé */ } };
  const ok = () => ({ data: null, error: null });
  const fehlt = () => ({ data: null, error: { code: "PGRST202", message: "Could not find the function" } });
  const gruppenMethoden = Object.keys(kommServer);
  for (const antwort of [ok, fehlt]) {
    await mit(antwort, () => kommServer.statusLesen());
    await mit(antwort, () => kommServer.gruppeGelesen("g1"));
    await mit(antwort, () => kommServer.alleSenden("a1", { text: "t" }));
    await mit(antwort, () => kommServer.alleSenden("a2", { text: "t", art: "erinnerung", frist: "2026-11-11", dringend: true }));
    await mit(antwort, () => kommServer.alleSenden("a3", { text: "t", zitat: "a1" }));   // 09.11 KOMM-12 · lot ② (20261109111000)
    await mit(antwort, () => kommServer.alleZitate());
    await mit(antwort, () => kommServer.alleErledigt("a1"));
    await mit(antwort, () => kommServer.alleReaktionenLesen());
    await mit(antwort, () => kommServer.alleReagieren("a1", "👍"));
    await mit(antwort, () => kommServer.alleReagieren("a1", null));
    await mit(antwort, () => kommServer.gruppeErledigt("n1"));
    await mit(antwort, () => kommServer.umfragenLesen("dispo:gruppe"));
    await mit(antwort, () => kommServer.umfrageAnlegen("dispo:gruppe", "u-000001", "F?", ["a", "b"], false));
    await mit(antwort, () => kommServer.umfrageAbstimmen("u-000001", [0]));
    await mit(antwort, () => kommServer.umfrageSchliessen("u-000001"));
  }
  return { l, gruppenMethoden };
}
/** Les méthodes de kommServer exercées par aufrufe() (une méthode neuve sans appel relevé = rouge). */
const GEPRUEFT = ["statusLesen", "gruppeGelesen", "alleSenden", "alleZitate", "alleErledigt", "alleReaktionenLesen", "alleReagieren", "gruppeErledigt", "umfragenLesen", "umfrageAnlegen", "umfrageAbstimmen", "umfrageSchliessen"];
/** Hors contrat B.k7-s : les RPC posées plus tôt (KOMM-DESIGN-3, épinglé et Termine), lues aussi par kommServer. */
const AELTER = ["angeheftetLesen", "anheften", "termineLesen", "terminZusagen"];

/** Chaque appel relevé : la RPC est au contrat, et chacun de ses arguments existe dans la signature SQL. */
function aufrufePruefen(sqls, l) {
  const fehler = [];
  for (const [name, keys] of l) {
    if (!KOMM_LIEST[name]) { fehler.push(name + " : appelée, absente de KOMM_LIEST"); continue; }
    const def = definition(sqls, name) || definition(ALT, name);
    if (!def) { fehler.push(name + " : fonction absente du SQL"); continue; }
    const sig = [];
    for (const [, s] of [...sqls, ...ALT]) for (const m of s.matchAll(new RegExp("create or replace function public\\." + name + "\\(([^)]*)\\)", "g"))) sig.push(argumente(name + "(" + m[1] + ")"));
    if (!sig.some((a) => keys.every((k) => a.includes(k)))) fehler.push(name + "(" + keys.join(", ") + ") : aucune signature SQL ne prend ces arguments");
  }
  return fehler;
}

describe("komm-vertrag · contrat client KOMM ↔ SQL B.k7-s", () => {
  it("les migrations de B.k7-s sont lisibles (260500 … 260970)", () => {
    expect(SQL.map(([f]) => f.match(/260\d{3}/)[0])).toEqual(expect.arrayContaining(["260500", "260600", "260700", "260800", "260900", "260950", "260960", "260970"]));
  });
  it("① ② champs, types, arguments et colonnes : aucun écart", () => { expect(pruefen(SQL)).toEqual([]); });
  it("②b les appels RÉELS de kommServer (mock rpc) : chaque RPC au contrat, chaque argument dans une signature SQL ; toutes les méthodes exercées", async () => {
    const { l, gruppenMethoden } = await aufrufe();
    expect(l.length).toBeGreaterThan(0);
    expect(aufrufePruefen(SQL, l)).toEqual([]);
    expect(gruppenMethoden.filter((m) => !GEPRUEFT.includes(m) && !AELTER.includes(m))).toEqual([]);
    const namen = new Set(l.map(([n]) => n));
    for (const n of ["dispo_status_lesen", "team_gruppe_gelesen_setzen", "team_alle_senden", "team_alle_erledigt_setzen", "team_reaktionen_lesen", "team_reaktion_setzen", "dispo_gruppe_erledigt_setzen"]) expect(namen.has(n), n).toBe(true);
  });
  it("③ les champs e, f, g lus par KOMM sont dans _vertrag.js de B (prouvé sur les réponses réelles)", async () => {
    const V = await vertragB();
    const sub = (a, b) => a.filter((x) => !b.includes(x));
    expect(sub(KOMM_LIEST.team_gruppen_meine.gruppe, V.GRUPPE_ZEILE)).toEqual([]);
    expect(sub(KOMM_LIEST.team_gruppen_meine.letzte, V.GRUPPE_LETZTE)).toEqual([]);
    expect(sub(KOMM_LIEST.dispo_gruppe_lesen.nachricht, V.FADEN_NACHRICHT_ERINNERUNG)).toEqual([]);
    expect(sub(KOMM_LIEST.dispo_gruppe_senden.inhalt, [...V.FADEN_INHALT.erinnerung, ...V.FADEN_INHALT.frage, ...V.FADEN_INHALT.aufgabe])).toEqual([]);
    expect(sub(KOMM_LIEST.dispo_status_lesen.zeile, V.STATUS_ZEILE)).toEqual([]);
    expect(sub(KOMM_LIEST.dispo_status_lesen.status, V.STATUS_STATUS)).toEqual([]);
  });
  it("④ le client lit ces champs : une réponse à la forme du contrat donne l'affichage attendu", () => {
    // f
    const z = chatZeilen({ teamGruppen: [{ id: "g1", name: "Dispo", offen: 1, ungelesen: 3, letzte: { text: "Hallo", am: "2026-11-12T08:12:00Z", wer: "MA-1", mein: false } }], jetzt: Date.parse("2026-11-12T10:00:00Z") }).find((r) => r.id === "g:g1");
    expect(z).toMatchObject({ u: 3, wer: "MA-1: " });
    // g
    expect(statusAusServer([{ id: "k1", wer: "Tom", status: { text: "Pause", emoji: "☕", bis: null } }], { kontoId: "k1" })).toEqual({ text: "Pause", emoji: "☕", bis: null });
    // e
    const n = gruppeNormalisieren({ nachrichten: [{ id: "n1", von: "a@x", ts: "2026-11-10T08:02:00Z", zurueckgezogen_am: null, erledigt: false,
      inhalt: { art: "erinnerung", text: "t", sichtbarAb: "2026-11-13T09:00:00.000Z", dringend: true } }] }).nachrichten[0];
    expect(n).toMatchObject({ art: "erinnerung", sichtbarAb: "2026-11-13T09:00:00.000Z", dringend: true, erledigt: false });
    expect(gruppeErledigbar(n)).toBe(true);
    // c, a, d
    expect(alleAnzeige({ id: "a1", mein: true, seite: "dispo", art: "erinnerung", frist: "2026-11-18", erledigt: false, dringend: true, drole: "chefin", leser: 2 }, { zaehler: { dispo: 2, baustelle: 1 } }))
      .toMatchObject({ rolle: "Geschäftsführung", art: "erinnerung", frist: "2026-11-18", erledigbar: true, dringend: true, stand: "gelesen" });
    expect(alleAnzeige({ id: "a2", seite: "baustelle", funktion: "SAKRA" }).rolle).toBe("SAKRA");
  });
  it("⑥ les emojis des clients = la CHECK de 260700 et la garde de team_reaktion_setzen (7, ✅ compris) ; contre-preuve : une liste à 6 ou un ✅ retiré du SQL", () => {
    const sql = SQL.filter(([f]) => f.includes("260700")).map(([, s]) => ohneKommentar(s)).join("\n");
    const liste = (re) => { const m = re.exec(sql); return m ? [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null; };
    const check = liste(/check \(emoji in \(([^)]*)\)\)/), garde = liste(/if e not in \(([^)]*)\)/);
    const gleich = (a, b) => !!a && !!b && a.length === b.length && a.every((x) => b.includes(x));
    expect(check).toHaveLength(7);
    expect(check).toContain("✅");
    expect(gleich(check, garde)).toBe(true);
    expect(gleich(REAKTIONEN, check)).toBe(true);
    expect(gleich(REAKTIONEN_SCHNELL, check)).toBe(true);
    expect(gleich(REAKTIONEN.filter((e) => e !== "✅"), check)).toBe(false);                 // contre-preuve côté client
    expect(gleich(REAKTIONEN, check.filter((e) => e !== "✅"))).toBe(false);                  // contre-preuve côté serveur
  });
  it("⑦ Umfragen : chaque argument de la signature SQL est ENVOYÉ (défauts compris) — sans p_mehrfach, une Umfrage à choix multiple partait à choix unique", async () => {
    const l = [];
    rpcSpy.mockReset(); rpcSpy.mockImplementation(async (name, args) => { l.push([name, args]); return { data: null, error: null }; });
    await kommServer.umfrageAnlegen("dispo:gruppe", "u-000002", "F?", ["a", "b"], true);
    await kommServer.umfrageAbstimmen("u-000002", [0, 1]);
    await kommServer.umfrageSchliessen("u-000002");
    for (const [name, args] of l) {
      const def = definition(SQL, name) || definition(ALT, name);
      expect(argumente(def).filter((a) => !(a in args)), name).toEqual([]);
    }
    expect(l.find(([n]) => n === "dispo_chat_umfrage_anlegen")[1].p_mehrfach).toBe(true);
  });
  it("⑧ U2 : compte en lecture seule ({ nurLesen }) → aucune écriture Umfrage n'atteint le serveur ; KommTeam passe la garde aux trois", async () => {
    rpcSpy.mockReset(); rpcSpy.mockImplementation(async () => ({ data: null, error: null }));
    const o = { nurLesen: true };
    expect(await kommServer.umfrageAnlegen("dispo:gruppe", "u-3", "F?", ["a", "b"], false, o)).toBeNull();
    expect(await kommServer.umfrageAbstimmen("u-3", [0], o)).toBeNull();
    expect(await kommServer.umfrageSchliessen("u-3", o)).toBeNull();
    expect(rpcSpy).not.toHaveBeenCalled();
    const quelle = fs.readFileSync(path.join(WURZEL, "src/modules/dispoteam/komm/KommTeam.jsx"), "utf8");
    for (const f of ["umfrageAnlegen", "umfrageAbstimmen", "umfrageSchliessen"]) {
      const aufruf = new RegExp("kommServer\\." + f + "\\(([^;]*?)\\);").exec(quelle);
      expect(aufruf, f).not.toBeNull();
      expect(/\{ nurLesen \}\)?$/.test(aufruf[1].trim()), f + " : { nurLesen } absent").toBe(true);
    }
  });
  it("⑤ mutants (tués) : un champ renommé côté serveur, un type changé, un argument renommé → écart", () => {
    const mut = (von, nach) => SQL.map(([f, s]) => [f, s.split(von).join(nach)]);
    expect(pruefen(mut("'ungelesen',", "'neu',"))).toContain("team_gruppen_meine.gruppe.ungelesen : pas construit");
    expect(pruefen(mut("'wer', public.dispo_anzeige_vorname", "'name', public.dispo_anzeige_vorname")).some((x) => x.startsWith("dispo_status_lesen.zeile.wer"))).toBe(true);
    expect(pruefen(mut("'leser',", "'gelesen_von',")).some((x) => x.startsWith("team_alle_lesen.nachricht.leser"))).toBe(true);
    expect(pruefen(mut("jsonb_build_object('erledigt', exists", "jsonb_build_object('erledigt', 1 = (select 1"))).toContain("dispo_gruppe_lesen.erledigt : type ? ≠ boolean");
    expect(pruefen(mut("team_gruppe_gelesen_setzen(p_gruppe uuid)", "team_gruppe_gelesen_setzen(p_id uuid)")).some((x) => x.includes("(p_gruppe)"))).toBe(true);
    // côté client : un champ renommé dans la réponse n'est plus lu
    expect(gruppeNormalisieren({ nachrichten: [{ id: "n1", von: "a@x", ts: "t", inhalt: { art: "erinnerung", text: "t" }, erledigt_neu: false }] }).nachrichten[0].erledigt).toBeUndefined();
    expect(alleAnzeige({ id: "a1", mein: true, gelesen_von: 9 }, { zaehler: { dispo: 2, baustelle: 1 } }).stand).toBeNull();
  });
});
