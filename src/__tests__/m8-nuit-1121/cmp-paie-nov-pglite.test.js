// ============================================================
//  n° cmp-paie (M8 · NUIT 21.11.2026) — L'OUTIL scripts/daten/cmp-paie-nov.mjs, EN LECTURE SEULE, SUR UN MONDE DE BANC.
//  Monde : PGlite, toutes les migrations (décor W4), state semés par le service ; trois Mitarbeiter INVENTÉS (deux
//  Baustelle, un Büro), novembre 2026. L'outil lit par SELECT, calcule chaque sha dans un worktree jetable.
//   ① même sha deux fois → IDENTIQUE (lignes, sommes, md5 égaux) ;
//   ② un sha avec un écart de calcul injecté (clone jetable, commit local jamais poussé : +1 centime de Brutto par
//      ligne dans la tafel) → DIFFÉRENT, écart agrégé Brutto +0,03 €, Auszahlung idem ;
//   ③ aucune sortie (texte, agrégats) ne contient un nom ni un maId ;
//   ④ la garde lecture seule refuse toute requête qui écrit ; la carte TSV et sa variante AN/AUS ;
//   ⑤ --abzuege (condition 2 de M3) : Abzüge par sorte, AN contre AUS (Fuhrpark derrière fuhrpark:bussgeld_abzug) ;
//   ⑥ une erreur (condition 3) : la fonction rejette, la ligne de commande sort 3 « NON / ERREUR », jamais IDENTIQUE ;
//      --help porte les conditions 1 et 4 ;
//   ⑦ (F3 13:25Z) une erreur dont le message porte « Max Mustermann 1234,56 » — à la lecture ET dans le calcul d'un sha —
//      sort « étape · classe · code », sans le nom ni le montant ;
//   ⑧ (v3, défaut 1 de CTRL) une carte PAR CÔTÉ : même sha, lohn:minijob_baustelle_mindest AN du seul côté après →
//      DIFFÉRENT (brutto +) ; même sha, même carte des deux côtés → IDENTIQUE ;
//   ⑨ (v3) AUCUN MONTANT en sortie (grep « 12,34 ») sauf sous --montants-local ; l'entrée du calcul passe par stdin.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, readFileSync, writeFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { baseAufbauen, setzen } from "../w4/_ma-schreiben.js";
import { cmpPaie, nurLesen, karteAusTsv, karteVariante, staateLesen, argumente, vergleich, fehlerZeile, CmpFehler } from "../../../scripts/daten/cmp-paie-nov.mjs";

