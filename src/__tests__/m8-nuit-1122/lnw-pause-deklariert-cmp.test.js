// ============================================================
//  22.11.2026 · M8 nuit, n°723 — condition 4 de M3 : L'OUTIL POUR LE CMP AN/AUS de zeit:lnw_pause_deklariert_1122,
//  SUR DONNÉES INVENTÉES. Aucun montant, aucun nom en sortie.
//   ① LNW (scripts/daten/cmp-lnw-pause.mjs) : un mois inventé de 4 personnes, Ist « ok » avec et sans pause déclarée,
//      Ist non « ok », pause illisible, plancher légal → SEULES les lignes à pause déclarée ≠ règle changent ; le
//      nombre est donné (et la ligne de commande dit la même chose, code 0) ;
//   ② PAIE (scripts/daten/cmp-paie-nov.mjs, l'outil de M6, inchangé) : la clé AN d'un seul côté → IDENTIQUE pour
//      novembre ET pour octobre (mois marqué clos) — « mois clos inchangé » ; témoin que l'outil voit une carte :
//      lohn:minijob_baustelle_mindest AN d'un seul côté → DIFFÉRENT ;
//   ③ aucun module de la paie n'importe lib/lnw.js ni lib/lnwPauseDeklariert.js (la paie garde sa Pausenregel).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { spawnSync } from "node:child_process";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { mkdtempSync, rmSync, writeFileSync, readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { cmpLnwPause, bericht, SCHALTER } from "../../../scripts/daten/cmp-lnw-pause.mjs";
import { cmpPaie } from "../../../scripts/daten/cmp-paie-nov.mjs";
import { eKey } from "../../modules/zeitbefund/adapter.js";

const REPO = resolve(__dirname, "../../..");
const KUNDE = { name: "Prüfkunde (erfunden)", lnwMitIstzeiten: true };
const LEUTE = ["Erfunden Ahorn", "Erfunden Birke", "Erfunden Eiche", "Erfunden Linde"];

// ---- ① le mois LNW inventé : 4 personnes × 10 jours ouvrés (01.–14.12.2026 ; novembre : 02.–13.11, clos → rien ne bouge) ----
//  Ahorn : nuit 21:00–09:45, Ist ok, pause déclarée 45 (règle 60)                 → change (10)
//  Birke : jour 07:00–15:00, Ist ok, pause déclarée 30 (= règle 30)               → ne change pas
//  Eiche : jour 07:00–15:00, Ist ok, pause déclarée 15 (≠ règle, plancher → 30)   → ne change pas (plancher = règle)
//  Linde : nuit 21:00–09:45 ; jours pairs Ist « offen » pause 45, impairs Ist ok sans pause → ne change pas
//  + deux lignes isolées : Linde le 16 Ist ok pause 75 (change), Birke le 16 Ist ok pause « x » (illisible).
function lnwMonat(m = "12") {   // M3 dsqm : la pause déclarée entre à partir du 01.12.2026 → le mois inventé est décembre ; "11" = novembre (clos), rien ne bouge
  const einsaetze = [], ist = {};
  const tage = []; for (let d = m === "12" ? 1 : 2; d <= (m === "12" ? 14 : 13); d++) { const iso = `2026-${m}-${String(d).padStart(2, "0")}`; const wd = new Date(iso + "T12:00:00Z").getUTCDay(); if (wd >= 1 && wd <= 5) tage.push(iso); }
  tage.forEach((datum, i) => {
    const add = (name, von, bis, rec) => { const id = `lnw-${name.split(" ")[1]}-${datum}`; einsaetze.push({ id, datum, name, von, bis, funktion: "100 SI", status: "" }); if (rec) ist[id] = { von, bis, ...rec }; };
    add(LEUTE[0], "21:00", "09:45", { st: "ok", pause: 45 });
    add(LEUTE[1], "07:00", "15:00", { st: "ok", pause: 30 });
    add(LEUTE[2], "07:00", "15:00", { st: "ok", pause: 15 });
    add(LEUTE[3], "21:00", "09:45", i % 2 === 0 ? { st: "offen", pause: 45 } : { st: "ok" });
  });
  einsaetze.push({ id: "lnw-Linde-x", datum: `2026-${m}-16`, name: LEUTE[3], von: "21:00", bis: "09:45", funktion: "100 SI", status: "" });
  ist["lnw-Linde-x"] = { von: "21:00", bis: "09:45", st: "ok", pause: 75 };
  einsaetze.push({ id: "lnw-Birke-x", datum: `2026-${m}-16`, name: LEUTE[1], von: "07:00", bis: "15:00", funktion: "100 SI", status: "" });
  ist["lnw-Birke-x"] = { von: "07:00", bis: "15:00", st: "ok", pause: "x" };
  return { einsaetze, kunde: KUNDE, ist, heute: `2026-${m}-22` };
}

