// ============================================================
//  K4 · Cockpit-Test Kapitel 25 — Offline-Nutzung und technische Grundlage.
//  Teil 1 : DIE TECHNISCHE BASIS und DIE ZUSATZBAUSTEINE (K25.1–K25.7,
//  K25.17–K25.19). Quelle : docs/COCKPIT-TEST/beschreibung.txt (Zweig
//  docs/cockpit-test), Zeilen 1191–1225. Basis Prod ad11ace5f.
//  Diese Bank liest nur Dateien des Quellstands ; sie startet nichts.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";

const W = (p) => new URL("../../../" + p, import.meta.url);
const lies = (p) => readFileSync(W(p), "utf8");
const da = (p) => existsSync(W(p));
const PKG = JSON.parse(lies("package.json"));
const dep = (n) => (PKG.dependencies && PKG.dependencies[n]) || (PKG.devDependencies && PKG.devDependencies[n]) || null;

describe("K25 · Die technische Basis", () => {
  it("K25.1 React und Vite für die Oberfläche", () => {
    expect(dep("react")).toBeTruthy();
    expect(dep("react-dom")).toBeTruthy();
    expect(dep("vite")).toBeTruthy();
    expect(dep("@vitejs/plugin-react")).toBeTruthy();
    expect(PKG.scripts.build).toMatch(/^vite build/);
    expect(lies("src/main.jsx")).toMatch(/createRoot\(/);
  });

  it("K25.2 Supabase übernimmt zentrale Backend-Funktionen", () => {
    expect(dep("@supabase/supabase-js")).toBeTruthy();
    expect(lies("src/supabase.js")).toMatch(/createClient/);
    expect(da("supabase/migrations")).toBe(true);
  });

  it("K25.3 Cloudflare ist als Auslieferungsumgebung konfiguriert (statische Assets aus dist)", () => {
    const w = lies("wrangler.jsonc");
    expect(w).toMatch(/"assets"\s*:\s*\{/);
    expect(w).toMatch(/"directory"\s*:\s*"\.\/dist"/);
    expect(da("wrangler.staging.jsonc")).toBe(true);
    expect(da("public/_headers")).toBe(true);
  });

  it("K25.4 Web-App-Manifest für die installierbare Anwendung", () => {
    expect(lies("index.html")).toMatch(/<link rel="manifest" href="\/manifest\.webmanifest">/);
    const m = JSON.parse(lies("public/manifest.webmanifest"));
    expect(m.display).toBe("standalone");
    expect(m.start_url).toBe("/");
    const groessen = m.icons.map((i) => i.sizes);
    expect(groessen).toContain("192x192");
    expect(groessen).toContain("512x512");
    for (const i of m.icons) expect(da("public" + i.src), i.src).toBe(true);
  });

  it("K25.5 Service Worker: registriert (nur im Build), mit Fetch-Handler und Offline-Schale", () => {
    const main = lies("src/main.jsx");
    expect(main).toMatch(/import\.meta\.env\.PROD && "serviceWorker" in navigator/);
    expect(main).toMatch(/navigator\.serviceWorker\.register\("\/sw\.js"\)/);
    const sw = lies("public/sw.js");
    expect(sw).toMatch(/self\.addEventListener\("fetch"/);
    expect(sw).toMatch(/self\.addEventListener\("install"/);
    // die Schale : Startseite, Manifest und Icons liegen im Cache
    expect(sw).toMatch(/const KERN = \["\/", "\/index\.html", "\/manifest\.webmanifest"/);
    expect(PKG.scripts.build).toMatch(/sw-version\.mjs/);
  });

  it("K25.6 Integrationsbausteine für iOS (Capacitor)", () => {
    const c = JSON.parse(lies("capacitor.config.json"));
    expect(c.webDir).toBe("dist");
    expect(c.ios).toBeTruthy();
    expect(dep("@capacitor/ios")).toBeTruthy();
    expect(dep("@capacitor/core")).toBeTruthy();
    // FRAGE F25-1 : mehr als Konfiguration und Pakete liegt nicht vor —
    // kein natives ios/-Projekt im Quellstand, kein Aufruf von @capacitor im Code.
    expect(da("ios")).toBe(false);
  });

  it("K25.7 Windows-Starter liegt im Projekt", () => {
    for (const f of ["desktop/windows/JosanCockpit.cs", "desktop/windows/app.manifest", "desktop/windows/bauen.ps1"])
      expect(da(f), f).toBe(true);
  });
});

describe("K25 · Zusatzbausteine mit eigener Konfiguration", () => {
  it("K25.17 SharePoint/Microsoft Graph: optional, nur mit Konfiguration und Anmeldung, nur lesend (Excel)", () => {
    const sp = lies("src/sharepoint.js");
    expect(sp).toMatch(/export const sharepointConfigured = \(\) => !!\(CLIENT_ID && TENANT_ID\)/);
    expect(sp).toMatch(/SharePoint noch nicht konfiguriert/);
    expect(sp).toMatch(/const SCOPES = \["Files\.Read\.All", "Sites\.Read\.All"\]/);
    expect(sp).not.toMatch(/ReadWrite/);
    expect(sp).toMatch(/loginPopup/);
    // erst auf Abruf geladen, nicht Teil des Starts
    expect(lies("src/legacy/App.jsx")).toMatch(/await import\("\.\.\/sharepoint\.js"\)/);
  });

  it("K25.18 OCR im Browser über eigene Worker-Ressourcen (kein fremdes CDN)", () => {
    const ocr = lies("src/modules/kraftstoff/ocr.js");
    expect(ocr).toMatch(/workerPath: "\/ocr\/worker\.min\.js"/);
    expect(ocr).toMatch(/corePath: "\/ocr\/"/);
    expect(ocr).toMatch(/langPath: "\/ocr"/);
    expect(dep("tesseract.js")).toBeTruthy();
    expect(PKG.scripts.build).toMatch(/ocr-assets\.mjs/);
    expect(lies("scripts/ocr-assets.mjs")).toMatch(/tesseract\.js", "dist", "worker\.min\.js"/);
    expect(da("deu.traineddata")).toBe(true);
  });

  it("K25.19 OCR, Graph und Browser-Spracherkennung sind getrennte Bausteine, nicht die zentrale Datenhaltung", () => {
    const stimme = lies("src/modules/assistent/stimme.js");
    expect(stimme).toMatch(/SpeechRecognition \|\| w\.webkitSpeechRecognition/);
    for (const f of ["src/modules/kraftstoff/ocr.js", "src/sharepoint.js", "src/modules/assistent/stimme.js"]) {
      const s = lies(f);
      expect(s, f + " schreibt nicht in den zentralen Speicher").not.toMatch(/\bsSet\(|from\s+"[./]*supabase\.js"/);
    }
  });
});
