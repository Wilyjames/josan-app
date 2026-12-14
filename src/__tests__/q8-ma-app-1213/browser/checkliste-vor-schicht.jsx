/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  J2 · 13.12.2026 (tableau C l. 104) — SCÈNE : le VRAI panneau « Anforderungen » de Team (Dispo), aucun réseau.
//  Une Baustellen-Checkliste ouverte : MA-Eins (Frist passée, Schicht lundi), MA-Zwei (Schicht mercredi).
//  Clé zwilling:modul_verhalten_1213 AN (?aus=1 : éteinte) · ?dark=1. Mesure : window.__satz. DONNÉES INVENTÉES.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import "../../../modules/dispoteam/komm/kommRahmen.css";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import DispoAnforderungen from "../../../modules/anforderungen/components/DispoAnforderungen.jsx";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
_readFromFuerBank(q.get("aus") === "1" ? {} : { "zwilling:modul_verhalten_1213": "an" });
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const p2 = (n) => String(n).padStart(2, "0");
const J = new Date(); const bisMo = ((8 - J.getDay()) % 7) || 7;
const MO = new Date(J.getFullYear(), J.getMonth(), J.getDate() + bisMo);
const tagN = (n) => new Date(MO.getFullYear(), MO.getMonth(), MO.getDate() + n);
const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
const b = { addr: "", rechnr: "", titles: Array(7).fill("Nordring"), days: Array(7).fill(null).map(leer), pers: [], mat: [] };
for (const [name, i] of [["MA-Eins", 0], ["MA-Zwei", 2]]) {
  b.days[i] = { ...b.days[i], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
  p.perDay[i] = { funktion: "", gemeldet: name, abgerechnet: "", auto: "" }; b.pers.push(p);
}
const t = (d) => `${p2(d.getDate())}.${p2(d.getMonth() + 1)}`;
const DATA = { weeks: [{ tag: `${t(tagN(0))}-${t(tagN(6))}.${String(tagN(6).getFullYear()).slice(2)}`, monday: `${iso(MO)}T00:00:00.000Z`, blocks: [b] }] };
const CL = { id: "anf-cl", typ: "checkliste", gesamt: 3, erledigt: 1, ueberfaellig: 1, meine: true, von_name: "Dispo", details: { punkte: ["Absperrung", "Funk"], text: "Gleis 3, vor Schichtbeginn" },
  faelligkeit: { gruppe: "dringend", etikett: "überfällig", ueberfaellig: true },
  empfaenger: [{ profil: "p1", name: "MA-Eins", status: "ueberfaellig" }, { profil: "p2", name: "MA-Zwei", status: "offen" }, { profil: "p3", name: "MA-Drei", status: "erledigt" }] };
const LN = { id: "anf-ln", typ: "ln_anfordern", gesamt: 1, erledigt: 0, ueberfaellig: 0, meine: true, von_name: "Dispo", details: {},
  faelligkeit: { gruppe: "spaeter", etikett: "Fr 18.12." }, empfaenger: [{ profil: "p1", name: "MA-Eins", status: "offen" }] };
const repo = { lesen: async () => ({ anforderungen: [CL, LN] }), erinnern: async () => ({}), zurueckziehen: async () => ({}) };

createRoot(document.getElementById("root")).render(
  <div className="app-bg"><div id="komm-maquette" className="teamapp"><div className="list">
    <DispoAnforderungen repo={repo} toast={() => {}} data={DATA} />
  </div></div></div>);
setTimeout(() => {
  const s = document.querySelector('[data-anker="team.anforderung.vor-schicht.anf-cl"]');
  window.__satz = s ? { text: s.textContent, cut: s.scrollWidth > s.clientWidth + 0.5 } : null;
  window.__seite = document.documentElement.scrollWidth;
  window.__bereit = true;
}, 1200);
