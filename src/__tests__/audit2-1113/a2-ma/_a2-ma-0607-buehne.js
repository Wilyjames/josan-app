// AUDIT2-1113 · A2-ma-06/07 — la scène du banc navigateur (assemblage rolldown, deux sources de données remplacées).
// Module d'aide, pas un banc : importé par a2-ma-06-07-material-browser.test.js.
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { FAUX_URL, FAUX_KEY } from "../../../../scripts/lib/banc-ohne-prod.mjs";
import { einSkript } from "../../mod-gemeinsam-1111/_chromium.js";   // LOT 3c : un seul morceau

const WURZEL = process.cwd().split("\\").join("/");
export const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mP8z8DwnwEJMDKgAQBxNgL+m0x7GQAAAABJRU5ErkJggg==";

const STUB_HOOKS = `
const BASIS = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], miete: [], abgleich: [], js: {} };
const still = async () => ({ ok: true });
let MAT = null;
export function useMaterial() {
  if (!MAT) MAT = new Proxy({ ...BASIS, ...(window.__MAT || {}) }, { get: (t, k) => (k in t ? t[k] : typeof k === "string" ? still : undefined) });
  return MAT;
}
`;

export const BUEHNE = `
import { createRoot } from "react-dom/client";
import { useState, useCallback } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MaterialMaEinstieg from "src/modules/maB3/MaterialMaEinstieg.jsx";
import MaterialMaBereich from "src/modules/material/components/MaterialMaBereich.jsx";
import { matQrKennung } from "src/modules/material/logic.js";
const qc = new QueryClient();   // lien comme matDeepLink : « id~kennung », ou l'id seul quand l'article n'a pas de kennung (matDeepZiel)
window.__toasts = [];
function Szene() {
  const a = (window.__MAT.inventar || [])[0];
  const [openId, setOpenId] = useState(window.__SZENE === "06" && a ? (matQrKennung(a) ? a.id + "~" + matQrKennung(a) : a.id) : null);
  const toast = useCallback((t) => { window.__toasts.push(String(t)); }, []);
  const zu = useCallback(() => setOpenId(null), []);
  return <MaterialMaEinstieg Alt={MaterialMaBereich} onTeam={() => {}} maName="MA Banc" maId="ma-banc" weeks={[]} toast={toast}
    openId={openId || undefined} openEinheit={null} onOpenConsumed={zu} updateWeek={() => {}} nurLesen={false} />;
}
createRoot(document.getElementById("wurzel")).render(<QueryClientProvider client={qc}><Szene /></QueryClientProvider>);
`;

/** Comme buendeln (_chromium.js), avec deux sources de données remplacées. */
export async function buendelnMitStubs(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".a2-ma-0607-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${WURZEL}/src/`));
  const hooks = path.join(WURZEL, "src/modules/material/hooks.js").split("\\").join("/");
  const files = path.join(WURZEL, "src/lib/files.js").split("\\").join("/");
  try {
    return await einSkript((zusatz) => rolldown({   // LOT 3c : un seul morceau (mod-gemeinsam-1111/_chromium.js einSkript)
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"',
        ...Object.fromEntries(["URL", "URL_PRODUKTION", "URL_STAGING"].map((k) => ["import.meta.env.VITE_SUPABASE_" + k, JSON.stringify(FAUX_URL)])),   // adresse morte du garde banc-ohne-prod
        ...Object.fromEntries(["KEY", "ANON_KEY", "KEY_PRODUKTION", "KEY_STAGING"].map((k) => ["import.meta.env.VITE_SUPABASE_" + k, JSON.stringify(FAUX_KEY)])) } },
      plugins: [...zusatz, { name: "a2-ma-stubs", resolveId(src) { return /\?(url|raw|worker)(&|$)/.test(src) ? "\0leer:" + src : null; }, load(id) {
        if (id.startsWith("\0leer:")) return { code: "export default ''", moduleType: "js" };
        const n = id.split("\\").join("/").split("?")[0];
        if (/\.css$/.test(n)) return { code: "export default ''", moduleType: "js" };
        if (n === hooks) return { code: readFileSync(hooks, "utf8").replace("export function useMaterial() {", "function useMaterialEcht() {") + STUB_HOOKS, moduleType: "js" };
        if (n === files) {
          const echt = readFileSync(files, "utf8").replace("export async function getFile(", "async function getFileEcht(");
          return { code: echt + "\nexport async function getFile(id){ return window.__getFile ? window.__getFile(id) : null; }\n", moduleType: "js" };
        }
        return null;
      } }],
      logLevel: "silent",
    }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

