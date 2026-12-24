// ============================================================
//  07.12.2026 · POSE-1207 — « TEAM & ROLLEN » BLEIBT AUF « Lädt … ».
//
//  Defekt. KontoView (App.jsx) liest die Zugangsliste, wenn der SichtAnker
//  von TEAM & ROLLEN ins Bild kommt (AUD-D01-G1-012) — über
//  `kontenAnfordern`, ein useCallback mit `[]`. Darin waren `isAdmin`,
//  `kontenLesen`, `kontenSchl` und `loadKonten` auf den ERSTEN Render
//  eingefroren, und `kontenAngefragt` wurde nie zurückgesetzt. Nach einem
//  Profilwechsel OHNE Neumontage (Auswahl im Profil-Menü) blieb `konten`
//  null : ein Nicht-Admin, der Admin wird, sah ewig « Lädt … ».
//
//  Dieser Bank : die ECHTE KontoView, in einem echten Chromium (die Datei
//  App.jsx wird mit einem Zusatz-Export gebündelt, die Quelle bleibt
//  unberührt), mit abgeschnittenem Netz — `supabase.functions.invoke` ist
//  ein Bouchon, der die Aufrufe zählt. Erfundene Daten (…@muster.test),
//  FACTICE Supabase-Adresse. Kein Zugriff auf Prod / Staging.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { chromiumOeffnen, einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");

const EINGANG = `
import { createElement as h, useState } from "react";
import { createRoot } from "react-dom/client";
import { KontoView } from "src/legacy/App.jsx";
import { supabase } from "src/supabase.js";
window.__aufrufe = [];
window.__drole = "einsatzleiter";
// supabase-js : functions ist ein Getter, der bei jedem Zugriff einen NEUEN
// FunctionsClient baut — eine Zuweisung an .invoke ginge verloren. Darum
// wird die Eigenschaft auf dem Client selbst ersetzt.
Object.defineProperty(supabase, "functions", { configurable: true, value: { invoke: async (name, opts) => {
  const wer = window.__drole;
  window.__aufrufe.push(name + ":" + ((opts && opts.body && opts.body.action) || "") + ":" + wer);
  await new Promise((r) => setTimeout(r, 20));
  return { data: { profiles: [{ id: "p-" + wer, email: "zugang-" + wer + "@muster.test", role: "disposition", drole: "einsatzleiter", droles: ["einsatzleiter"], aktiv: true, confirmed: true, created_at: "" }] }, error: null };
} } });
const account = { email: "konto@muster.test" };
const data = { stammdaten: { mitarbeiter: [] } };
const nix = () => {};
function Buehne() {
  const [drole, setDrole] = useState(window.__drole);
  window.__wechsel = (d) => { window.__drole = d; setDrole(d); };
  return h(KontoView, { account, drole, data, toast: nix, demoOn: false, dispoProfiles: {}, setDispoProfiles: nix, droleList: [], onProfilwahl: null, ui: {}, setUiStandard: nix });
}
createRoot(document.getElementById("wurzel")).render(h(Buehne));
`;

