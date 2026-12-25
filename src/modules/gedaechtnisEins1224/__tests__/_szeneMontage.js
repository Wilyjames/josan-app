// ZWILLING-SMART-4 · 24.12 — la scène du montage de « Das habe ich gelernt » : les VRAIS écrans (AssistentFrage, LageNeu) dans un vrai Chromium,
// monde inventé, aucun réseau. Sur le modèle de src/__tests__/ma2-unterhaltung-1224/_szene.js (MA-2) ; en plus : le lecteur unique rend une mémoire inventée.
import path from "node:path"; import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { einSkript } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const WURZEL = process.cwd().split("\\").join("/");
const QUELLE = `
import { createRoot } from "react-dom/client"; import { createElement as h } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "${WURZEL}/src/styles.js";
import { setDemo } from "${WURZEL}/src/lib/storage.js";
import { schalterLeserSetzen } from "${WURZEL}/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "${WURZEL}/src/data/backendFlag.js";
import AssistentFrage from "${WURZEL}/src/modules/assistent/components/AssistentFrage.jsx";
import LageNeu from "${WURZEL}/src/modules/smart/components/LageNeu.jsx";
import { wasLiegtBei } from "${WURZEL}/src/modules/zwillingNeu/kern/liste.js";
import { PROD } from "${WURZEL}/src/__tests__/josan-handeln-1223/browser/prod-karte.js";
import { welt } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt.js";
setDemo(true);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const JETZT = new Date("2026-12-16T10:00:00"), W = welt();
const tueren = { sende: async () => ({ id: "n1" }), logEreignis: async () => {}, gehZu: () => true, empfaengerFuer: async () => "ma:m1" };
let wurzel = null; const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
/** ort : "wily" (l'écran de l'assistant) ou "lage" (la Lage de Smart) ; an : la clé de la mémoire unique. */
window.__zeigen = ({ ort = "wily", an = true, dunkel = false } = {}) => {
  const karte = { ...PROD, "josan:zwilling_eins_1223": "an", "josan:wissen_voll_1213": "an", "josan.handeln": "ein", ...(an ? { "zwilling:ein_gedaechtnis_1224": "an" } : {}) };
  schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
  document.documentElement.setAttribute("data-theme", dunkel ? "dark" : "light");
  if (wurzel) wurzel.unmount(); wurzel = createRoot(document.getElementById("wurzel"));
  const kontext = { drole: "chefin", schreibRechte: {}, person: { name: "Muster Büro", maId: "" }, kontoId: "k-muster" };
  const innen = ort === "lage"
    ? h(LageNeu, { liste: { ...wasLiegtBei({ profil: "chefin", jetzt: JETZT.getTime(), teile: { FILES: { chefin: { faelle: [] } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } }), profil: "chefin", gelesen: true }, jetzt   /* comme smart/lageListe.js : la liste porte le profil */: JETZT.getTime(), name: "Muster Büro", auftraege: [], lektionen: [], oeffnen: () => {} })
    : h(AssistentFrage, { welt: () => ({ data: W.data, ctxFuer: () => ({}), antraege: W.antraege, file: W.file, abweichungen: W.abweichungen }), kontext, sprache: "de", gross: true, tueren, jetzt: JETZT, speicher: null });
  wurzel.render(h(QueryClientProvider, { client: qc }, h("main", { className: "main" }, h("div", { className: "content" }, innen))));
};
window.__zeigen(); window.__bereit = true;
`;
const LESER = `import { gedaechtnisEins } from "${WURZEL}/src/lib/gedaechtnisEins1224/eins.js";
const D1 = { bs: [{ n: "Baustelle 01" }, { n: "Baustelle 02" }] }, GED = { g: { bs: [[0, 10, 3], [1, 8, 2]], nacht: [6, 2], tag: [20, 1], mehrfachZahl: 2, mv: 12, sp: 5 } };
const ENT = { tage: 14, absagen8: 6, gruende: [["anfahrt", "Anfahrt", 4], ["nacht", "keine Nachtschicht", 2]], wahlen: [{ id: "1", titel: "Schicht neu besetzt", um: "2026-12-12T09:00:00Z", wirkung: "Verlorene Stunden: 12 Std. → 4 Std., also 8 Std. weniger", zurueck: null }, { id: "3", titel: "Unterkunft gewählt", um: "2026-12-09T09:00:00Z", wirkung: null, zurueck: null }] };
const LEHREN = [{ id: "l1", text: "Der Kontakt in der Nacht ist nicht immer der Unterzeichner", bereich: "ln", geltung: { kunde: "Kunde 01" }, autorRolle: "Teamleitung", am: "2026-12-01T08:00:00Z", ereignisse: [] }, { id: "l3", text: "Für diese Art Baustelle zwei Funkgeräte mehr einplanen", bereich: "material", geltung: { art: "Gleisbau" }, autorRolle: "Geschäftsführung", am: "2026-12-10T08:00:00Z", ereignisse: [] }];
const PLAN = [{ id: "p1", text: "Baustelle 01, KW 50, Plan B: 13 von 15 geplanten Einsätzen blieben wie geplant, 2 wurden umbesetzt oder gestrichen", seit: "2026-12-07", beleg: "13 von 13 sind abgerechnet." }];
const L = { holen: async () => ({ ...gedaechtnisEins({ lehren: LEHREN, ged: GED, entschieden: ENT, wily: [{ familie: "Stunden", nein: 3 }], plan: PLAN, D1 }, { darfKorrigieren: true }), gelesenUm: 1 }), korrigieren: async () => ({ ok: false, text: "Im Versuch wird nichts geändert." }), vergessen() {} };
export const FRISCH_MS = 60000; export const gedaechtnisLeserNeu = () => L; export const gedaechtnisLeser = () => L;`;
const ERSATZ = [
  [/assistent\/wissen\/fragen-quellen\/index\.js$/, `import { welt } from "${WURZEL}/src/lib/assistent/wissen/fragen/__tests__/welt.js"; const F = welt().fragen; const lesen = (n) => async () => { const e = F[n]; return e && e.wert !== undefined ? JSON.parse(JSON.stringify(e.wert)) : null; };
    export const GRUPPEN = {}; export const FRAGEN_QUELLEN = new Proxy({}, { get: (_, n) => lesen(String(n)) });`],
  [/assistent\/wissen\/quellen-\w+\.js$/, "export const QUELLEN = {};"],
  [/planspielFassung\/josan\/lesung\.js$/, "export const lesungNeu = () => ({ holen: async () => { throw new Error('kein Netz im Versuch') } });"],
  [/lib\/gedaechtnisEins1224\/lesen\.js$/, LESER],
];
export async function szeneBauen() {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".zs4-montage-")), eingang = path.join(dir, "eingang.jsx"); writeFileSync(eingang, QUELLE);
  try {
    return await einSkript((zusatz) => rolldown({ input: eingang, logLevel: "silent",
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"', "import.meta.env.BASE_URL": '"/"', "import.meta.env": "({})" } },
      plugins: [{ name: "welt-statt-server", load(id) { const p = id.split("\\\\").join("/"), t = ERSATZ.find(([re]) => re.test(p)); return t ? { code: t[1], moduleType: "js" } : /\.(?:css|webp|png|jpe?g|svg)$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }, ...zusatz] }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