// ---- ② le monde de paie inventé (le même gabarit que le banc de l'outil, m8-nuit-1121) + des Ist « ok » à pause déclarée ----
const A = { id: "erf-ma-1", name: "Erfunden Eins", vertrag: "vollzeit_168" };
const B = { id: "erf-ma-2", name: "Erfunden Zwei", vertrag: "geringfuegig_40" };
const NAMEN = [A, B, ...LEUTE.map((n) => ({ name: n, id: n }))].flatMap((m) => [m.name, m.id, ...m.name.split(" ").filter((x) => x !== "Erfunden")]);
const zelle = (ma) => ({ funktion: "100 SI", gemeldet: ma.name, abgerechnet: "", auto: "", maId: ma.id });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function block(ma, uhr) {
  const b = { titles: Array(7).fill("ERF Musterbahnhof"), days: Array.from({ length: 7 }, () => ({ uhrzeit: "", status: "" })), pers: [] };
  uhr.forEach((u, d) => { if (u) { b.days[d].uhrzeit = u; b.days[d].status = "Erfolgreich"; } });
  b.pers = [{ perDay: uhr.map((u) => (u ? zelle(ma) : leer())) }];
  return b;
}
function paieWelt() {
  const K = { "plan:index": [], "state:ist": {} };
  for (let t = Date.UTC(2026, 8, 28); t <= Date.UTC(2026, 10, 30); t += 7 * 86400000) {
    const mo = new Date(t); const tag = "ERF-" + mo.toISOString().slice(0, 10);
    K["plan:index"].push(tag);
    K["plan:week:" + tag] = { tag, monday: mo.toISOString(), blocks: [block(A, ["07:00-16:00", "07:00-16:00", "07:00-16:00", "07:00-16:00", "", "", ""]), block(B, ["", "22:00-06:00", "", "", "", "", "06:00-16:00"])] };
    // A : Ist « ok » lundi et mardi (07:00–16:30, une demi-heure de plus que le plan), pause déclarée 30 ; B : mardi, pause 0
    K["state:ist"][eKey(tag, 0, 0, 0)] = { von: "07:00", bis: "16:30", st: "ok", pause: 30 };
    K["state:ist"][eKey(tag, 0, 1, 0)] = { von: "07:00", bis: "16:30", st: "ok", pause: 30 };
    K["state:ist"][eKey(tag, 1, 1, 0)] = { von: "22:00", bis: "06:00", st: "ok", pause: 0 };
  }
  K["app:stammdaten"] = { mitarbeiter: [A, B], loehne: { [A.id]: { std: 16 }, [B.id]: { std: 14 } } };
  K["state:lohnkonfig"] = { nurBestaetigt: false };
  K["state:buero"] = [];
  K["state:monatsabschluss"] = { "2026-10": { monat: "2026-10", status: "abgeschlossen", am: "2026-11-05T10:00:00Z" } };   // octobre marqué clos
  return K;
}
const KARTE = { "lohn:algo_okt_1114": "an" };
const lire = (K) => async (q) => (/app_state/.test(q) ? Object.entries(K).map(([key, value]) => ({ key, value })) : [{ value: KARTE }]);

let tmp; const TEXTE = [];
beforeAll(() => { tmp = mkdtempSync(join(tmpdir(), "cmp-lnw-pause-")); });
afterAll(() => { if (tmp) rmSync(tmp, { recursive: true, force: true }); });

