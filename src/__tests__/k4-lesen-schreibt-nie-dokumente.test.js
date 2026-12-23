// ============================================================
//  K4 · 29.10.2026 — K4-LESEN-DOKU « Lesen schreibt nie » (state:dokumente).
//  Befund Prod 3.5.5 : Tabs, die nur lesen dürfen, leiten beim Start Dokumente
//  ab (planFolger) und schreiben dabei `state:dokumente` — die Server-Wache
//  antwortet 403.
//  GEMESSENE URSACHE (Team-Modus, dieser Banc) : das STARTFENSTER, in dem
//  `role_permissions` noch nicht gelesen ist. App.jsx startet den planFolger,
//  sobald der Plan da ist, ohne Pause und ohne auf die Rechte zu warten ;
//  `darfPlanFolgen` (planFolger.js) lässt ohne Tabelle JEDES Profil durch
//  (« wie bisher »), `wache.still("nachfuehren")` (torwache.js → roles.js
//  `schreibRollen`) fällt auf den Code-Standard von « dateien » zurück. Ein
//  Profil, das laut Tabelle weder `plan.write` noch `schreiben.dateien` hat,
//  schreibt so die Geburt der Plan-Dokumente (dokument_setzen) — 403. EXT-25
//  (`ohneGeste`, storage.js) greift erst NACH dem Refus : kein Nachspielen,
//  aber der Versuch selbst und die vorsorgliche Warteschlangen-Ablage bleiben.
//  LESER aus dem Prod-Abzug (k4-prod-abzug 85caef48e, docs/abzug/prod-role-
//  permissions.tsv, 1826 Zeilen) : die Zeilen `plan.write` und `schreiben.dateien`
//  stehen unten WÖRTLICH. Leser = Profil, dem dort eines der beiden fehlt :
//  verwaltung, lohn (dateien ohne plan.write — ROT ohne Fix, sie stehen im
//  Code-Standard von « dateien »), material (plan.write ohne dateien), dazu
//  statistiker, projektmanager, unterkunft, fahrgemeinschaft, qm, mitarbeiter
//  (keines von beiden). teamleiter hat in Prod beide : KEIN Leser.
//  Fälle :
//   ① jeder Leser, Tabelle beim Durchgang noch nicht gelesen : 0 Schreibungen
//     beim Host, 0 Einträge in der Warteschlange, 0 Verlauf-Zeilen, 0 Geburten —
//     auch nachdem die Tabelle kommt (ROT ohne Fix, gemessen : verwaltung, lohn,
//     mitarbeiter je 23× setTeil:state:dokumente + Warteschlange) ;
//   ② Schreiber (master, beide Rechte), Tabelle kommt erst nach dem Start : der
//     Durchgang wartet und leitet dann ab wie bisher (Geburten > 0) ;
//   ③ Tabelle gelesen, Leser : 0 Schreibungen (Regressionsschutz) ;
//   ④ Demo (keine Tabelle, nie) : unverändert, der Code-Standard urteilt ;
//   ⑤ das Warten kippt nie in ein Schreiben : die Tabelle kommt nicht (Frist
//     abgelaufen) oder ihr Lesen schlägt fehl (leere Zeilen) — auch für einen
//     Schreiber 0 Schreibungen, 0 Warteschlange, 0 Verlauf, Bilanz ohneRecht +
//     nichtGemessen ; kommt die Tabelle danach, schreibt dieser Durchgang nicht nach.
//   ⑥ einsatzplaner (Prod : plan.write ohne schreiben.dateien ; v1-Rolle ohne
//     Profil am Schirm, ROLLE_ZU_DROLE kennt sie nicht, die Tabelle verwirft ihre
//     Zeilen) : kommt « einsatzplaner » als Profil an, startet der Durchgang nicht,
//     vor wie nach der Tabelle, 0 Schreibungen (ROT ohne Fix, falls er schrieb :
//     `wache.still` lässt ein Nicht-Profil durch, wie mitarbeiter in ①).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

vi.mock("../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202" }, status: 404 }) } }));

const VERWEIGERT = { code: "42501", message: "bank: Keine Berechtigung (erfunden)", status: 403 };
const LESE = new Set(["get", "getViele", "getPraefix", "getPraefixMit", "getBereich", "kopf", "teilVorlesen", "subscribe", "kontoId", "sitzungBeenden"]);

