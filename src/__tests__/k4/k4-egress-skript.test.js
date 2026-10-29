// ============================================================
//  K4-EGRESS · 29.10.2026 — DIE WACHEN DES MESS-SKRIPTS
//  scripts/k4/egress-messung.mjs, OHNE NETZ (Koordinator #43 6497767435).
//
//  ① Exit 2 VOR jedem Netz : Prod-Ref ohne --nur-lesen-prod, Prod-Adresse
//     (josan-cockpit.de, und jedes unbekannte Host — src/lib/umgebung.js),
//     fremde/fehlende Ref, --signal ohne --lokal, --lokal mit --url ;
//     Exit 1 : Staging ohne EGRESS_EMAIL/EGRESS_PASSWORT. Der Prozess endet,
//     ohne Playwright zu starten (Node-fetch ist eine Falle, die nie auslöst).
//  ② schreibUrteil : GET ja ; POST/PATCH/PUT/DELETE auf Tabellen nein ; RPC
//     nur, wenn leseAufrufe.js sie als lesend nennt (dokument_setzen nein,
//     dokumente_koepfe_stand_lesen ja ; volatile Leser nur ohne --streng) ;
//     Anmeldung ja, logout nein ; Storage-Upload nein, Signieren ja ;
//     Funktionen nur Lese-Aktionen ; fremde Schreibung nein.
//  ③ Summen je Endpunkt und app_state-Schlüssel, je Minute Leerlauf.
//  Das Skript wird gegen kein Supabase-Projekt gestartet. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect } from "vitest";
import process from "node:process";
import { spawn } from "node:child_process";
import { zugangPruefen, schreibUrteil, endpunktVon, summierer, zeilenAus, PRODUKTION, STAGING } from "../../../scripts/k4/egress-messung.mjs";

const SKRIPT = "scripts/k4/egress-messung.mjs";
const FALLE = "data:text/javascript,globalThis.fetch=()=>{process.stderr.write('NETZ\\n');process.exit(99)}";
const KONTO = { EGRESS_EMAIL: "p-k4-egress@josan-test.invalid", EGRESS_PASSWORT: "erfunden" };
const SB = (ref) => `https://${ref}.supabase.co`;
const lauf = (args, env = {}, ms = 20000) => new Promise((fertig) => {
  const t0 = Date.now();
  const k = spawn(process.execPath, ["--import", FALLE, SKRIPT, ...args], { env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env } });
  let aus = ""; k.stdout.on("data", (d) => { aus += d; }); k.stderr.on("data", (d) => { aus += d; });
  const uhr = setTimeout(() => k.kill("SIGKILL"), ms);
  k.on("exit", (code) => { clearTimeout(uhr); fertig({ code, aus, ms: Date.now() - t0 }); });
});