describe("n°723 · ① LNW AN/AUS sur un mois inventé : seules les lignes à pause déclarée ≠ règle changent", () => {
  let r;
  it("le compte : 42 lignes, 31 pauses déclarées lisibles sur Ist ok, 21 déclarées ≠ règle (10 ramenées à la règle par le plancher), 11 lignes changent, 0 hors du lot", async () => {
    r = await cmpLnwPause({ ...lnwMonat(), wurzel: REPO });
    expect(r).toMatchObject({ lignes: 42, erklaert: 31, ungleich: 21, mindestGleich: 10, geaendert: 11, ausserhalb: 0, zeilenZahlGleich: true, blockiertGleich: true, verdict: "OUI" });
    expect(r.signale).toBe(21);   // 11 écarts + 10 déclarations relevées au plancher : chacune se dit
    expect(r.md5Aus).not.toBe(r.md5An);
    TEXTE.push(bericht(r));
  });
  it("M3 dsqm : le même mois en NOVEMBRE (clos, avant le 01.12.2026) → rien ne bouge sous AN (0 déclarée retenue, 0 ligne changée, md5 AN = AUS)", async () => {
    const n = await cmpLnwPause({ ...lnwMonat("11"), wurzel: REPO });
    expect(n).toMatchObject({ lignes: 42, erklaert: 0, ungleich: 0, geaendert: 0, ausserhalb: 0, signale: 0, verdict: "OUI" });
    expect(n.md5An).toBe(n.md5Aus);
    TEXTE.push(bericht(n));
  });
  it("la ligne de commande dit la même chose (code 0) ; une entrée illisible sort 3, sans message", () => {
    const f = join(tmp, "eingabe.json"); writeFileSync(f, JSON.stringify(lnwMonat()));
    const p = spawnSync(process.execPath, [join(REPO, "scripts/daten/cmp-lnw-pause.mjs"), f], { encoding: "utf8", env: { ...process.env, TZ: "Europe/Berlin" } });
    expect(p.status, p.stdout).toBe(0);
    expect(p.stdout).toMatch(/lignes 42 · pause déclarée lisible sur Ist « ok » 31 · déclarée ≠ règle 21 \(dont ramenées à la règle par le plancher légal 10\)/);
    expect(p.stdout).toMatch(/lignes dont le document change 11 · hors « déclarée ≠ règle » 0/);
    expect(p.stdout).toMatch(/VERDICT : SEULES LES LIGNES À PAUSE DÉCLARÉE ≠ RÈGLE CHANGENT : OUI/);
    TEXTE.push(p.stdout);
    const g = join(tmp, "kaputt.json"); writeFileSync(g, "{ Max Mustermann 1234,56");
    const q = spawnSync(process.execPath, [join(REPO, "scripts/daten/cmp-lnw-pause.mjs"), g], { encoding: "utf8" });
    expect(q.status).toBe(3); expect(q.stdout).toMatch(/^VERDICT : NON \/ ERREUR — étape lecture · \w+\n$/); expect(q.stdout).not.toMatch(/Mustermann|1234/);
  });
  it("le témoin de l'outil : une AUTRE clé qui change le LNW du seul côté AN (lohn:lnw_bis_2400, une Schicht 16:00–24:00) → NON", async () => {
    const m = lnwMonat();
    m.einsaetze.push({ id: "lnw-Ahorn-24", datum: "2026-12-17", name: LEUTE[0], von: "16:00", bis: "24:00", funktion: "100 SI", status: "" });
    const gleich = await cmpLnwPause({ ...m, wurzel: REPO, karte: { "lohn:lnw_bis_2400": "an" } });
    expect(gleich).toMatchObject({ lignes: 43, geaendert: 11, ausserhalb: 0, verdict: "OUI" });   // la même clé des deux côtés : rien hors du lot
    const fremd = await cmpLnwPause({ ...m, wurzel: REPO, nurAn: { "lohn:lnw_bis_2400": "an" } });
    expect(fremd).toMatchObject({ lignes: 43, geaendert: 12, ausserhalb: 1, verdict: "NON" });
    expect(bericht(fremd)).toMatch(/hors « déclarée ≠ règle » 1/);
  });
});

