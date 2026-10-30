// ============================================================
//  QCM PK.2 — INTERNE POST: ZUERST DIE TABELLE, UND NICHTS WIRD GELÖSCHT.
//
//  DER ENTSCHEID. Inhaber-QCM vom 30.10.2026, Zeile PK.2
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md:145): « Messages de la Dispo :
//  durée de conservation — a) Passer à une table d'abord, sans effacer ».
//  Gefragt war die Aufbewahrungsfrist der internen Post der Disposition
//  (`state:dispomsgs`, Label „Interne Post", lib/kollisionsText.js:91).
//  Geantwortet ist eine REIHENFOLGE und ein Verbot: erst der Umzug in die
//  Tabelle, und dabei verschwindet keine Nachricht. Eine Frist nennt der
//  Entscheid nicht — also gibt es keine.
//
//  WAS SCHON LAG, UND HIER NUR BEWIESEN WIRD (Auftragsregel 3: was erfüllt
//  ist, wird mit Datei:Zeile belegt und nicht neu gebaut):
//   ④ die Tabelle samt Spiegel- und Paritätsfunktion liegt serverseitig
//     (20261027010100_kvs_chat.sql);
//   ⑤ der Spiegel-Eintrag steht im Register (kvSpiegelKv4.js:9);
//   ⑥ die Lesequelle steht im Register und ist NICHT gesperrt
//     (kvLeseQuellen.js:59, `sperre: null`);
//   ⑦ der Schalter `read_from["kvs:dispomsgs"]` führt die Lesung wirklich
//     an die Tabelle (kvTabellenLesen.js:24).
//  Der Schalter selbst wird von keinem Baulos gestellt.
//
//  WAS NEU IST: die Frist in Code (`postAufbewahrung`), der Satz auf dem
//  Schirm, und ⑧ — die Wache, die rot wird, sobald irgendwo in `src/` nach
//  ALTER gelöscht würde. Ein Aufräumen von Hand (eine Baustelle, ein
//  Werksreset) ist etwas anderes als eine Frist und bleibt erlaubt.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { KV_SPIEGEL_KV4 } from "../../../data/kvSpiegelKv4.js";
import { KV_LESE_QUELLEN, LESE_PRAEFIX, leseDomaeneVon, leseOffen } from "../../../data/kvLeseQuellen.js";
import { leseModusFuer } from "../../../data/kvTabellenLesen.js";
import {
  AUFBEWAHRUNG_TAGE, DISPO_POST_DOMAENE, DISPO_POST_KEY, DISPO_POST_TABELLE,
  POST_MODI, darfPostVerfallen, postAufbewahrung, postAufbewahrungSatz,
} from "../postAufbewahrung.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const MODUL = readFileSync("src/modules/chat/postAufbewahrung.js", "utf8");
const MIGRATION = readFileSync("supabase/migrations/20261027010100_kvs_chat.sql", "utf8");

/** Alle Quellen unter src/, ohne die Bänke. */
function quellen(wurzel = "src", raus = []) {
  for (const e of readdirSync(wurzel)) {
    const p = join(wurzel, e);
    if (statSync(p).isDirectory()) { if (e !== "__tests__") quellen(p, raus); continue; }
    if (/\.(js|jsx)$/.test(e)) raus.push(p);
  }
  return raus;
}

