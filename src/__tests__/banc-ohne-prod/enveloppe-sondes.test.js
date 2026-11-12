// ============================================================
//  12.11.2026 · TRAIN 34 — L'ENVELOPPE COMMUNE DES SONDES (A.chef-lib, décision A 06:55Z ①).
//  Les 95 scripts de docs/AUDIT-sondes-sans-garde-1111.md (liste figée :
//  sondes-enveloppees.txt) lançaient Chromium hors de vitest, SANS garde. Ce banc prouve :
//   ① chacun prend playwright par scripts/lib/playwright-garde.mjs, plus jamais en direct ;
//   ② l'enveloppe, jouée dans un VRAI processus node avec un VRAI Chromium : une page
//      qui tente un fetch et un WebSocket vers un *.supabase.co réel est COUPÉE, le script
//      sort en code 1 et nomme la tentative ; l'environnement du processus n'a plus
//      d'adresse réelle ;
//   ③ sans tentative, le script sort en 0 (l'enveloppe ne casse pas une sonde propre).
//  L'hôte « réel » est INVENTÉ (zzzz…supabase.co) : jamais l'adresse de prod.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const LISTE = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "sondes-enveloppees.txt"), "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
const ECHT = "https://zzzzsondebancinvente.supabase.co";

describe("① les 95 sondes passent par l'enveloppe", () => {
  it("la liste est complète (95) et chaque fichier existe", () => {
    expect(LISTE.length).toBe(95);
    expect(LISTE.filter((f) => !fs.existsSync(path.join(WURZEL, f)))).toEqual([]);
  });
  it("aucune ne prend playwright en direct ; chacune importe scripts/lib/playwright-garde.mjs", () => {
    const direkt = [], ohne = [];
    for (const f of LISTE) {
      const t = fs.readFileSync(path.join(WURZEL, f), "utf8");
      if (/["']playwright["']/.test(t)) direkt.push(f);
      const rel = path.relative(path.dirname(path.join(WURZEL, f)), path.join(WURZEL, "scripts/lib/playwright-garde.mjs"));
      if (!t.includes(`"${rel.startsWith(".") ? rel : "./" + rel}"`)) ohne.push(f);
    }
    expect(direkt).toEqual([]);
    expect(ohne).toEqual([]);
  });
});

function sonde(koerper) {
  const dir = path.join(WURZEL, "scripts/lib");
  const datei = path.join(dir, `.enveloppe-banc-${process.pid}-${Math.random().toString(36).slice(2)}.mjs`);
  fs.writeFileSync(datei, `import { chromium } from "./playwright-garde.mjs";\n${koerper}\n`);
  try {
    const env = { ...process.env, VITE_SUPABASE_URL_PRODUKTION: ECHT, VITE_SUPABASE_KEY_PRODUKTION: "sb_publishable_invente" };
    return spawnSync(process.execPath, [datei], { cwd: WURZEL, env, encoding: "utf8", timeout: 90_000 });
  } finally { fs.rmSync(datei, { force: true }); }
}

describe("② ③ l'enveloppe dans un vrai processus node", () => {
  it("② fetch + WebSocket vers un Supabase réel : coupés, sortie 1, tentative nommée ; l'env du processus est désarmé", () => {
    const r = sonde(`
      console.log("ENV=" + process.env.VITE_SUPABASE_URL_PRODUKTION);
      const b = await chromium.launch({ args: ["--no-sandbox"] });
      const p = await b.newPage();
      await p.setContent("<p>banc</p>");
      const res = await p.evaluate(async (u) => {
        const f = await fetch(u + "/rest/v1/x").then(() => "durch", () => "coupe");
        const w = await new Promise((ok) => { try { const s = new WebSocket(u.replace("https", "wss") + "/realtime/v1/websocket"); s.onopen = () => ok("offen"); s.onerror = () => ok("coupe"); s.onclose = () => ok("coupe"); } catch { ok("coupe"); } });
        return f + "/" + w;
      }, "${ECHT}");
      console.log("RES=" + res);
      await b.close();`);
    expect(r.stdout).toContain("ENV=http://127.0.0.1:9");
    expect(r.stdout).toContain("RES=coupe/coupe");
    expect(r.status, r.stdout + r.stderr).toBe(1);
    expect(r.stderr).toContain("[banc-ohne-prod]");
    expect(r.stderr).toContain("zzzzsondebancinvente.supabase.co");
  }, 100_000);
  it("③ sans tentative : sortie 0, rien de dit", () => {
    const r = sonde(`
      const b = await chromium.launch({ args: ["--no-sandbox"] });
      const p = await b.newPage();
      await p.setContent("<p>banc propre</p>");
      console.log("TXT=" + await p.textContent("p"));
      await b.close();`);
    expect(r.stdout).toContain("TXT=banc propre");
    expect(r.status, r.stdout + r.stderr).toBe(0);
    expect(r.stderr).not.toContain("[banc-ohne-prod]");
  }, 100_000);
});
