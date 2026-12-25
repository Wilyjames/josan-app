// ============================================================
//  G6 n-1 (train 42) — REPLI DANS `activate` SI AUCUN GET DE MÊME ORIGINE.
//  Lit le VRAI public/sw.js (même méthode que faul-hors-ligne/sw-ma-vorrat).
//  Ce qui est tenu ici : le vorrat part quand même quand la page ne demande
//  plus rien à ce worker ; il ne part PAS deux fois quand elle demande ;
//  le repli n'est jamais attendu dans le waitUntil d'`activate` (sinon les
//  fetch de la page attendent) ; un repli qui lève ne fait pas tomber le worker.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SW = fs.readFileSync(path.resolve(process.cwd(), "public/sw.js"), "utf8");
const stueck = (re, was) => { const m = SW.match(re); if (!m) throw new Error(was + " introuvable dans public/sw.js"); return m[0]; };

function ladeRepli({ vorrat = ["/assets/A.js"] } = {}) {
  const code = [
    stueck(/async function sauber\([\s\S]*?\n\}/, "sauber"),
    stueck(/function vorratErlaubt\([\s\S]*?\n\}/, "vorratErlaubt"),
    stueck(/async function maVorratLaden\([\s\S]*?\n\}/, "maVorratLaden"),
    stueck(/let vorratLauf = [^\n]*\n/, "vorratLauf"),
    stueck(/let sahGleicheHerkunft = [^\n]*\n/, "sahGleicheHerkunft"),
    stueck(/async function vorratListe\([^\n]*/, "vorratListe"),   // 25.12.2026 : quelle liste, selon l'appareil
    stueck(/function vorratAnstossen\([\s\S]*?\n\}/, "vorratAnstossen"),
    stueck(/function vorratRepliPlanen\([\s\S]*?\n\}/, "vorratRepliPlanen"),
  ].join("\n");
  const inhalt = new Map();
  const cache = {
    match: async (u) => (inhalt.has(u) ? { ok: true } : undefined),
    put: async (u) => { inhalt.set(u, "neu"); },
    delete: async (u) => { inhalt.delete(u); return true; },
  };
  const caches = { open: async () => cache, delete: async () => true, keys: async () => [] };
  const fetch = vi.fn(async () => ({ ok: true, status: 200, redirected: false }));
  const konst = ["VORRAT_FRIST_MS", "VORRAT_BUDGET_MS", "VORRAT_VERZUG_MS", "VORRAT_PAUSE_MS", "VORRAT_REPLI_MS"]
    .map((n) => stueck(new RegExp("const " + n + " = \\d+;"), n)).join("\n");
  const f = new Function("caches", "fetch", "console", "self",
    `const CACHE = "josan-cockpit-v2"; const MA_VORRAT = ${JSON.stringify(vorrat)}, BUERO_VORRAT = []; const assetHolen = (...a) => fetch(...a);   /* START-DIFFERENZ 24.12.2026 : hier zählt nur, was geholt wird */ ${konst} ${code};`
    + `return { vorratAnstossen, vorratRepliPlanen, VORRAT_REPLI_MS, sahSetzen: (v) => { sahGleicheHerkunft = v; } };`);
  return { ...f(caches, fetch, { warn: vi.fn() }, { navigator: { onLine: true } }), fetch, inhalt };
}

describe("G6 n-1 — repli du vorrat dans `activate` (public/sw.js)", () => {
  it("aucun GET de même origine : le repli pousse le vorrat à l'échéance", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeRepli();
      const anstossen = vi.fn(() => Promise.resolve(null));
      const p = w.vorratRepliPlanen({ anstossen, sah: () => false });
      await vi.advanceTimersByTimeAsync(w.VORRAT_REPLI_MS - 100);
      expect(anstossen).not.toHaveBeenCalled();   // le démarrage de la page passe d'abord
      await vi.advanceTimersByTimeAsync(100);
      expect(anstossen).toHaveBeenCalledTimes(1);
      await p;
    } finally { vi.useRealTimers(); }
  });

  it("un GET de même origine est arrivé : le repli ne pousse RIEN", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeRepli();
      const anstossen = vi.fn(() => Promise.resolve(null));
      w.sahSetzen(true);   // `fetch` a levé le drapeau
      const p = w.vorratRepliPlanen({ anstossen });
      await vi.advanceTimersByTimeAsync(w.VORRAT_REPLI_MS + 1000);
      expect(anstossen).not.toHaveBeenCalled();
      expect(await p).toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it("le drapeau décide : remis à faux, le repli repousse", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeRepli();
      const anstossen = vi.fn(() => Promise.resolve(null));
      w.sahSetzen(false);   // ce que fait `activate`
      const p = w.vorratRepliPlanen({ anstossen });
      await vi.advanceTimersByTimeAsync(w.VORRAT_REPLI_MS + 1);
      expect(anstossen).toHaveBeenCalledTimes(1);
      await p;
    } finally { vi.useRealTimers(); }
  });

  it("un repli qui lève ne fait pas tomber le worker", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeRepli();
      const p = w.vorratRepliPlanen({ repliMs: 0, anstossen: () => { throw new Error("boum"); }, sah: () => false });
      await vi.advanceTimersByTimeAsync(1);
      await expect(p).resolves.toBeNull();
    } finally { vi.useRealTimers(); }
  });

  it("le repli pose vraiment les fichiers au cache (vrai vorratAnstossen)", async () => {
    vi.useFakeTimers();
    try {
      const w = ladeRepli({ vorrat: ["/assets/A.js", "/assets/B.css"] });
      const p = w.vorratRepliPlanen({ sah: () => false });
      await vi.advanceTimersByTimeAsync(w.VORRAT_REPLI_MS + 9000);   // repli, puis le délai des 8 s du vorrat
      await p;
      expect([...w.inhalt.keys()].sort()).toEqual(["/assets/A.js", "/assets/B.css"]);
    } finally { vi.useRealTimers(); }
  });

  it("`activate` arme le repli SANS l'attendre, et remet le drapeau à faux", () => {
    const act = stueck(/addEventListener\("activate"[\s\S]*?\n\}\)\(\)\)\);/, "activate");
    expect(act).toMatch(/sahGleicheHerkunft = false;/);
    expect(act).toMatch(/vorratRepliPlanen\(\)/);
    expect(act).not.toMatch(/await\s+vorratRepliPlanen/);   // un waitUntil non résolu ferait attendre les fetch
    expect(act).not.toMatch(/await\s+maVorratLaden/);
  });

  it("`fetch` lève le drapeau après le garde d'origine, et m-3 tient toujours", () => {
    const fe = stueck(/addEventListener\("fetch"[\s\S]*?\n\}\);/, "fetch");
    const iOrigine = fe.indexOf("url.origin !== self.location.origin");
    const iDrapeau = fe.indexOf("sahGleicheHerkunft = true;");
    expect(iOrigine).toBeGreaterThan(-1);
    expect(iDrapeau).toBeGreaterThan(iOrigine);   // jamais pour une requête d'une autre origine
    expect(fe).toMatch(/try \{ vorratAnstossen\(e\); \} catch/);   // m-3 : le fetch reste le chemin normal
    const inst = stueck(/addEventListener\("install"[\s\S]*?\n\}\);/, "install");
    expect(inst).not.toMatch(/vorratRepliPlanen\(|maVorratLaden\(/);   // install ne porte toujours rien
  });
});
