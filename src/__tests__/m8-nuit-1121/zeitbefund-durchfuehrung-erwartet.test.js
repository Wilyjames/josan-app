// ============================================================
//  NUIT 21.11.2026 (M8.material, n°237) — DURCH-1 : LE CONSTAT DEPUIS LA ZEITERFASSUNG ET LA
//  BESTÄTIGUNG RATTRAPÉE PAR LA LOHNBUCHHALTUNG ENVOIENT CE QU'ELLES ONT VU.
//  OUI de M3 POUR CODER (ulyq) : (a) `erwartet` obligatoire dans durchfuehrungSetzen — la clé NEUVE
//  zeitbefund:durchfuehrung_erwartet_pflicht_1121 (AUS) le porte, et ce banc liste TOUS les appelants de
//  l'app pour prouver qu'ils le passent déjà ; (b) `gesehen` passé à antwortDurchIstzeit, sous
//  lohn:ist_schritte_schreiben_1117 (AUS, exception n°253 : allumée ICI seulement, dans le monde du banc).
//  MONDE INVENTÉ, backend de démonstration ; aucun nom réel.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

vi.mock("../../modules/notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {}, zurueckziehenAlle: async () => {} } };
});
const { MEM, setDemo, setGlobalDemo, sGet } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { setSchreibRechteAktuell } = await import("../../lib/roles.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { zeitbefundRepository: Z } = await import("../../modules/zeitbefund/repository.js");
const { kastenDurchfuehrungAuftrag } = await import("../../modules/zeitbefund/zeiterfassung.js");
const { istzeitBestaetigungRepository: T } = await import("../../modules/bestaetigung/istzeitTor.js");
const { wKey } = await import("../../modules/bestaetigung/logic.js");

const KLE = "zeitbefund:durchfuehrung_erwartet_pflicht_1121";
const IST = "lohn:ist_schritte_schreiben_1117";
const ORT = { weekTag: "09.11-15.11.26", bi: 0, d: 0, pi: 0 };
const BASIS = { sid: "sid-237", tag: "2026-11-09", schichtDatum: "2026-11-09", person: { name: "Muster, Erika (erfunden)" }, ort: ORT, rolle: "einsatzleiter", akteur: "EL (erfunden)" };
const durch = async () => { const e = Object.values((await sGet("state:durchfuehrung", {})) || {})[0]; return e ? Object.values(e.schichten || {})[0] : null; };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); setVerlaufAkteur(null); setSchreibRechteAktuell(null);
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T10:00:00.000Z"));
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); _readFromFuerBank(null); setVerlaufAkteur(null); });

// ---------------------------------------------------------------------------------------------
//  (a) — TOUS LES APPELANTS DE L'APP, À LA SOURCE.
// ---------------------------------------------------------------------------------------------
const RACINE = new URL("../../../", import.meta.url).pathname;
function quellen(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (n === "__tests__" || n === "node_modules") continue;
    if (statSync(p).isDirectory()) quellen(p, out);
    else if (/\.(js|jsx|mjs)$/.test(n)) out.push(p);
  }
  return out;
}
/** L'appel entier : de « durchfuehrungSetzen( » à sa parenthèse fermante. */
function aufrufe(text) {
  const out = []; let i = -1;
  while ((i = text.indexOf("zeitbefundRepository.durchfuehrungSetzen(", i + 1)) >= 0) {
    let tiefe = 0, j = text.indexOf("(", i);
    for (; j < text.length; j++) { if (text[j] === "(") tiefe++; else if (text[j] === ")" && --tiefe === 0) break; }
    out.push(text.slice(i, j + 1));
  }
  return out;
}