describe("n°723 · ② PAIE AN/AUS (cmp-paie-nov, outil de M6) : IDENTIQUE, octobre clos compris ; le témoin voit une carte", () => {
  const K = paieWelt();
  const lauf = (o) => cmpPaie({ avant: "arbre", apres: "arbre", wurzelAvant: REPO, wurzelApres: REPO, lire: lire(K), repo: REPO, monde: "banc (inventé)", ...o });
  it("l'Ist inventé est bien LU par la paie (sans state:ist les heures changent) ; AN contre AUS, en direct : mêmes lignes", async () => {
    const { lnAbgleichVergleich } = await import("../../modules/lohn/lnAbgleichVergleich.js");
    const { schalterLeserSetzen } = await import("../../lib/schalterKarte.js");
    const st = (keys) => JSON.stringify(lnAbgleichVergleich({ keys, monate: ["2026-10", "2026-11"] }).zeilen.map((z) => z.stundenNeu));
    const ohneIst = { ...K }; delete ohneIst["state:ist"];
    expect(st(K)).not.toBe(st(ohneIst));
    try {
      schalterLeserSetzen(() => ({ ...KARTE })); const aus = JSON.stringify(lnAbgleichVergleich({ keys: K, monate: ["2026-10", "2026-11"] }));
      schalterLeserSetzen(() => ({ ...KARTE, [SCHALTER]: "an" })); const an = JSON.stringify(lnAbgleichVergleich({ keys: K, monate: ["2026-10", "2026-11"] }));
      expect(an).toBe(aus);
    } finally { schalterLeserSetzen(null); }
  }, 600000);
  it("novembre : la clé AN du seul côté « après » → IDENTIQUE (lignes, md5)", async () => {
    const r = await lauf({ monat: "2026-11", apresAn: [SCHALTER] });
    expect(r.a.lignes).toBe(2);
    expect(r.v.verdict).toBe("IDENTIQUE"); expect(r.a.md5Lignes).toBe(r.b.md5Lignes);
    expect(r.text).toMatch(/après \+1\/−0/); TEXTE.push(r.text);
  }, 600000);
  it("octobre, mois marqué clos : la clé AN du seul côté « après » → IDENTIQUE (mois clos inchangé)", async () => {
    const r = await lauf({ monat: "2026-10", apresAn: [SCHALTER] });
    expect(r.a.lignes).toBe(2);
    expect(r.v.verdict).toBe("IDENTIQUE"); TEXTE.push(r.text);
  }, 600000);
  it("témoin : lohn:minijob_baustelle_mindest AN du seul côté « après » → DIFFÉRENT (l'outil voit la carte)", async () => {
    const r = await lauf({ monat: "2026-11", apresAn: ["lohn:minijob_baustelle_mindest"] });
    expect(r.v.verdict).toBe("DIFFÉRENT"); expect(r.text).toMatch(/champs qui diffèrent : .*brutto \+/); TEXTE.push(r.text);
  }, 600000);
});

describe("n°723 · ③ la paie ne lit pas le LNW ; aucune sortie ne porte un nom ni un montant", () => {
  it("aucun fichier de src/modules/lohn ni lib/lohn*.js n'importe lib/lnw.js ou lib/lnwPauseDeklariert.js", () => {
    const fichiers = [];
    const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) { if (n !== "__tests__") walk(p); } else if (/\.(js|jsx)$/.test(n)) fichiers.push(p); } };
    walk(join(REPO, "src/modules/lohn"));
    for (const n of readdirSync(join(REPO, "src/lib"))) if (/^lohn.*\.js$/.test(n)) fichiers.push(join(REPO, "src/lib", n));
    expect(fichiers.length).toBeGreaterThan(20);
    for (const f of fichiers) expect(readFileSync(f, "utf8"), f).not.toMatch(/from\s+["'][^"']*\/lnw(PauseDeklariert)?\.js["']/);
  });
  it("aucune sortie (LNW, paie) ne porte un nom, un maId ni un montant", () => {
    expect(TEXTE.length).toBeGreaterThanOrEqual(5);
    if (process.env.CMP_ZEIGEN) process.stdout.write("\n" + TEXTE.join("\n---\n") + "\n");
    for (const t of TEXTE) {
      for (const n of NAMEN) expect(t.includes(n), n).toBe(false);
      expect(t).not.toMatch(/erf-ma-|lnw-(Ahorn|Birke|Eiche|Linde)/); expect(t).not.toMatch(/\d+,\d{2}/); expect(t).not.toMatch(/€/);
    }
  });
});
