/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  J2 · 13.12.2026 (tableau C l. 101) — SCÈNE : le VRAI Profil du MA, carte « Meine Nachweise »,
//  magasin en mémoire (setDemo), aucun réseau. Clé ma:zwilling_einfach_1213 AN (?aus=1 : éteinte).
//  Un Schein qui tombe mardi prochain, Schichten lundi, mercredi, jeudi → « Sonst fällt deine Schicht … weg ».
//  ?dark=1. Mesure : window.__folge (texte, débordement). DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { isoDay } from "../../../lib/dates.js";
import ProfilMaquette from "../../../modules/ma-profil/ProfilMaquette.jsx";

setDemo(true);
const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
schalterLeserSetzen(() => (q.get("aus") === "1" ? {} : { "ma:zwilling_einfach_1213": "an" }));
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const t = new Date(); const bisMo = ((8 - t.getDay()) % 7) || 7;
const tagIso = (n) => isoDay(new Date(t.getFullYear(), t.getMonth(), t.getDate() + bisMo + n));
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"), days: Array(7).fill(null).map(leer), pers: [], mat: [] };
const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
for (const i of [0, 2, 3]) { b.days[i] = { ...b.days[i], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" }; p.perDay[i] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" }; }
b.pers.push(p);
const d = (n) => tagIso(n).split("-");
const WEEKS = [{ tag: `${d(0)[2]}.${d(0)[1]}-${d(6)[2]}.${d(6)[1]}.${d(6)[0].slice(2)}`, monday: `${tagIso(0)}T00:00:00.000Z`, blocks: [b] }];
const ME = { id: "m-1", name: "Anna Muster", start: "Musterweg 1, Musterstadt" };
const QUALIS = [
  { id: "q-sipo", maId: "m-1", name: "Prüfungsschein 100 SI Sicherungsposten", ablauf: tagIso(1) },
  { id: "q-seh", maId: "m-1", name: "Sehtest G25", ablauf: tagIso(40) },
];
const nix = () => Promise.resolve(true);
createRoot(document.getElementById("root")).render(
  <QueryClientProvider client={queryClient}>
    <div className="app-bg"><div className="maapp"><div className="macontent" data-ma-tab="profil">
      <ProfilMaquette me={ME} name={ME.name} data={{ weeks: WEEKS, stammdaten: { mitarbeiter: [ME] } }} qualis={QUALIS} setQualis={nix}
        verf={{}} setVerf={() => {}} ui={{}} setUi={() => {}} toast={() => {}} setStammdaten={nix} fotos={{}} lohn={[]} />
    </div></div></div>
  </QueryClientProvider>);
setTimeout(() => {
  const k = document.getElementById("pf-nachw");
  if (k) k.scrollIntoView();
  const f = document.querySelector('[data-anker="ma-profil.nachweis-folge"]');
  window.__folge = f ? { text: f.textContent, cut: f.scrollWidth > f.clientWidth + 0.5 } : null;
  window.__seite = document.documentElement.scrollWidth;
  window.__bereit = true;
}, 1200);
