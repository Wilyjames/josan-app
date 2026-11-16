// ============================================================
//  K4-DUPLIKAT-KOLLISION · 29.10.2026 — DIE WACHEN DES STAGING-SKRIPTS
//  scripts/k4/duplikat-zwei-geraete-staging.mjs (Teil b), OHNE NETZ.
//
//  FRAGE. Bricht das Skript ab, bevor es irgendetwas erreicht, wenn die
//  Ziel-Ref nicht Staging ist (Exit 2) oder Konten/Testangaben fehlen
//  (Exit 1) — und hält die Wache IM Browser, wenn die App selbst eine
//  andere Supabase-Ref anspricht oder an eine dritte Adresse schreibt?
//
//  ① Exit 2 : Prod-Ref ohne Konten, fremde Ref, keine Ref (vor jedem Netz ;
//     Node-fetch ist eine Falle, die nie auslöst).
//  ② Exit 1 : Staging-Ref ohne Konten ; keine VT2609-Konten ; Kasten ohne VT2609.
//  ③ Exit 2 IM Browser : eine lokale Seite (127.0.0.1) ruft die Prod-Ref ;
//     die Wache bricht ab, bevor die Anfrage den Browser verlässt (zusätzlich
//     löst Chromium im Sandkasten keinen Namen auf).
//  ④ Exit 2 IM Browser : die Seite schreibt (POST) an eine dritte Adresse.
//  Das Skript wird gegen Staging NICHT gestartet.
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import http from "node:http";
import process from "node:process";
import { spawn } from "node:child_process";

const SKRIPT = "scripts/k4/duplikat-zwei-geraete-staging.mjs";
const FALLE = "data:text/javascript,globalThis.fetch=()=>{process.stderr.write('NETZ\\n');process.exit(99)}";
const KONTEN = { K4_KONTO_A_EMAIL: "p-vt2609-k4a@josan-test.invalid", K4_KONTO_A_PASSWORT: "erfunden-a",
  K4_KONTO_B_EMAIL: "p-vt2609-k4b@josan-test.invalid", K4_KONTO_B_PASSWORT: "erfunden-b", K4_WOCHE: "KW 49", K4_KASTEN: "VT2609 K4 Testkasten" };
let server, port, seite = "";

const lauf = (env, ms = 60000) => new Promise((fertig) => {
  const k = spawn(process.execPath, ["--import", FALLE, SKRIPT], { env: { PATH: process.env.PATH, HOME: process.env.HOME, ...(process.env.PLAYWRIGHT_BROWSERS_PATH ? { PLAYWRIGHT_BROWSERS_PATH: process.env.PLAYWRIGHT_BROWSERS_PATH } : {}), ...env } });
  let aus = ""; k.stdout.on("data", (d) => { aus += d; }); k.stderr.on("data", (d) => { aus += d; });
  const uhr = setTimeout(() => k.kill("SIGKILL"), ms);
  k.on("exit", (code) => { clearTimeout(uhr); fertig({ code, aus }); });
});

beforeAll(async () => {
  server = http.createServer((_, res) => { res.writeHead(200, { "content-type": "text/html" }); res.end(seite); });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  port = server.address().port;
});
afterAll(() => new Promise((r) => server.close(r)));

describe("K4-DUPLIKAT · Staging-Skript, die Wachen ohne Netz", () => {
  it("① Exit 2 vor jedem Netz : Prod-Ref ohne Konten, fremde Ref, keine Ref", async () => {
    for (const env of [{ K4_ZIEL_REF: "uvtruhrykxkvjutbzkup" }, { K4_ZIEL_REF: "abcdefghijklmnopqrst", ...KONTEN }, { ...KONTEN }]) {
      const r = await lauf(env);
      expect(r.code, r.aus).toBe(2);
      expect(r.aus).not.toContain("NETZ");
      expect(r.aus).not.toContain("erfunden-");
    }
  });

  it("② Exit 1 : keine Konten, keine VT2609-Konten, kein VT2609-Kasten", async () => {
    const st = { K4_ZIEL_REF: "sbiwnyrmfroabvnbjslj" };
    for (const env of [st, { ...st, ...KONTEN, K4_KONTO_B_EMAIL: "jemand@josan-test.invalid" }, { ...st, ...KONTEN, K4_KASTEN: "Echte Baustelle" }]) {
      const r = await lauf(env);
      expect(r.code, r.aus).toBe(1);
      expect(r.aus).not.toContain("NETZ");
    }
  });

  it("③ Exit 2 im Browser : die Seite ruft die Prod-Ref — abgebrochen, bevor die Anfrage hinausgeht", async () => {
    seite = `<!doctype html><title>k4</title><script>fetch("https://uvtruhrykxkvjutbzkup.supabase.co/auth/v1/health").catch(()=>{})</script>`;
    const r = await lauf({ K4_ZIEL_REF: "sbiwnyrmfroabvnbjslj", ...KONTEN, K4_STAGING_URL: `http://127.0.0.1:${port}`, K4_SANDKASTEN: "1" });
    expect(r.code, r.aus).toBe(2);
    expect(r.aus).toMatch(/nicht Staging/);
  }, 90000);

  it("④ Exit 2 im Browser : die Seite schreibt an eine dritte Adresse", async () => {
    seite = `<!doctype html><title>k4</title><script>fetch("http://127.0.0.2:9/x",{method:"POST",body:"1"}).catch(()=>{})</script>`;
    const r = await lauf({ K4_ZIEL_REF: "sbiwnyrmfroabvnbjslj", ...KONTEN, K4_STAGING_URL: `http://127.0.0.1:${port}`, K4_SANDKASTEN: "1" });
    expect(r.code, r.aus).toBe(2);
    expect(r.aus).toMatch(/schreibender Aufruf/);
  }, 90000);
});