describe("QCM PK.2 — die Aufbewahrung der internen Post", () => {
  it("① keine Frist: unbegrenzt, und kein Löschen", () => {
    expect(AUFBEWAHRUNG_TAGE, "`null` = unbegrenzt").toBe(null);
    const b = postAufbewahrung();
    expect(b.unbegrenzt).toBe(true);
    expect(b.tage).toBe(null);
    expect(b.loeschenErlaubt).toBe(false);
    expect(b.schluessel).toBe("state:dispomsgs");
    expect(b.tabelle).toBe("chat_kv_nachrichten");
    expect(b.domaene).toBe("dispomsgs");
  });

  it("② die Tür sagt immer nein, und nennt den Entscheid", () => {
    const u = darfPostVerfallen();
    expect(u.erlaubt).toBe(false);
    expect(u.grund).toContain("PK.2");
    expect(u.grund, "auf deutsch").toMatch(/gelöscht/);
  });

  it("③ der Satz nennt beide Hälften des Entscheids, und den Stand", () => {
    const satz = postAufbewahrungSatz();
    expect(satz, "keine Frist").toMatch(/nicht nach Frist gelöscht/);
    expect(satz, "zuerst die Tabelle").toMatch(/zuerst in eine Tabelle/);
    expect(satz, "und nichts geht verloren").toMatch(/keine verloren/);
    expect(postAufbewahrungSatz("kv")).toMatch(/noch im alten Speicher/);
    expect(postAufbewahrungSatz("dual")).toMatch(/verglichen/);
    expect(postAufbewahrungSatz("tables")).toMatch(/die Tabelle trägt/);
    expect(postAufbewahrungSatz("quatsch"), "ein unbekannter Stand wird nicht behauptet").toBe(satz);
    expect(postAufbewahrung("tables").aufTabelle).toBe(true);
    expect(postAufbewahrung("dual").umzugLaeuft).toBe(true);
    expect(postAufbewahrung("kv").aufTabelle).toBe(false);
    expect(postAufbewahrung("quatsch").modus).toBe(null);
    expect(POST_MODI).toEqual(["kv", "dual", "tables"]);
  });

  it("④ BEWEIS — die Tabelle liegt serverseitig, mit Spiegel und Parität", () => {
    expect(MIGRATION, "eine Zeile je Nachricht").toContain("chat_kv_nachrichten");
    expect(MIGRATION).toMatch(/create or replace function public\.kvs_dispomsgs\(/);
    expect(MIGRATION).toMatch(/create or replace function public\.kvs_dispomsgs_paritaet\(/);
    expect(MIGRATION).toContain("('dispomsgs', 'state:dispomsgs'");
  });

  it("⑤ BEWEIS — der Spiegel steht im Register", () => {
    expect(KV_SPIEGEL_KV4[DISPO_POST_DOMAENE]).toEqual({
      quelle: "kv:state:dispomsgs", tabelle: DISPO_POST_TABELLE,
      migration: "20261027010100_kvs_chat.sql",
    });
  });

  it("⑥ BEWEIS — die Lesequelle steht im Register und ist nicht gesperrt", () => {
    const q = KV_LESE_QUELLEN[DISPO_POST_DOMAENE];
    expect(q, "die Domäne ist registriert").toBeTruthy();
    expect(q.schluessel).toBe(DISPO_POST_KEY);
    expect(q.tabelle).toBe(DISPO_POST_TABELLE);
    expect(q.sperre, "nichts hält die Tabellen-Lesung auf").toBe(null);
    expect(leseOffen(DISPO_POST_DOMAENE), "also angeboten").toBe(true);
    expect(leseDomaeneVon(DISPO_POST_KEY)).toBe(DISPO_POST_DOMAENE);
  });

  it("⑦ BEWEIS — der Schalter führt die Lesung wirklich an die Tabelle", () => {
    const schalter = (karte) => (name) => karte[name];
    const n = LESE_PRAEFIX + DISPO_POST_DOMAENE;
    expect(n).toBe("kvs:dispomsgs");
    expect(leseModusFuer(DISPO_POST_KEY, schalter({})), "ohne Schalter: der alte Speicher").toBe("kv");
    expect(leseModusFuer(DISPO_POST_KEY, schalter({ [n]: "dual" }))).toBe("dual");
    expect(leseModusFuer(DISPO_POST_KEY, schalter({ [n]: "tables" }))).toBe("tables");
    expect(leseModusFuer(DISPO_POST_KEY, schalter({ [n]: "quatsch" })), "ein Unsinn bleibt kv").toBe("kv");
  });

  it("⑧ WACHE — nirgends in src/ wird interne Post nach ALTER gelöscht", () => {
    const alter = /\b(frist|aelter|älter|older|verfall|verfallen|retention|ttl|cutoff|aufbewahrungstage)\b/i;
    const treffer = [];
    for (const f of quellen()) {
      if (f.endsWith("postAufbewahrung.js")) continue;   // das Modul NENNT die Frist, es löscht nicht
      const txt = readFileSync(f, "utf8");
      if (!txt.includes("dispomsgs")) continue;
      txt.split("\n").forEach((l, i) => {
        if (l.includes("dispomsgs") && alter.test(l)) treffer.push(`${f}:${i + 1} ${l.trim().slice(0, 120)}`);
      });
    }
    expect(treffer, "Inhaber-Entscheid PK.2: « sans effacer » — interne Post verfällt nicht").toEqual([]);
  });

  it("⑨ SCHIRM — der Satz steht da, wo die Post gelesen wird", () => {
    expect(APP, "das Modul ist importiert").toContain('from "../modules/chat/postAufbewahrung.js"');
    expect(APP, "der Hinweis trägt seinen testid").toContain('data-testid="dispopost-aufbewahrung"');
    const zeile = APP.split("\n").find((l) => l.includes('data-testid="dispopost-aufbewahrung"'));
    expect(zeile, "im Abschnitt der privaten Nachrichten").toContain("PRIVATE NACHRICHTEN");
    expect(zeile, "und er kommt aus dem Modul").toContain("postAufbewahrungSatz()");
    expect(APP, "kein neuer data-anker").not.toContain('data-anker="dispopost-aufbewahrung"');
  });

  it("⑩ das Modul stellt keinen Schalter und schreibt nichts", () => {
    expect(MODUL, "Blattmodul").not.toMatch(/^import /m);
    expect(MODUL).not.toMatch(/sSet\(|sGet\(|\.rpc\(|modusFuer\(/);
  });
});
