// ============================================================
//  12.11.2026 · SONDES-GARDE (M3.chef-perf ; feu vert M3 …bets ; règles A …1mqz).
//  LE SEUL lanceur des scripts navigateur de scripts/css-mobil et scripts/maquette.
//
//  Avec SONDE=<script> : joue CE script dans vitest, donc
//   - la garde d'A.chef-lib est en place (setup-banc-ohne-prod.mjs → gardeNavigateur sur playwright :
//     HTTP + WebSocket vers un Supabase réel coupés, afterAll rouge) ;
//   - un serveur vite (vite.config.js → plugin bancOhneProd) sur 127.0.0.1:<port libre> donne la BASIS ;
//   - process.exit(c) est relevé (c ≠ 0 → rouge) ; Chromium COMPLET (executablePath) refusé.
//   Commande (toujours sous le lanceur-piège M2, sinon le script refuse) :
//     SONDE=scripts/css-mobil/bureau-ziel-44.mjs SONDE_ARGS="@BASIS /tmp/x.json" \
//       lanceur-sur.sh node node_modules/vitest/vitest.mjs run src/__tests__/sondes-garde/sonde-lauf.test.js
//     (@BASIS → http://127.0.0.1:<port> ; @PORT → <port> ; sans SONDE_ARGS : « @BASIS »)
//  Sans SONDE (run global) : la SENTINELLE — aucun navigateur, aucun serveur :
//   chaque script navigateur commence par scripts/sondes-garde/nur-vitest.cjs, aucun executablePath,
//   aucun vite enfant hors SONDE_BASIS, la règle refuse chaque condition manquante, et un script lancé par
//   `node` sort en erreur avant tout navigateur.
//  Règle : scripts/sondes-garde/regel.cjs ; porte : scripts/sondes-garde/nur-vitest.cjs.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ORDNER = ["scripts/css-mobil", "scripts/maquette"];
const NAVIGATEUR = /\.launch\(|launchPersistentContext|connectOverCDP/;
const require_ = createRequire(import.meta.url);
const SONDE = process.env.SONDE || "";

function navigateurSkripte() {
  const out = [];
  const lauf = (o) => { for (const e of fs.readdirSync(path.join(WURZEL, o), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = path.join(o, e.name);
    if (e.isDirectory()) { lauf(p); continue; }   // sous-dossiers compris (maquette/captures …)
    if (!/\.(mjs|cjs|js)$/.test(e.name)) continue;
    const t = fs.readFileSync(path.join(WURZEL, p), "utf8");
    if (NAVIGATEUR.test(t)) out.push({ p, t });
  } };
  for (const o of ORDNER) lauf(o);
  return out;
}
/** Première instruction import/require du fichier (hors commentaires). */
function ersteEinbindung(t) {
  for (const z of t.split("\n")) {
    const s = z.trim();
    if (!s || s.startsWith("//") || s.startsWith("*") || s.startsWith("/*") || s.startsWith("#!") || s === '"use strict";') continue;
    if (/^import[\s{*"']/.test(s) || /\brequire\(/.test(s)) return s;
  }
  return "";
}

if (SONDE) {
  describe(`sonde sous garde : ${SONDE}`, () => {
    let server = null, basis = "";
    const offen = new Set(); let gestartet = 0;
    beforeAll(async () => {
      expect(fs.existsSync(path.join(WURZEL, SONDE)), "script introuvable").toBe(true);
      expect(path.relative(WURZEL, path.join(WURZEL, SONDE)).split(path.sep)[0]).toBe("scripts");
      const { createServer } = await import("vite");
      server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
        server: { port: 0, host: "127.0.0.1", hmr: false } });
      await server.listen();
      basis = "http://127.0.0.1:" + server.httpServer.address().port;
    }, 180000);
    afterAll(async () => { for (const b of offen) await b.close().catch(() => {}); if (server) await server.close(); });

    it("tourne sous la garde, sort à 0, ferme ses navigateurs, 0 tentative vers un Supabase réel", async () => {
      const pw = require_("playwright");
      expect(pw.__bancOhneProd, "garde navigateur absente").toBe(true);
      const launch = pw.chromium.launch.bind(pw.chromium);
      pw.chromium.launch = async (o = {}, ...r) => {
        if (o && o.executablePath) throw new Error("[sondes-garde] executablePath interdit (Chromium complet : sorties vers Google)");
        const b = await launch(o, ...r); gestartet++; offen.add(b); b.on("disconnected", () => offen.delete(b)); return b;
      };
      const port = new URL(basis).port;
      const args = (process.env.SONDE_ARGS || "@BASIS").split(/\s+/).filter(Boolean).map((a) => a.replaceAll("@BASIS", basis).replaceAll("@PORT", port));
      const argvVorher = process.argv;
      process.argv = [process.execPath, path.join(WURZEL, SONDE), ...args];
      process.env.SONDE_GARDE_LAUF = "1"; process.env.SONDE_BASIS = basis;
      let code = null, fertig; const ende = new Promise((r) => { fertig = r; });
      const exit = vi.spyOn(process, "exit").mockImplementation((c) => {
        code = c == null ? 0 : Number(c); fertig();
        if (code !== 0) throw new Error(`[sondes-garde] le script a demandé process.exit(${code})`);
        return undefined;
      });
      try {
        if (SONDE.endsWith(".cjs")) require_(path.join(WURZEL, SONDE));
        else await import(/* @vite-ignore */ pathToFileURL(path.join(WURZEL, SONDE)).href);
        // fin : process.exit appelé, ou (au moins un navigateur ouvert puis) plus aucun pendant 2 s
        const ruhe = (async () => { let ruhig = 0; while (ruhig < 4) { await new Promise((r) => setTimeout(r, 500)); ruhig = gestartet && !offen.size ? ruhig + 1 : 0; } })();
        await Promise.race([ende, ruhe]);
      } finally {
        process.argv = argvVorher; exit.mockRestore(); pw.chromium.launch = launch;
        delete process.env.SONDE_GARDE_LAUF;
      }
      expect(code ?? 0, "code de sortie du script").toBe(0);
      expect(gestartet, "le script n'a lancé aucun navigateur").toBeGreaterThan(0);
      expect(offen.size, "navigateur resté ouvert").toBe(0);
      expect(globalThis.__bancOhneProdVersuche || [], "tentatives vers un Supabase réel").toEqual([]);
    }, 30 * 60 * 1000);
  });
} else {
  describe("sentinelle sondes-garde (aucun navigateur, aucun serveur)", () => {
    const liste = navigateurSkripte();

    it("le périmètre est non vide (css-mobil + maquette)", () => { expect(liste.length).toBeGreaterThanOrEqual(95); });

    it("chaque script navigateur commence par scripts/sondes-garde/nur-vitest.cjs", () => {
      const ohne = liste.filter(({ t }) => !/sondes-garde\/nur-vitest\.cjs/.test(ersteEinbindung(t))).map(({ p }) => p);
      expect(ohne).toEqual([]);
    });

    it("chaque script prend playwright par l'enveloppe commune scripts/lib/playwright-garde.mjs (train 34), jamais en direct", () => {
      const direkt = liste.filter(({ t }) => /require\(\s*["'][^"']*playwright["']\s*\)|from\s+["']playwright["']/.test(t) || !/playwright-garde\.mjs/.test(t)).map(({ p }) => p);
      expect(direkt).toEqual([]);
    });

    it("aucun executablePath (jamais le Chromium complet)", () => {
      expect(liste.filter(({ t }) => /executablePath/.test(t)).map(({ p }) => p)).toEqual([]);
    });

    it("aucun vite enfant sauf hors lanceur (SONDE_BASIS)", () => {
      const roh = liste.filter(({ t }) => t.split("\n").some((z) => /spawn(Sync)?\(\s*["']npx["'],\s*\[\s*["']vite/.test(z) && !/SONDE_BASIS/.test(z))).map(({ p }) => p);
      expect(roh).toEqual([]);
    });

    it("la règle refuse chaque condition manquante, et seulement elles", () => {
      const { sondeGardeFehler } = require_("../../../scripts/sondes-garde/regel.cjs");
      const pw = { __bancOhneProd: true }, glob = { __bancOhneProdVersuche: [] };
      const gut = { VITEST: "true", SONDE_GARDE_LAUF: "1", HTTPS_PROXY: "http://127.0.0.1:18999", HTTP_PROXY: "http://127.0.0.1:18999", ALL_PROXY: "http://127.0.0.1:18999", NO_PROXY: "127.0.0.1,localhost,.localhost",
        VITE_SUPABASE_URL_STAGING: "https://bank.supabase.co", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9" };
      expect(sondeGardeFehler(gut, pw, glob)).toEqual([]);
      const ohne = (k) => { const e = { ...gut }; delete e[k]; return e; };
      expect(sondeGardeFehler(ohne("VITEST"), pw, glob).join()).toMatch(/hors vitest/);
      expect(sondeGardeFehler(ohne("SONDE_GARDE_LAUF"), pw, glob).join()).toMatch(/lanceur sondes-garde/);
      expect(sondeGardeFehler(gut, {}, glob).join()).toMatch(/garde navigateur absente/);
      expect(sondeGardeFehler(gut, pw, {}).join()).toMatch(/garde navigateur absente/);
      expect(sondeGardeFehler(ohne("HTTPS_PROXY"), pw, glob).join()).toMatch(/lanceur-piège absent/);
      expect(sondeGardeFehler({ ...gut, HTTP_PROXY: "http://proxy.exemple.invalid:3128" }, pw, glob).join()).toMatch(/lanceur-piège absent/);
      // le proxy du CONTENEUR (127.0.0.1 aussi, HTTPS seul) n'est pas le piège
      expect(sondeGardeFehler({ ...gut, HTTPS_PROXY: "http://127.0.0.1:37557", HTTP_PROXY: "", ALL_PROXY: "" }, pw, glob).join()).toMatch(/lanceur-piège absent/);
      expect(sondeGardeFehler({ ...gut, NO_PROXY: "127.0.0.1,localhost,.supabase.co" }, pw, glob).join()).toMatch(/NO_PROXY/);
      const echt = sondeGardeFehler({ ...gut, VITE_SUPABASE_URL_PRODUKTION: "https://abcdefghijklmnop.supabase.co" }, pw, glob).join();
      expect(echt).toMatch(/VITE_SUPABASE_URL_PRODUKTION/);
      expect(echt).not.toMatch(/abcdefghijklmnop/);   // le NOM de la variable, jamais sa valeur
    });

    it("lancé par node, un script sort en erreur AVANT tout navigateur (mjs et cjs)", () => {
      const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_SUPABASE_|SONDE_|TEST$|NODE_ENV$)/.test(k)));
      // filets en plus : proxy mort, navigateurs introuvables → même sans la règle, rien ne partirait
      Object.assign(env, { HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9", PLAYWRIGHT_BROWSERS_PATH: "/nonexistent-sondes-garde" });
      for (const p of ["scripts/css-mobil/bureau-ziel-44.mjs", "scripts/css-mobil/ma-c2-suche.cjs", "scripts/maquette/team-porte.mjs"]) {
        const r = spawnSync(process.execPath, [p, "http://127.0.0.1:9", "/nonexistent-sondes-garde/x"], { cwd: WURZEL, env, encoding: "utf8", timeout: 60000 });
        expect(r.status, p).not.toBe(0);
        expect(r.stderr, p).toMatch(/\[sondes-garde\] refus, aucun navigateur lancé : lancé hors vitest/);
      }
    }, 120000);
  });
}
