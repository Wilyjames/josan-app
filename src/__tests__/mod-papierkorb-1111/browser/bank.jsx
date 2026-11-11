// ============================================================
//  11.11.2026 · AUDIT MODUL papierkorb — die Bühne des Browser-Bancs
//  (papierkorb-verhalten-browser.test.js) : die ECHTE Ansicht, die echte
//  Feuille, ERFUNDENE Zeilen, kein Netz. Der « Server » ist eine Liste im Tab.
//    ?n=450        so viele Zeilen liegen im Papierkorb
//    ?lesefehler=1 die Lesung fällt, bis __bank.leseOk = true
//    ?langsam=400  die Porte antwortet nach so vielen ms
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import PapierkorbAnsicht from "../../../modules/papierkorb/components/PapierkorbAnsicht.jsx";

const q = new URLSearchParams(location.search);
const N = Number(q.get("n") || 3);
const LANGSAM = Number(q.get("langsam") || 0);
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const vor = (min) => new Date(Date.UTC(2026, 10, 10, 12, 0, 0) - min * 60000).toISOString();

const SERVER = Array.from({ length: N }, (_, i) => ({
  id: "pk-" + i, domaene: i % 2 ? "plan" : "dokumente", teil: i % 2 ? "kasten" : null, eintrag_id: "e-" + i,
  vorlage: i % 2 ? null : "JOS-QM-CL-BAU-001", akte: i % 2 ? null : "AKTE-2026-" + String(i).padStart(4, "0"),
  bezeichnung: i % 2 ? "Baustelle Musterstadt Gleiserneuerung Nordkopf · 2026-W45" : null,
  entfernt_am: vor(i), rolle: "administrator", grund: i === 0 ? "Dublette, vom Kunden zweimal geschickt" : null,
  quelle: i % 2 ? "plan_schreiben" : "loeschgeste", wiederhergestellt_am: null,
}));

if (q.get("szene") === "projekt") {
  // Ein Projekt, gelöscht mit zwei Nachträgen (zwei Schreibungen, Sekunden auseinander) ; ein dritter Nachtrag
  // desselben Projekts war schon Stunden vorher einzeln gelöscht worden ; ein Nachtrag eines ANDEREN Projekts.
  const Z = (o) => ({ teil: null, vorlage: null, akte: null, bezeichnung: null, rolle: "geschaeftsfuehrung", grund: "Projekt storniert", quelle: "eintraege_entfernen", wiederhergestellt_am: null, ...o });
  SERVER.length = 0;
  SERVER.push(
    Z({ id: "pk-n2", domaene: "nachtraege", eintrag_id: "n-2", betreff: "Zusätzliche Sperrpause", nr: "N-02", projektId: "pr-1", entfernt_am: "2026-11-10T09:00:02.400Z" }),
    Z({ id: "pk-n1", domaene: "nachtraege", eintrag_id: "n-1", betreff: "Mehrmenge Schotter", nr: "N-01", projektId: "pr-1", entfernt_am: "2026-11-10T09:00:02.400Z" }),
    Z({ id: "pk-fremd", domaene: "nachtraege", eintrag_id: "n-9", betreff: "Fremder Nachtrag", nr: "N-01", projektId: "pr-2", entfernt_am: "2026-11-10T09:00:02.100Z" }),
    Z({ id: "pk-pr1", domaene: "projekte", eintrag_id: "pr-1", titel: "Gleiserneuerung Nordkopf", pnr: "P-2026-014", entfernt_am: "2026-11-10T09:00:01.900Z" }),
    Z({ id: "pk-alt", domaene: "nachtraege", eintrag_id: "n-0", betreff: "Verworfener Entwurf", nr: "N-00", projektId: "pr-1", entfernt_am: "2026-11-10T06:30:00.000Z", grund: "Entwurf verworfen" }),
  );
}

const bank = window.__bank = { rufe: [], toasts: [], fragen: [], lesungen: [], leseOk: !q.get("lesefehler") };

async function lesen(grenze) {
  bank.lesungen.push(typeof grenze === "number" ? grenze : null);
  if (!bank.leseOk) throw new TypeError("Failed to fetch");
  return SERVER.slice(0, typeof grenze === "number" ? grenze : 200);   // ohne Zahl : die 200 von PAPIERKORB_LIMIT
}
async function wiederherstellen(id) {
  bank.rufe.push(["wiederherstellen", id]);
  await warte(LANGSAM);
  const z = SERVER.find((x) => x.id === id);
  if (!z) return { ok: false, grund: "unbekannt" };
  if (z.wiederhergestellt_am) return { ok: false, grund: "schon_wiederhergestellt" };
  z.wiederhergestellt_am = vor(0);
  return { ok: true, version: 2, id: z.eintrag_id };
}
async function endgueltig(id) {
  bank.rufe.push(["endgueltig", id]);
  await warte(LANGSAM);
  const i = SERVER.findIndex((x) => x.id === id);
  if (i < 0) return { ok: false, gefunden: false };
  SERVER.splice(i, 1);
  return { ok: true, gefunden: true };
}
const fragen = (o) => new Promise((fertig) => { bank.fragen.push({ titel: o.titel, text: o.text, wort: o.wort, antworten: fertig }); });
const toast = (text, art) => { bank.toasts.push([String(text), art || "ok"]); };

const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={qc}>
    <style>{css}</style>
    <div className="shell"><main className="content">
      <PapierkorbAnsicht drole="master" toast={toast} lesen={lesen} wiederherstellen={wiederherstellen} endgueltig={endgueltig} fragen={fragen} />
    </main></div>
  </QueryClientProvider>,
);