function hostWelt() {
  const lager = new Map(); const schreib = []; let erlaubt = false;
  const host = new Proxy({}, {
    get(_, name) {
      if (name === "then") return undefined;
      if (name === "get") return async (k) => (lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null);
      if (name === "subscribe") return () => () => {};
      if (name === "sitzungBeenden") return () => {};
      if (LESE.has(name)) return undefined;
      return async (k, v) => { schreib.push(`${String(name)}:${k}`); if (!erlaubt) throw { ...VERWEIGERT }; if (typeof v === "string") lager.set(k, v); return { version: 2 }; };
    },
  });
  return { host, schreib, erlauben: (j) => { erlaubt = j; } };
}

const kopf = () => ({ v: 1, am: "2026-10-29T08:00:00Z", da: true });
const lagerNeu = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

let welt, M, lsSchreib;
async function laden({ demo }) {
  welt = hostWelt(); lsSchreib = [];
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { lsSchreib.push(k); m.set(k, v); }, removeItem: (k) => { lsSchreib.push(k); m.delete(k); } });
  vi.resetModules();
  const S = await import("../lib/storage.js");
  S.setDemo(!!demo);
  if (!demo) window.storage = welt.host;
  // 23.12.2026 : gelesene, leere Schalterkarte (alles AUS) ; ungelesen hält der planFolger an (planfolger-ohne-schalterkarte-1223.test.js)
  (await import("../data/backendFlag.js"))._readFromFuerBank({});
  M = {
    S,
    R: await import("../lib/rechteSpeicher.js"),
    roles: await import("../lib/roles.js"),
    V: await import("../lib/verlauf.js"),
    P: await import("../lib/dokument/planFolger.js"),
    A: await import("../lib/dokument/ablage.js"),
    data: (await import("../lib/demoData.js")).demoData(),
  };
  M.R.setRechteZeilen(null);
}