async function buendeln() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".kontoview-1207-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, EINGANG.replace(/from "src\//g, `from "${WURZEL}/src/`));
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3d : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: {
        "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"',
        "import.meta.env.VITE_UMGEBUNG": "undefined", "import.meta.env.VITE_SUPABASE_URL": '""', "import.meta.env.VITE_SUPABASE_KEY": '""',
        "import.meta.env.VITE_SUPABASE_URL_PRODUKTION": '"https://fiktiv.invalid"', "import.meta.env.VITE_SUPABASE_KEY_PRODUKTION": '"fiktiver-schluessel"',
        "import.meta.env.VITE_SUPABASE_URL_STAGING": '"https://fiktiv-staging.invalid"', "import.meta.env.VITE_SUPABASE_KEY_STAGING": '"fiktiver-schluessel"',
      } },
      plugins: [...zusatz, 
        { name: "css-leer", load(id) { return /\.(?:css|webp|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
          resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) },
        // Nur der Bank sieht KontoView : ein Export mehr, hinten angehängt (die Quelle bleibt wie sie ist).
        { name: "kontoview-export", transform(code, id) { return id.split("\\").join("/").endsWith("/src/legacy/App.jsx") ? { code: code + "\nexport { KontoView };\n", map: null } : null; } },
      ],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

let C, skript;
beforeAll(async () => { C = await chromiumOeffnen(); if (!C.grund) skript = await buendeln(); }, 180000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

const text = (p) => p.evaluate(() => document.body.innerText);
const warteAuf = (p, s) => expect.poll(() => text(p), { timeout: 6000, message: "„" + s + "“ erscheint" }).toContain(s);
const aufrufe = (p) => p.evaluate(() => window.__aufrufe.slice());

describe("POSE-1207 · KontoView : die Zugangsliste folgt dem Profilwechsel (ohne Neumontage)", () => {
  it("Zeuge: als Administrator (frisch montiert) lädt die Liste", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript.replace('window.__drole = "einsatzleiter"', 'window.__drole = "master"'));
    await warteAuf(p, "zugang-master@muster.test");
    expect(await text(p)).not.toContain("Lädt …");
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master"]);
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("Nicht-Admin → Administrator : TEAM & ROLLEN lädt, bleibt nicht auf « Lädt … »", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript);
    expect(await text(p)).not.toContain("TEAM & ROLLEN");   // Zeuge: das Profil sieht den Block nicht
    expect(await aufrufe(p)).toEqual([]);
    await p.evaluate(() => window.__wechsel("master"));
    await warteAuf(p, "TEAM & ROLLEN");
    await warteAuf(p, "zugang-master@muster.test");
    expect(await text(p)).not.toContain("Lädt …");
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master"]);
    expect(p.fehler).toEqual([]);
  }, 60000);

  it("Administrator → Administrator (anderes Profil) : die Liste wird für das neue Profil gelesen", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript.replace('window.__drole = "einsatzleiter"', 'window.__drole = "master"'));
    await warteAuf(p, "zugang-master@muster.test");
    await p.evaluate(() => window.__wechsel("chefin"));
    await warteAuf(p, "zugang-chefin@muster.test");
    expect(await text(p)).not.toContain("zugang-master@muster.test");
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master", "admin-accounts:list:chefin"]);
  }, 60000);

  it("Administrator → Lesender (QM) : die Liste wird für das lesende Profil gelesen", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript.replace('window.__drole = "einsatzleiter"', 'window.__drole = "master"'));
    await warteAuf(p, "zugang-master@muster.test");
    await p.evaluate(() => window.__wechsel("qm"));
    await warteAuf(p, "zugang-qm@muster.test");
    expect(await text(p)).not.toContain("Lädt …");
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master", "admin-accounts:list:qm"]);
  }, 60000);

  it("Administrator → Profil ohne Leserecht : keine weitere Lesung, kein Block", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript.replace('window.__drole = "einsatzleiter"', 'window.__drole = "master"'));
    await warteAuf(p, "zugang-master@muster.test");
    await p.evaluate(() => window.__wechsel("einsatzleiter"));
    await p.waitForTimeout(400);
    expect(await text(p)).not.toContain("TEAM & ROLLEN");
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master"]);
  }, 60000);

  it("derselbe Schlüssel, neuer Render : keine zweite Lesung (Cache 60 s unberührt)", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await C.seite(skript.replace('window.__drole = "einsatzleiter"', 'window.__drole = "master"'));
    await warteAuf(p, "zugang-master@muster.test");
    await p.evaluate(() => window.__wechsel("master"));
    await p.waitForTimeout(400);
    expect(await aufrufe(p)).toEqual(["admin-accounts:list:master"]);
  }, 60000);

  it("Quelle: der Rückruf liest Recht, Schlüssel und Leser aus dem aktuellen Render, nicht aus dem ersten", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const i = APP.indexOf("const kontenAnfordern=useCallback(");
    expect(i).toBeGreaterThan(0);
    const koerper = APP.slice(i, APP.indexOf("},[", i));
    // Kein Render-Wert direkt im (stabilen) Rückruf : alles über kontenJetzt.current.
    for (const name of ["isAdmin", "kontenLesen", "kontenSchl", "loadKonten"]) expect(koerper, name).not.toMatch(new RegExp("\\b" + name + "\\b"));
    expect(koerper).toContain("const j=kontenJetzt.current;");
    // kontenJetzt wird bei JEDEM Render gesetzt (nicht in einem Effekt, nicht einmalig).
    expect(APP).toContain("kontenJetzt.current={darf:isAdmin||kontenLesen,schl:kontenSchl,laden:loadKonten};const kontenAnfordern=");
    // « schon angefragt » gilt je Schlüssel, nicht für immer.
    expect(koerper).toContain("kontenAngefragt.current===j.schl");
    expect(APP).not.toContain("kontenAngefragt.current=true");
  });
});
