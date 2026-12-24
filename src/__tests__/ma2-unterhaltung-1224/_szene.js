// MA-2 (24.12.2026) · la scène des conversations avec Josan : le VRAI écran (AssistentFrage) dans un vrai Chromium, monde inventé, aucun réseau.
// Seules les lectures du serveur (fragen-quellen, wissen-quellen) sont remplacées par le monde inventé des bancs de fragen/__tests__/welt.js.
import path from "node:path"; import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { einSkript } from "../mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");
const QUELLE = `
import { createRoot } from "react-dom/client"; import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "${WURZEL}/src/styles.js";
import { setDemo } from "${WURZEL}/src/lib/storage.js";
import { schalterLeserSetzen } from "${WURZEL}/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "${WURZEL}/src/data/backendFlag.js";
import AssistentFrage from "${WURZEL}/src/modules/assistent/components/AssistentFrage.jsx";
import AssistentFrageSpaet from "${WURZEL}/src/modules/assistent/components/AssistentFrageSpaet.jsx";
import { startFrageLegen, startFrageNehmen } from "${WURZEL}/src/modules/assistent/startFrage.js";
import { PROD } from "${WURZEL}/src/__tests__/josan-handeln-1223/browser/prod-karte.js";
import { welt } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt.js";
setDemo(true);
const karte = { ...PROD, "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan.handeln": "ein", ...(window.__karte || {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const JETZT = new Date("2026-12-16T10:00:00"), tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const W = welt(), weeks = W.data.weeks;   // vendredi 18.12 : une troisième Baustelle
weeks[1].blocks.push({ titles: tage((d) => (d === 4 ? "Tunnel Probe" : "")), days: tage((d) => (d === 4 ? { uhrzeit: "08:00-16:00", anr: "A-9002", kunde: "Muster AG" } : {})), pers: [{ perDay: tage((d) => (d === 4 ? { gemeldet: "Anna Musterfrau", maId: "m3", funktion: "SIPO" } : {})) }] });
window.__gesendet = []; window.__geoeffnet = [];
const tueren = { sende: async (n) => { window.__gesendet.push(n); return { id: "n1" }; }, logEreignis: async () => {}, gehZu: (z) => { window.__geoeffnet.push(z); return true; }, empfaengerFuer: async () => "ma:m1" };
let wurzel = null; const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
/** ort : "assistent" (l'écran), "plan" (le champ du Wochenplan), "zwilling" (la question venue de la ville, comme anschluss.js la dépose). */
window.__zeigen = ({ ort = "assistent", drole = "chefin", konto = "k-muster", person = { name: "Muster Büro", maId: "" }, frage = "" } = {}) => {
  if (wurzel) wurzel.unmount(); wurzel = createRoot(document.getElementById("wurzel"));
  if (frage) startFrageLegen(frage);
  const C = ort === "plan" ? AssistentFrageSpaet : AssistentFrage, kontext = { drole, schreibRechte: {}, person, kontoId: konto };
  wurzel.render(h(QueryClientProvider, { client: qc }, h("main", { className: drole ? "main" : "maapp" }, h("div", { className: "content" }, h(C, { welt: () => ({ data: W.data, ctxFuer: () => ({}), antraege: W.antraege, file: W.file, abweichungen: W.abweichungen }), kontext, sprache: "de", gross: ort !== "plan" && !!drole, tueren, jetzt: JETZT, speicher: null, ...(drole ? {} : { maWochen: weeks }), startText: frage ? startFrageNehmen() : "" })))));
};
window.__zeigen(); window.__bereit = true;
`;
const ERSATZ = [
  [/assistent\/wissen\/fragen-quellen\/index\.js$/, `import { welt } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt.js"; const F = welt().fragen; const lesen = (n) => async () => { const e = F[n]; return e && e.wert !== undefined ? JSON.parse(JSON.stringify(e.wert)) : null; };
    export const GRUPPEN = {}; export const FRAGEN_QUELLEN = new Proxy({}, { get: (_, n) => lesen(String(n)) });`],
  [/assistent\/wissen\/quellen-\w+\.js$/, "export const QUELLEN = {};"],
  [/planspielFassung\/josan\/lesung\.js$/, "export const lesungNeu = () => ({ holen: async () => { throw new Error('kein Netz im Versuch') } });"],
];
/** Avec `ressourcen` : les listes de véhicules, de carburant, de matériel et de logements du même monde inventé, pour les ordres qui les lisent. */
const RESSOURCEN = [/assistent\/wissen\/quellen-ressourcen\.js$/, `import { welt } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt.js"; import { mitMaterial } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt-material.js"; const F = mitMaterial(welt()).fragen, q = (n, f = (x) => x) => async () => JSON.parse(JSON.stringify(f(F[n].wert)));
    export const QUELLEN = { r_fuhrpark: q("fuhrpark"), r_kraftstoff: q("kraftstoff"), r_material: q("material"), r_unterkuenfte: q("unterkunft", (x) => x.liste) };`];
export async function szeneBauen({ ressourcen = false } = {}) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".ma2-unterhaltung-")), eingang = path.join(dir, "eingang.jsx"); writeFileSync(eingang, QUELLE);
  try {
    return await einSkript((zusatz) => rolldown({ input: eingang, logLevel: "silent",
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env.BASE_URL": '"/"', "import.meta.env": "({})" } },
      plugins: [{ name: "welt-statt-server", load(id) { const p = id.split("\\\\").join("/"), t = (ressourcen ? [RESSOURCEN, ...ERSATZ] : ERSATZ).find(([re]) => re.test(p)); return t ? { code: t[1], moduleType: "js" } : /\.(?:css|webp|png|jpe?g|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz] }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const FELD = '[data-anker="assistent.eingabe"]', KNOPF = '[data-anker="assistent.fragen"]';
export const letzte = (page) => page.evaluate(() => { const l = document.querySelectorAll(".ja-wechsel"), e = l[l.length - 1]; if (!e) return null; const f = e.querySelector('[data-anker="assistent.frage"] .ja-frage-t'); return { n: l.length, frage: f ? f.textContent : "", text: e.innerText.replace(/\s+/g, " ") }; });
/** Comme une personne : écrire, toucher « Fragen », attendre la réponse entière. */
export async function sagen(page, satz) {
  if (satz) await page.fill(FELD, satz); await page.click(KNOPF);
  return ruhig(page);
}
export async function ruhig(page) {
  let alt = null; for (let i = 0; i < 80; i++) { await page.waitForTimeout(60); const x = await letzte(page), t = JSON.stringify(x); if (x && t === alt && !/wird gelesen|Ich schaue in den Zwilling|denkt nach/.test(x.text)) return x; alt = t; }
  return letzte(page);
}