describe("K4-EGRESS ① Zugang vor jedem Netz", () => {
  it("Prod-Ref ohne --nur-lesen-prod → 2 ; mit → zugelassen (nur lesend)", () => {
    expect(zugangPruefen(["--url", "https://josan-cockpit.de", "--ref", PRODUKTION], KONTO).exit).toBe(2);
    const ok = zugangPruefen(["--url", "https://josan-cockpit.de", "--ref", PRODUKTION, "--nur-lesen-prod"], KONTO);
    expect(ok.exit).toBeUndefined(); expect(ok.prod).toBe(true);
  });
  it("Prod-Adresse mit Staging-Ref → 2 ; unbekanntes Host zählt als Produktion", () => {
    expect(zugangPruefen(["--url", "https://josan-cockpit.de", "--ref", STAGING], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--url", "http://localhost:5173", "--ref", STAGING], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev", "--ref", STAGING], KONTO).exit).toBeUndefined();
  });
  it("fremde oder fehlende Ref, fehlende Adresse, --signal ohne --lokal, --lokal mit --url → 2", () => {
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev", "--ref", "abcdefghijklmnopqrst"], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev"], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--ref", STAGING], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev", "--ref", STAGING, "--signal", "state:dokumente"], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--lokal", "--url", "https://josan-app-staging.x.workers.dev"], KONTO).exit).toBe(2);
    expect(zugangPruefen(["--lokal", "--signal", "state:dokumente"], {}).modus).toBe("lokal");
  });
  it("Staging ohne Zugangsdaten → 1", () => {
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev", "--ref", STAGING], {}).exit).toBe(1);
    expect(zugangPruefen(["--url", "https://josan-app-staging.x.workers.dev", "--ref", STAGING], { EGRESS_EMAIL: "x@y.invalid" }).exit).toBe(1);
  });
  it("der Prozess : Exit 2 bzw. 1, bevor Playwright startet, ohne Netz, ohne Zugangsdaten in der Ausgabe", async () => {
    const a = await lauf(["--url", "https://josan-cockpit.de", "--ref", PRODUKTION], KONTO);
    expect(a.code).toBe(2); expect(a.aus).toMatch(/nur-lesen-prod/); expect(a.aus).not.toMatch(/NETZ|Umgebung:/);
    const b = await lauf(["--url", "https://josan-app-staging.x.workers.dev", "--ref", "abcdefghijklmnopqrst"], KONTO);
    expect(b.code).toBe(2); expect(b.aus).not.toMatch(/NETZ|Umgebung:/);
    const c = await lauf(["--url", "https://josan-app-staging.x.workers.dev", "--ref", STAGING]);
    expect(c.code).toBe(1); expect(c.aus).not.toMatch(/NETZ|Umgebung:/);
    for (const x of [a, b, c]) expect(x.aus).not.toContain(KONTO.EGRESS_PASSWORT);
  }, 60000);
});

describe("K4-EGRESS ② nichts Schreibendes geht durch", () => {
  const u = (p) => SB(STAGING) + p;
  const fall = (method, p, body, o) => schreibUrteil({ method, url: u(p), body }, o).erlaubt;
  it("Tabellen : GET/HEAD ja, POST/PATCH/PUT/DELETE nein", () => {
    expect(fall("GET", "/rest/v1/app_state?select=value,version&key=eq.state:dokumente")).toBe(true);
    expect(fall("HEAD", "/rest/v1/app_state")).toBe(true);
    for (const m of ["POST", "PATCH", "PUT", "DELETE"]) expect(fall(m, "/rest/v1/app_state?key=eq.state:dokumente"), m).toBe(false);
  });
  it("RPC : nur die benannten Leser (leseAufrufe.js)", () => {
    expect(fall("POST", "/rest/v1/rpc/dokumente_koepfe_stand_lesen")).toBe(true);
    expect(fall("POST", "/rest/v1/rpc/plan_wochen_lesen")).toBe(true);
    expect(fall("POST", "/rest/v1/rpc/app_state_praefix_lesen")).toBe(true);
    expect(fall("POST", "/rest/v1/rpc/glocke_meldungen")).toBe(true);
    for (const fn of ["dokument_setzen", "dokumente_entfernen", "app_state_setzen_mit_entfernen", "glocke_senden", "kollision_zaehlen", "plan_woche_schreiben", "kv_eintraege_setzen"]) {
      expect(fall("POST", "/rest/v1/rpc/" + fn), fn).toBe(false);
    }
    expect(fall("POST", "/rest/v1/rpc/kv_tabellen_lesen")).toBe(true);
    expect(fall("POST", "/rest/v1/rpc/kv_tabellen_lesen", null, { streng: true })).toBe(false);
  });
  it("Auth, Storage, Funktionen, fremde Adressen", () => {
    expect(fall("POST", "/auth/v1/token?grant_type=password")).toBe(true);
    expect(fall("GET", "/auth/v1/user")).toBe(true);
    expect(fall("POST", "/auth/v1/logout")).toBe(false);
    expect(fall("PUT", "/auth/v1/user")).toBe(false);
    expect(fall("GET", "/storage/v1/object/sign/kv-dateien/file:x?token=t")).toBe(true);
    expect(fall("POST", "/storage/v1/object/sign/kv-dateien")).toBe(true);
    expect(fall("POST", "/storage/v1/object/kv-dateien/file:x")).toBe(false);
    expect(fall("PUT", "/storage/v1/object/kv-dateien/file:x")).toBe(false);
    expect(fall("DELETE", "/storage/v1/object/kv-dateien")).toBe(false);
    expect(fall("POST", "/functions/v1/admin-accounts", JSON.stringify({ action: "list" }))).toBe(true);
    expect(fall("POST", "/functions/v1/admin-accounts", JSON.stringify({ action: "create" }))).toBe(false);
    expect(fall("POST", "/functions/v1/push-dispatch", "{}")).toBe(false);
    expect(schreibUrteil({ method: "POST", url: "https://example.invalid/x" }).erlaubt).toBe(false);
    expect(schreibUrteil({ method: "GET", url: "https://example.invalid/x" }).erlaubt).toBe(true);
  });
});