const REPO = resolve(__dirname, "../../..");
const BASIS = "726322de76";
const A = { id: "erf-ma-1", name: "Erfunden Eins", vertrag: "vollzeit_168" };
const B = { id: "erf-ma-2", name: "Erfunden Zwei", vertrag: "geringfuegig_40" };
const C = { id: "erf-ma-3", name: "Erfunden Drei", vertrag: "vollzeit_168", einsatzbereich: "buero" };
const NAMEN = [A, B, C].flatMap((m) => [m.name, m.id, ...m.name.split(" ")]);
const zelle = (ma) => ({ funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const emptyBlock = () => ({ titles: Array(7).fill(""), days: Array.from({ length: 7 }, () => ({ uhrzeit: "", status: "" })), pers: [] });
function block(ma, uhr) {
  const b = { ...emptyBlock(), titles: Array(7).fill("ERF Musterbahnhof") };
  uhr.forEach((u, d) => { if (u) { b.days[d].uhrzeit = u; b.days[d].status = "Erfolgreich"; } });
  b.pers = [{ perDay: uhr.map((u) => (u ? zelle(ma) : leer())) }];
  return b;
}
function welt() {
  const K = { "plan:index": [] };
  for (let t = Date.UTC(2026, 9, 26); t <= Date.UTC(2026, 10, 30); t += 7 * 86400000) {
    const mo = new Date(t); const tag = "ERF-" + mo.toISOString().slice(0, 10);
    K["plan:index"].push(tag);
    K["plan:week:" + tag] = { tag, monday: mo.toISOString(), blocks: [block(A, ["07:00-16:00", "07:00-16:00", "07:00-16:00", "07:00-16:00", "", "", ""]), block(B, ["", "22:00-06:00", "", "", "", "", "06:00-16:00"])] };
  }
  K["app:stammdaten"] = { mitarbeiter: [A, B, C], loehne: { [A.id]: { std: 16 }, [B.id]: { std: 14 }, [C.id]: { std: 18 } } };
  K["state:lohnkonfig"] = { nurBestaetigt: false };
  K["state:buero"] = [];
  for (let t = Date.UTC(2026, 10, 2); t <= Date.UTC(2026, 10, 27); t += 86400000) {
    const d = new Date(t); const wd = d.getUTCDay(); if (wd === 0 || wd === 6) continue;
    K["state:buero"].push({ id: "b-" + t, maId: C.id, datum: d.toISOString().slice(0, 10), von: "08:00", bis: "16:30", stunden: 8, geprueft: true });
  }
  // les Abzüge de novembre (inventés) : un Vorschuss, une retenue Kraftstoff, une décision Fuhrpark confirmée
  K["state:sonstige_antraege"] = { antraege: [{ id: "v1", typ: "vorschuss", name: A.name, mitarbeiterId: A.id, status: "abgezogen", abzugMonat: "2026-11", abzugBetrag: 100, betrag: 100 }] };
  K["state:fuelreq"] = { anfragen: [], transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [],
    lohnabzuege: [{ id: "l1", maId: B.id, maName: B.name, monat: "2026-11", betrag: 12.34, status: "bestaetigt", grund: "Differenz" }] };
  K["state:lohnabzug_fuhrpark"] = { entscheidungen: [{ id: "f1", maId: A.id, maName: A.name, monat: "2026-11", betrag: 20, status: "bestaetigt", grund: "Bußgeld" }] };
  return K;
}

let db, klon, injiziert, wirft; const TEXTE = [];
beforeAll(async () => {
  db = await baseAufbauen();
  for (const [k, v] of Object.entries(welt())) await setzen(db, k, v);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"lohn:algo_okt_1114":"an"}'::jsonb)
                  on conflict (key) do update set value = excluded.value`);
  // le sha « avec écart » : un clone jetable, un commit local (jamais poussé) qui ajoute 1 centime de Brutto par ligne
  klon = mkdtempSync(join(tmpdir(), "cmp-paie-klon-"));
  execFileSync("git", ["clone", "-q", "--shared", "--no-checkout", REPO, klon]);
  execFileSync("git", ["-C", klon, "checkout", "-q", "--detach", BASIS]);
  const f = join(klon, "src/modules/lohn/lnAbgleichVergleich.js");
  const s = readFileSync(f, "utf8"); const alt = `z[f + "Neu"] = n ? n[f] || 0 : 0;`;
  expect(s.includes(alt)).toBe(true);
  writeFileSync(f, s.replace(alt, `z[f + "Neu"] = (n ? n[f] || 0 : 0) + (f === "brutto" && n ? 0.01 : 0);`));
  execFileSync("git", ["-C", klon, "-c", "user.name=banc", "-c", "user.email=banc@banc", "commit", "-q", "-am", "banc : écart injecté"]);
  injiziert = execFileSync("git", ["-C", klon, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  // un second commit local : le calcul lève une erreur dont le message porte un nom et un montant
  const s2 = readFileSync(f, "utf8"); const kopf = "export function lnAbgleichVergleich({";
  expect(s2.includes(kopf)).toBe(true);
  writeFileSync(f, s2.replace(/export function lnAbgleichVergleich\(\{[^\n]*\n/, (z) => z + '  throw new Error("Max Mustermann 1234,56");\n'));
  execFileSync("git", ["-C", klon, "-c", "user.name=banc", "-c", "user.email=banc@banc", "commit", "-q", "-am", "banc : erreur bavarde"]);
  wirft = execFileSync("git", ["-C", klon, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  symlinkSync(join(REPO, "node_modules"), join(klon, "node_modules"));
}, 600000);
afterAll(async () => { if (klon) rmSync(klon, { recursive: true, force: true }); if (db) await db.close(); });

describe("cmp-paie-nov — l'outil de comparaison de paie, lecture seule", () => {
  let r1, r2;
  it("① même sha deux fois → IDENTIQUE", async () => {
    r1 = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO });
    expect(r1.v.verdict).toBe("IDENTIQUE");
    expect(r1.a.lignes).toBe(3);
    expect(r1.a.centimes.brutto).toBeGreaterThan(0);
    expect(r1.a).toEqual(r1.b);
    expect(r1.text).toMatch(/VERDICT : IDENTIQUE/); TEXTE.push(r1.text);
  }, 600000);
  it("② un sha avec un écart de calcul injecté → DIFFÉRENT, écarts agrégés", async () => {
    r2 = await cmpPaie({ avant: BASIS, apres: injiziert, monde: "pglite", db, repo: klon });
    expect(r2.v.verdict).toBe("DIFFÉRENT");
    expect(r2.v.ecarts).toEqual({ brutto: 3, auszahlung: 3 });
    expect(r2.v.md5Gleich).toBe(false);
    expect(r2.text).toMatch(/VERDICT : DIFFÉRENT/); TEXTE.push(r2.text);
    expect(r2.text).toMatch(/champs qui diffèrent : .*brutto \+/);
    expect(r2.text).not.toMatch(/0,03/);
  }, 600000);
  it("③ aucune sortie ne contient un nom ni un maId", () => {
    const tout = [r1.text, r2.text, JSON.stringify(r1), JSON.stringify(r2)].join("\n");
    for (const n of NAMEN) expect(tout.includes(n), n).toBe(false);
    expect(tout).not.toMatch(/erf-ma-/);
  });
  it("④ garde lecture seule ; carte TSV et variante AN/AUS ; lecture des state par SELECT", async () => {
    expect(() => nurLesen("update public.app_state set value = '1'")).toThrow(/lecture seule/);
    expect(() => nurLesen("select 1; delete from public.app_state")).toThrow(/lecture seule/);
    expect(() => nurLesen("insert into x values (1)")).toThrow(/lecture seule/);
    expect(nurLesen("select key from public.app_state")).toBe("select key from public.app_state");
    const k = karteAusTsv("a:b\tan\nc\taus\n");
    expect(k).toEqual({ "a:b": "an", c: "aus" });
    expect(karteVariante(k, { an: ["x"], aus: ["a:b"] })).toEqual({ c: "aus", x: "an" });
    const st = await staateLesen(async (q) => (await db.query(nurLesen(q))).rows);
    expect(st.karte).toEqual({ "lohn:algo_okt_1114": "an" });
    expect(Object.keys(st.keys).filter((x) => x.startsWith("plan:week:")).length).toBeGreaterThan(0);
  });
  it("⑤ --abzuege : par sorte, AN contre AUS, sans nom ; dans le verdict", async () => {
    const r = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, abzuege: true, an: ["fuhrpark:bussgeld_abzug"] });
    expect(r.v.verdict).toBe("IDENTIQUE");
    expect(r.a.abzuege.an).toMatchObject({ Vorschuss: { n: 1, centimes: 10000 }, Kraftstoff: { n: 1, centimes: 1234 }, Fuhrpark: { n: 1, centimes: 2000 }, andere: { n: 0, centimes: 0 } });
    expect(r.a.abzuege.aus).toMatchObject({ Vorschuss: { n: 1, centimes: 10000 }, Kraftstoff: { n: 1, centimes: 1234 }, Fuhrpark: { n: 0, centimes: 0 }, andere: { n: 0, centimes: 0 } });
    expect(r.a.abzuege.an.md5).not.toBe(r.a.abzuege.aus.md5);
    expect(r.text).toMatch(/Abzüge AN : Vorschuss 1 · Kraftstoff 1 · Fuhrpark 1 · andere 0 · md5 [0-9a-f]{32}/);
    expect(r.text).toMatch(/Abzüge AUS : Vorschuss 1 · Kraftstoff 1 · Fuhrpark 0 · andere 0 · md5 [0-9a-f]{32}/);
    TEXTE.push(r.text);
    // dans le verdict : des Abzüge qui changent d'un sha à l'autre (ici : Fuhrpark AN chez « après », AUS chez « avant ») → DIFFÉRENT
    const d = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, abzuege: true, an: [] });
    expect(d.a.abzuege.an.Fuhrpark).toEqual({ n: 0, centimes: 0 });
    expect(vergleich(d.a, r.a)).toEqual({ verdict: "DIFFÉRENT", ecarts: { "abzug.Fuhrpark.n": 1, "abzug.Fuhrpark.centimes": 2000 }, md5Gleich: true, abzugMd5Gleich: false });
    const tout = [r.text, JSON.stringify(r), d.text].join("\n");
    for (const n of NAMEN) expect(tout.includes(n), n).toBe(false);
  }, 600000);
  it("⑥ erreur : la fonction rejette ; la ligne de commande sort 3 « NON / ERREUR », jamais IDENTIQUE ; --help porte les conditions", async () => {
    await expect(cmpPaie({ avant: "0000000000", apres: BASIS, monde: "pglite", db, repo: REPO })).rejects.toThrow();
    const vide = mkdtempSync(join(tmpdir(), "cmp-paie-vide-"));
    try {
      const p = spawnSync(process.execPath, [join(REPO, "scripts/daten/cmp-paie-nov.mjs"), BASIS, BASIS, "--monde", "pglite", "--pglite-dir", vide], { encoding: "utf8" });
      expect(p.status).toBe(3);
      expect(p.stdout).toMatch(/VERDICT : NON \/ ERREUR — étape lecture · \w+ · code CMP-E1/);
      expect(p.stdout).not.toMatch(/IDENTIQUE/);
    } finally { rmSync(vide, { recursive: true, force: true }); }
    const h = spawnSync(process.execPath, [join(REPO, "scripts/daten/cmp-paie-nov.mjs"), "--help"], { encoding: "utf8" });
    expect(h.status).toBe(0);
    expect(h.stdout).not.toMatch(/sorties vont sur le BUS/);
    expect(h.stdout).toMatch(/AUCUN MONTANT hors --montants-local/);
    expect(h.stdout).toMatch(/le 1er lancement se fait sur STAGING, même sha deux fois/);
    expect(h.stdout).toMatch(/3 NON \/ ERREUR/);
    expect(argumente(["a", "--abzuege", "b", "--monde", "staging"])).toMatchObject({ pos: ["a", "b"], "--monde": "staging" });
  }, 600000);
  it("⑦ une erreur bavarde (« Max Mustermann 1234,56 ») : la sortie ne porte ni le nom ni le montant", async () => {
    const BAVARD = ["Max", "Mustermann", "1234,56", "1234"];
    const pruefe = (e, etappe, code) => {
      expect(e).toBeInstanceOf(CmpFehler);
      expect(e.etappe).toBe(etappe); expect(e.code).toBe(code);
      const zeile = fehlerZeile(e);
      expect(zeile).toMatch(new RegExp(`^VERDICT : NON / ERREUR — étape ${etappe} · \\w+ · code ${code}$`));
      for (const b of BAVARD) { expect(zeile.includes(b), b).toBe(false); expect(e.message.includes(b), b).toBe(false); }
    };
    // à la lecture
    let e1 = null;
    try { await cmpPaie({ avant: BASIS, apres: BASIS, lire: async () => { throw new Error("Max Mustermann 1234,56"); }, repo: REPO }); } catch (e) { e1 = e; }
    pruefe(e1, "lecture", "CMP-E1");
    // dans le calcul du sha « après » (le message ne quitte pas le processus de calcul)
    let e2 = null;
    try { await cmpPaie({ avant: BASIS, apres: wirft, monde: "pglite", db, repo: klon }); } catch (e) { e2 = e; }
    pruefe(e2, "calcul après", "CMP-E3");
    expect(e2.klasse).toBe("Error");
  }, 600000);
  it("⑧ une carte par côté : même sha, une clé qui change la paie d'un seul côté → DIFFÉRENT ; même carte des deux côtés → IDENTIQUE", async () => {
    const K = "lohn:minijob_baustelle_mindest";
    const d = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, apresAn: [K] });
    expect(d.v.verdict).toBe("DIFFÉRENT");
    expect(d.v.ecarts.brutto).toBeGreaterThan(0);
    expect(d.text).toMatch(/champs qui diffèrent : .*brutto \+/);
    TEXTE.push(d.text);
    const g = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, an: [K] });
    expect(g.v.verdict).toBe("IDENTIQUE");
    const g2 = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, avantAn: [K], apresAn: [K] });
    expect(g2.v.verdict).toBe("IDENTIQUE");
    TEXTE.push(g.text, g2.text);
  }, 600000);
  it("⑨ aucun montant en sortie (hors --montants-local) ; l'entrée du calcul passe par stdin, rien sur disque", async () => {
    expect(TEXTE.length).toBeGreaterThanOrEqual(6);
    for (const t of TEXTE) { expect(t).not.toMatch(/\d+,\d{2}/); expect(t).not.toMatch(/€/); }
    const m = await cmpPaie({ avant: BASIS, apres: BASIS, monde: "pglite", db, repo: REPO, abzuege: true, montants: true });
    expect(m.text).toMatch(/--- montants \(local, jamais écrit\) ---/);
    expect(m.text).toMatch(/brutto \d+,\d{2} €/);
    for (const n of NAMEN) expect(m.text.includes(n), n).toBe(false);
    const quelle = readFileSync(join(REPO, "scripts/daten/cmp-paie-nov.mjs"), "utf8") + readFileSync(join(REPO, "scripts/daten/cmp-paie-nov-lauf.mjs"), "utf8");
    expect(quelle).not.toMatch(/writeFileSync|appendFileSync|createWriteStream/);
    expect(quelle).toMatch(/readFileSync\(0, "utf8"\)/);
  }, 600000);
});