describe("NUIT 21.11 · n°237 (a) — `erwartet` dans durchfuehrungSetzen", () => {
  it("PREUVE À LA SOURCE : chaque appelant de l'app passe `erwartet` (direct, ou par kastenDurchfuehrungAuftrag)", () => {
    const gefunden = [];
    for (const f of quellen(join(RACINE, "src"))) {
      const t = readFileSync(f, "utf8");
      for (const a of aufrufe(t)) gefunden.push([f.slice(RACINE.length), a]);
    }
    expect(gefunden.map(([f]) => f).sort(), "l'appel du Kasten, et lui seul").toEqual(["src/modules/zeitbefund/components/Zeiterfassung.jsx"]);
    // Z3 26.12 : la ligne passe par `tuer` (rangée sur l'appareil d'abord), le Kasten par `zeitbefundReiheLegen` ; la porte reçoit les mêmes arguments
    const z = readFileSync(join(RACINE, "src/modules/zeitbefund/components/Zeiterfassung.jsx"), "utf8"), i = z.indexOf('tuer("durchfuehrungSetzen", {'), j = z.indexOf('zeitbefundReiheLegen("durchfuehrungSetzen",');
    expect(i).toBeGreaterThan(0); expect(j).toBeGreaterThan(0); const direkt = z.slice(i, i + 700), kasten = z.slice(j, j + 300);
    expect(direkt, "la ligne : erwartet = le statut que la ligne montre").toMatch(/erwartet:\s*\(z\.durchfuehrung && z\.durchfuehrung\.status\) \|\| "offen"/);
    expect(kasten, "le Kasten : les ordres de kastenDurchfuehrungAuftrag").toMatch(/spaet\.grund \? auftraege\.map\(\(a\) => \(\{ \.\.\.a, notiz: spaet\.grund \}\)\) : auftraege, \(a, x\) => zeitbefundRepository\.durchfuehrungSetzen\(\{ \.\.\.a, \.\.\.x \}\)/);
    // La voie dynamique d'App.jsx (`zeitbefundRepository[a.befehl]`) ne porte que les ordres d'anwesenAuftrag.
    const einb = readFileSync(join(RACINE, "src/modules/zeitbefund/einbindung.js"), "utf8");
    expect([...einb.matchAll(/befehl:\s*"([^"]+)"/g)].map((m) => m[1]).sort()).toEqual(["istSetzen", "melden", "qualifizieren"]);
  });

  it("PREUVE : les ordres du Kasten entier portent `erwartet` (« offen », la seule ligne qu'ils écrivent)", () => {
    const z = (n) => ({ sid: "s" + n, tag: "2026-11-09", person: { name: `P${n} (erfunden)` }, ort: { ...ORT, pi: n }, durchfuehrung: { status: "offen" } });
    const { auftraege } = kastenDurchfuehrungAuftrag({ zeilen: [z(0), z(1)] }, { heute: "2026-11-11" });
    expect(auftraege).toHaveLength(2);
    expect(auftraege.every((a) => a.erwartet === "offen")).toBe(true);
  });

  it("clé AN : sans `erwartet`, la porte refuse — rien n'est écrit", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await expect(Z.durchfuehrungSetzen({ ...BASIS, status: "durchgefuehrt" })).rejects.toThrow("Ohne den gesehenen Stand");
    expect(await durch()).toBeNull();
  });

  it("clé AN : avec `erwartet`, le constat passe comme hier", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    await Z.durchfuehrungSetzen({ ...BASIS, status: "durchgefuehrt", erwartet: "offen" });
    expect((await durch()).st).toBe("durchgefuehrt");
  });

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : sans \`erwartet\`, le constat passe — l'app d'hier`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [KLE]: wert });
      await Z.durchfuehrungSetzen({ ...BASIS, status: "durchgefuehrt" });
      expect((await durch()).st).toBe("durchgefuehrt");
    });
});