describe("K4-EGRESS ③ die Summen", () => {
  it("Endpunkte : Tabelle, RPC, Storage, Auth, Echtzeit ; app_state je Schlüssel", () => {
    expect(endpunktVon(SB(STAGING) + "/rest/v1/app_state?select=value,version&key=eq.state%3Adokumente")).toEqual({ endpunkt: "rest/v1/app_state", schluessel: "state:dokumente" });
    expect(endpunktVon(SB(STAGING) + "/rest/v1/app_state?select=key,value&key=in.(a,b,c)").schluessel).toBe("in(3)");
    expect(endpunktVon(SB(STAGING) + "/rest/v1/rpc/dokumente_koepfe_stand_lesen").endpunkt).toBe("rpc/dokumente_koepfe_stand_lesen");
    expect(endpunktVon(SB(STAGING) + "/rest/v1/plan_wochen?select=*").endpunkt).toBe("rest/v1/plan_wochen");
    expect(endpunktVon(SB(STAGING) + "/storage/v1/object/sign/kv-dateien/file:1").endpunkt).toBe("storage/v1/object/sign/kv-dateien");
    expect(endpunktVon(SB(STAGING) + "/auth/v1/token?grant_type=password").endpunkt).toBe("auth/v1/token");
    expect(endpunktVon(`wss://${STAGING}.supabase.co/realtime/v1/websocket?vsn=2.0.0`).endpunkt).toBe("realtime");
  });
  it("summiert je Phase × Endpunkt, je Schlüssel, und je Minute Leerlauf", () => {
    const s = summierer();
    s.antwort("boot", SB(STAGING) + "/rest/v1/app_state?key=eq.state:dokumente", 5_000_000, 900_000);
    s.antwort("boot", SB(STAGING) + "/rest/v1/app_state?key=eq.state:msgs", 1000);
    s.antwort("leerlauf", SB(STAGING) + "/rest/v1/rpc/dokumente_koepfe_stand_lesen", 600_000);
    s.antwort("leerlauf", SB(STAGING) + "/rest/v1/rpc/dokumente_koepfe_stand_lesen", 600_000);
    s.gesperrt("boot", "POST", SB(STAGING) + "/rest/v1/rpc/dokument_setzen", "x");
    const b = s.bericht({ leerlaufMin: 5 });
    expect(b.summe.boot).toEqual({ n: 2, dek: 5_001_000, kod: 901_000 });
    expect(b.summe.leerlauf.dek).toBe(1_200_000);
    expect(b.jeMinute).toEqual({ n: 0.4, dek: 240_000, kod: 240_000 });
    expect(b.schluessel.find((x) => x.name === "state:dokumente").dek).toBe(5_000_000);
    const z = zeilenAus(b);
    expect(z).toContain("BLOCKIERT boot POST rpc/dokument_setzen n=1");
    expect(z.some((l) => l.startsWith("JE_MINUTE leerlauf"))).toBe(true);
  });
});
