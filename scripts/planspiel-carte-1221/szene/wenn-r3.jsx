// L5 P-V2-WENN-R3 · 21.12.2026 — MONTAGE DU COMPOSANT (comme stadt.jsx de la carte) : la Zwilling-Steuerung
// (zwillingRegler/etape7/ReglerSeite.jsx#ReglerPanel) telle que l'intérieur « Probe » du Planspiel la monte (seite, tabStart =
// l'onglet de l'entrée), avec les clés R3 et les clés de lecture simulées AN (?an=…), la personne connectée Geschäftsführung.
// Seule différence avec l'intérieur : `porten.lesen` rend une lecture INVENTÉE et VIDE (aucun objectif, aucun verlauf), parce que
// la scène n'a pas de serveur ; dans l'app, la Zwilling-Steuerung lit zwilling_regler_lesen. Aucune requête réseau, rien écrit.
import { createRoot } from "react-dom/client";
import { css } from "/src/styles.js";
import { setDemo } from "/src/lib/storage.js";
import { schalterLeserSetzen } from "/src/lib/schalterKarte.js";
import { _readFromFuerBank } from "/src/data/backendFlag.js";
import { akteurLeserSetzen } from "/src/lib/akteurKarte.js";
import IST from "./ist-prod-1219-0050.json";
import { ReglerPanel } from "/src/modules/zwillingRegler/etape7/ReglerSeite.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
const karte = { ...IST.cles };
for (const k of (q.get("an") || "").split(",").map((x) => x.trim()).filter(Boolean)) karte[k] = "an";
delete karte["planspiel:innen_projekte_1218"];
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
akteurLeserSetzen(() => ({ name: "Person A", drole: "chefin" }));
const ERFUNDEN = { ziele: [], verlauf: [], fristen: [], matrix: [], darf_regeln: true, tag: "2026-12-21", _erfunden: true };
const porten = { lesen: async () => ERFUNDEN, autonomieLesen: async () => ({ global: 2, bereiche: [], _erfunden: true }) };
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
createRoot(document.getElementById("root")).render(<div className="app-bg"><main className="content" style={{ padding: "1rem" }} data-szene="bereit"><ReglerPanel seite tabStart={q.get("tab") || "szenarien"} porten={porten} /></main></div>);
