// S2-HANDELN (23.12.2026) — le VRAI Josan-Assistent et la VRAIE carte du relais de la Lage, sur la vraie feuille ; données inventées.
// ?sub= le compte · ?name= · ?rolle= · ?an=0 : clé du lot éteinte · ?dark=1 · ?schirm=relais · ?zu=1 : la porte d'envoi refuse
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { css } from "../../../styles.js";
import { REFONTE_SZENE_CSS } from "../../../styles/refonte/szene.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import AssistentFrage from "../../../modules/assistent/components/AssistentFrage.jsx";
import RelaisVoll from "../../../modules/smart/components/RelaisVoll.jsx";
import { useRelaisLage } from "../../../modules/smart/relaisRepository.js";
import { PROD } from "./prod-karte.js";
import { isoWeek, isoDay } from "../../../lib/dates.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { ...PROD, "josan:zwilling_eins_1223": q.get("an") === "0" ? "aus" : "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css + REFONTE_SZENE_CSS; document.head.appendChild(s);

// Une semaine finie (la précédente) avec deux personnes sans Ist-Zeiten ; ?ist=0 : le magasin n'est pas lu.
const mo = new Date(); mo.setHours(12, 0, 0, 0); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7) - 7); const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = { tag: `KW${isoWeek(mo)}`, monday: isoDay(mo), blocks: [{ titles: tage((d) => (d < 2 ? "Hanau" : "")), days: tage((d) => (d < 2 ? { uhrzeit: "06:00-14:00", anr: "A-1" } : {})), pers: [
  { perDay: tage((d) => (d < 2 ? { gemeldet: "Anna Arndt", maId: "anna-a", funktion: "SA" } : {})) }, { perDay: tage((d) => (d === 1 ? { gemeldet: "Cem Cakir", maId: "cem-c", funktion: "SI" } : {})) }] }] };
const LAGER = new Map(q.get("ist") !== "0" ? [["state:ist", "{}"]] : []);
window.storage = { get: async (k) => { const e = [...LAGER].find(([n]) => k.endsWith(n)); return e ? { key: k, value: e[1] } : null; }, set: async (k, v) => { LAGER.set(k, v); return { key: k, value: v }; }, delete: async (k) => { LAGER.delete(k); return {}; }, list: async () => ({ keys: [...LAGER.keys()] }) };
const WELT = { jetzt: new Date(), data: { weeks: [WOCHE], stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Erika Beispiel" }, { id: "anna-a", name: "Anna Arndt" }, { id: "cem-c", name: "Cem Cakir" }], kunden: ["Muster AG"], baustellenAdr: {} } }, file: {}, antraege: [], lnState: {},
  // l’échelle d’autonomie : « Erinnern / Nachricht senden » réglée au niveau 3 (nach Ja ausführen) ; ?stufe=2 : Josan prépare seulement
  wissen: { zwillingAutonomie: { zeilen: [{ id: "8636d4653c", e: "Erinnern / Nachricht senden", stufe: Number(q.get("stufe") || 3), grenze: 4 }] } } };
const tueren = {
  sende: async (a) => { if (q.get("zu") === "1") throw new Error("Tür zu"); await window.__sende(a); return { ok: true, id: "n1" }; },
  logEreignis: async () => {}, gehZu: (z) => { window.__geoeffnet = z; }, empfaengerFuer: async (n) => (n ? "ma:m1" : null) };
const KONTEXT = { drole: q.get("rolle"), schreibRechte: {}, person: { name: q.get("name"), maId: "" }, kontoId: q.get("sub") };
export function Relais() { const r = useRelaisLage(); return <section className="card"><h3>Wartet auf dich</h3><RelaisVoll r={r} onGehZu={(z) => { window.__geoeffnet = z; }} /></section>; }
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><div className="shell"><aside /><main className="content main">
    {q.get("schirm") === "relais" ? <Relais /> : <AssistentFrage welt={WELT} kontext={KONTEXT} sprache="de" gross tueren={tueren} />}
  </main></div></QueryClientProvider>);