// ---------------------------------------------------------------------------------------------
//  (b) — antwortDurchIstzeit juge ce que l'appelant a vu.
// ---------------------------------------------------------------------------------------------
const WT = "23.11-29.11.26";
const NAME = "Muster, Erika (erfunden)";
const SK = "b0:t2:p0";
const SNAP = { d: "2026-11-25", u: "07:00-15:00", b: "BST-237", t: "", f: "200 HELFER" };
const tor = (extra = {}) => T.antwortDurchIstzeit({ tag: WT, name: NAME, monday: "2026-11-23", schichtKey: SK, status: "bestaetigt", grund: "durch Lohnbuchhaltung (Istzeit)",
  quelle: "manuell", gesteTs: new Date().toISOString(), erfasstVon: "Lohn (erfunden)", snap: SNAP, alleSchichten: [{ schichtKey: SK, snap: SNAP }],
  zuweisungId: null, maId: null, baustelle: "BST-237", ziel: { weekTag: WT, bi: 0, tag: 2 }, ...extra });
const eintrag = () => ((MEM["state:conf2"] || {})[wKey(WT, NAME)] || {}).schichten?.[SK] || null;
const refusDesMa = () => { MEM["state:conf2"] = { [wKey(WT, NAME)]: { ts: "2026-11-11T09:00:00.000Z", schichten: { [SK]: { st: "abgelehnt", ts: "2026-11-11T09:00:00.000Z", quelle: "app", grund: "Arzttermin" } } } }; };

describe("NUIT 21.11 · n°237 (b) — antwortDurchIstzeit et ce que la Lohnbuchhaltung a vu", () => {
  beforeEach(() => { _readFromFuerBank({ [IST]: "an" }); setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" }); });

  it("le Mitarbeiter a refusé APRÈS la lecture (vu « offen ») : refus, le refus du Mitarbeiter reste", async () => {
    refusDesMa();
    await expect(tor({ gesehen: "offen" })).rejects.toThrow("inzwischen gesetzt");
    expect(eintrag().st).toBe("abgelehnt");
    expect(eintrag().grund).toBe("Arzttermin");
  });

  it("témoin : la Schicht est vraiment « offen » (vu « offen ») → la procuration s'écrit", async () => {
    await tor({ gesehen: "offen" });
    expect(eintrag().st).toBe("bestaetigt");
    expect(eintrag().stellvertretend).toBe(true);
  });

  it("témoin : vu « abgelehnt » (statut brut lu sur l'instantané) et toujours « abgelehnt » → la procuration s'écrit, comme hier", async () => {
    refusDesMa();
    await tor({ gesehen: "abgelehnt" });
    expect(eintrag().st).toBe("bestaetigt");
  });

  it("témoin : sans `gesehen`, la porte ne juge pas (hier)", async () => {
    refusDesMa();
    await tor();
    expect(eintrag().st).toBe("bestaetigt");
  });

  it("l'appelant (istSchritteNachholen) joint le statut BRUT de son instantané", () => {
    const t = readFileSync(join(RACINE, "src/modules/zeitbefund/istSchritte.js"), "utf8");
    const a = aufrufeVon(t, "antwortDurchIstzeit(");
    expect(a).toHaveLength(1);
    expect(a[0]).toMatch(/gesehen: \(await import\("\.\.\/bestaetigung\/istzeitGesehen\.js"\)\)\.istzeitStandAus\(d, \{/);
  });

  it("TÉMOIN — clé lohn:ist_schritte_schreiben_1117 ÉTEINTE : la porte refuse tout le monde, comme hier (rien d'écrit)", async () => {
    _readFromFuerBank({});
    await expect(tor({ gesehen: "offen" })).rejects.toThrow("Keine Berechtigung");
    expect(eintrag()).toBeNull();
  });
});

function aufrufeVon(text, kopf) {
  const out = []; let i = -1;
  while ((i = text.indexOf(kopf, i + 1)) >= 0) {
    let tiefe = 0, j = text.indexOf("(", i);
    for (; j < text.length; j++) { if (text[j] === "(") tiefe++; else if (text[j] === ")" && --tiefe === 0) break; }
    out.push(text.slice(i, j + 1));
  }
  return out;
}
