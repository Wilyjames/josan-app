// ============================================================
//  11.11.2026 · REVUE papierkorb — die Bühne von papierkorb-revue-browser.test.js :
//  die ECHTE Ansicht, erfundene Zeilen, kein Netz. Der « Server » ist eine Liste.
//    ?n=450            so viele Zeilen
//    ?leselangsam=600  die Lesung antwortet nach so vielen ms
//    ?fragefehler=1    die Bestätigungsbox wirft (statt zu antworten)
//  Wächter : eine fremde Liste ["projekte"] / ["ln"] zählt ihre Lesungen.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import PapierkorbAnsicht from "../../../modules/papierkorb/components/PapierkorbAnsicht.jsx";

const q = new URLSearchParams(location.search);
const N = Number(q.get("n") || 3);
const LESELANGSAM = Number(q.get("leselangsam") || 0);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const DOM = ["projekte", "ln", "dokumente"];
const SERVER = Array.from({ length: N }, (_, i) => ({
  id: "pk-" + i, domaene: DOM[i % 3], teil: null, eintrag_id: "e-" + i, titel: "Eintrag " + i,
  entfernt_am: new Date(Date.UTC(2026, 10, 10, 12, 0, 0) - i * 3600000).toISOString(),
  rolle: "administrator", grund: null, quelle: "loeschgeste", wiederhergestellt_am: null,
}));

const bank = window.__bank = { toasts: [], lesungen: [], fremd: { projekte: 0, ln: 0 }, fragen: 0, fehler: [] };
window.addEventListener("unhandledrejection", (e) => bank.fehler.push(String(e.reason && e.reason.message || e.reason)));

async function lesen(grenze) {
  bank.lesungen.push(grenze);
  if (bank.lesungen.length > 1) await warte(LESELANGSAM);
  return SERVER.slice(0, typeof grenze === "number" ? grenze : 200);
}
async function wiederherstellen(id) {
  const z = SERVER.find((x) => x.id === id);
  if (!z) return { ok: false, grund: "unbekannt" };
  z.wiederhergestellt_am = new Date().toISOString();
  return { ok: true, version: 2, id: z.eintrag_id };
}
async function endgueltig(id) { const i = SERVER.findIndex((x) => x.id === id); if (i >= 0) SERVER.splice(i, 1); return { ok: i >= 0 }; }
const fragen = async () => { bank.fragen++; if (q.get("fragefehler")) throw new Error("Box kaputt"); return false; };
const toast = (text, art) => { bank.toasts.push([String(text), art || "ok"]); };

export function Fremd({ k }) {
  useQuery({ queryKey: [k, "liste"], queryFn: async () => { bank.fremd[k]++; return []; } });
  return null;
}
const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <style>{css}</style>
    <Fremd k="projekte" /><Fremd k="ln" />
    <div className="shell"><main className="content">
      <PapierkorbAnsicht drole="master" toast={toast} lesen={lesen} wiederherstellen={wiederherstellen} endgueltig={endgueltig} fragen={fragen} />
    </main></div>
  </QueryClientProvider>,
);