/** Prod-Abzug 85caef48e, wörtlich : alle Zeilen mit plan.write oder schreiben.dateien. */
const PROD_ZEILEN = `administrator	plan.write
administrator	schreiben.dateien
geschaeftsfuehrung	plan.write
geschaeftsfuehrung	schreiben.dateien
teamleiter	plan.write
teamleiter	schreiben.dateien
einsatzplaner	plan.write
einsatzleiter	plan.write
einsatzleiter	schreiben.dateien
kraftstoff	plan.write
kraftstoff	schreiben.dateien
fuhrpark	plan.write
fuhrpark	schreiben.dateien
verwaltung	schreiben.dateien
lohn	schreiben.dateien
materialwirtschaft	plan.write
ln_manager	plan.write
ln_manager	schreiben.dateien`.split("\n").map((z) => { const [rolle, permission] = z.split("\t"); return { rolle, permission }; });
const prodTabelle = () => PROD_ZEILEN.map((z) => ({ ...z }));
/** Leser laut Prod : Profile, denen plan.write ODER schreiben.dateien fehlt. */
function prodLeser() {
  const hat = (d, p) => PROD_ZEILEN.some((z) => z.permission === p && M.R.ROLLE_ZU_DROLE[z.rolle] === d);
  return Object.values(M.R.ROLLE_ZU_DROLE).filter((d) => !(hat(d, "plan.write") && hat(d, "schreiben.dateien")));
}
const durchgang = (drole, mehr = {}) => M.P.planFolgenAufGeraet(M.data, { ablage: M.A.dokumentAblage, von: "Bank", wer: `${drole}|${drole}@bank.invalid`, kopf, lager: lagerNeu(), ...mehr });
const ruhe = () => new Promise((r) => setTimeout(r, 30));
const verlaufZeilen = () => lsSchreib.concat(welt.schreib).filter((k) => /eventlog|verlauf/i.test(k) && !/^spiegel:/.test(k));   // Verlauf = state:eventlog*, verlauf:offen (ohne Lese-Spiegel)
const warteschlange = () => lsSchreib.filter((k) => /ausstand/i.test(k));

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K4-LESEN-DOKU · ein lesender Tab schreibt state:dokumente nie", () => {
  it("① Leser laut Prod, Tabelle beim Start noch nicht gelesen : keine Schreibung, keine Warteschlange, kein Verlauf", async () => {
    await laden({ demo: false });
    const leser = prodLeser();
    expect(leser).toEqual(expect.arrayContaining(["verwaltung", "lohn", "material", "qm"]));
    expect(leser).not.toContain("teamleiter");
    const befund = {};
    for (const d of leser) {
      await laden({ demo: false });
      M.V.setVerlaufAkteur({ name: "Bank " + d, drole: d });
      const lauf = durchgang(d);
      await ruhe();
      M.R.setRechteZeilen(prodTabelle());   // die Tabelle kommt nach dem Start
      const b = await lauf;
      await ruhe();
      const f = { host: welt.schreib, warteschlange: warteschlange(), ausstehend: M.S.ausstehendeSchreibungen().length, verlauf: verlaufZeilen(), geburten: b.ln.angelegt.length + b.checkliste.angelegt.length };
      if (f.host.length || f.warteschlange.length || f.ausstehend || f.verlauf.length || f.geburten) befund[d] = { ...f, host: `${f.host.length}× ${[...new Set(f.host)].join(", ")}` };
    }
    expect(befund).toEqual({});
  });

  it("② Schreiber, Tabelle kommt nach dem Start : der Durchgang wartet und leitet dann ab", async () => {
    await laden({ demo: false });
    welt.erlauben(true);
    M.V.setVerlaufAkteur({ name: "Bank master", drole: "master" });
    let fertig = false;
    const lauf = durchgang("master").then((b) => { fertig = true; return b; });
    await ruhe();
    expect(welt.schreib, "vor der Tabelle : nichts").toEqual([]);
    M.R.setRechteZeilen(prodTabelle());
    const b = await lauf;
    expect(fertig).toBe(true);
    expect(b.ohneRecht).toBeFalsy();
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
    expect(welt.schreib.some((s) => s.endsWith(":state:dokumente"))).toBe(true);
    await new Promise((r) => setTimeout(r, 300));   // der Verlauf des Schreibers läuft aus, bevor der nächste Fall zählt
  });

  it("③ Tabelle gelesen, Leser : 0 Schreibungen", async () => {
    await laden({ demo: false });
    const leser = "verwaltung";
    M.R.setRechteZeilen(prodTabelle());
    M.V.setVerlaufAkteur({ name: "Bank " + leser, drole: leser });
    const b = await durchgang(leser);
    expect(b.ohneRecht).toBe(true);
    expect(welt.schreib).toEqual([]);
    expect(warteschlange()).toEqual([]);
    expect(verlaufZeilen()).toEqual([]);
  });

  it("④ Demo ohne Tabelle : unverändert, der Code-Standard urteilt", async () => {
    await laden({ demo: true });
    M.V.setVerlaufAkteur({ name: "Bank master", drole: "master" });
    const b = await durchgang("master");
    expect(b.ln.angelegt.length + b.checkliste.angelegt.length).toBeGreaterThan(0);
    expect(M.R.rechteGeladen()).toBe(false);
  });

  it("⑤ das Warten kippt nie in ein Schreiben : Frist abgelaufen oder Lesefehler → nichts", async () => {
    for (const ausgang of ["frist", "lesefehler"]) {
      await laden({ demo: false });
      welt.erlauben(true);   // selbst ein Schreiber : ohne Tabelle kein Urteil, also nichts
      M.V.setVerlaufAkteur({ name: "Bank master", drole: "master" });
      const lauf = durchgang("master", { rechteFrist: 60 });
      await ruhe();
      if (ausgang === "lesefehler") M.R.setRechteZeilen([]);   // rechteLaden scheitert / Abmeldung : keine Tabelle
      const b = await lauf;
      expect(b.ohneRecht, ausgang).toBe(true);
      expect(b.nichtGemessen, ausgang).toBe(true);
      expect(M.P.planFolgerSignatur(M.data, { ablage: M.A.dokumentAblage, wer: "master|x", bilanz: b }), `${ausgang} : keine Signatur, der nächste Anstoß versucht neu`).toBeNull();
      M.R.setRechteZeilen(prodTabelle());   // kommt sie später, schreibt DIESER Durchgang nicht nach
      await ruhe(); await ruhe();
      expect(welt.schreib, ausgang).toEqual([]);
      expect(warteschlange(), ausgang).toEqual([]);
      expect(M.S.ausstehendeSchreibungen(), ausgang).toHaveLength(0);
      expect(verlaufZeilen(), ausgang).toEqual([]);
    }
  });

  it("⑥ einsatzplaner laut Prod (plan.write ohne schreiben.dateien) : kein Durchgang, 0 Schreibungen", async () => {
    await laden({ demo: false });
    expect(PROD_ZEILEN.filter((z) => z.rolle === "einsatzplaner").map((z) => z.permission)).toEqual(["plan.write"]);
    M.V.setVerlaufAkteur({ name: "Bank einsatzplaner", drole: "einsatzplaner" });
    const lauf = durchgang("einsatzplaner");
    await ruhe();
    M.R.setRechteZeilen(prodTabelle());
    const b = await lauf;
    await ruhe();
    expect(welt.schreib).toEqual([]);
    expect(warteschlange()).toEqual([]);
    expect(verlaufZeilen()).toEqual([]);
    expect(M.P.darfPlanFolgen("einsatzplaner")).toBe(false);
    expect(b.ohneRecht).toBe(true);
  });
});
