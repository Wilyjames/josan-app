/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  PARCOURS 017 (11.11.2026) · Teamleiter · Team / Chat — la scène du banc navigateur.
//  L'écran Team RÉEL (TeamChat → KommTeam), données ERFUNDEN (example.test), mode démo
//  (setDemo : tout dans la mémoire de l'onglet, AUCUN réseau). Modèle :
//  src/modules/dispoteam/__tests__/browser/bank.jsx.
//  window.__bank : elGruppe(id, text), elDm(id, text), gruppeGelesen(id), dmGelesen(id), gruppeText(id), toasts.
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import TeamChat from "../../../modules/dispoteam/components/TeamChat.jsx";
import { setDemo, sSet, sGet } from "../../../lib/storage.js";
import { NACHRICHTEN_KEY } from "../../../modules/dispoteam/logic.js";
import { gruppeLaden } from "../../../modules/dispoteam/gruppeSpeicher.js";
import { anschlaegeRepository } from "../../../modules/anschlaege/repository.js";

setDemo(true);   // KEIN Netz

const jetzt = Date.now();
const vor = (min) => new Date(jetzt - min * 60000).toISOString();
const TL = { email: "tara.leiter@example.test", name: "Tara Leiter", drole: "teamleiter", id: "k-tl" };
const EL = { email: "egon.einsatz@example.test", name: "Egon Einsatz", drole: "einsatzleiter", id: "k-el" };
const profile = { tl: TL, el: EL };
const ICH = { email: TL.email, name: TL.name, drole: "teamleiter", kontoId: TL.id };
const dm = (id, von, an, text, ts, extra = {}) => ({ id, from: von.email, fromId: von.id, fromName: von.name, to: [an.email], toIds: [an.id], text, ts, readBy: [von.id, von.email], ...extra });
const msgs0 = [dm("d1", EL, TL, "Kannst du morgen früher kommen?", vor(30), { readBy: [EL.id, EL.email, TL.id, TL.email] })];

// P027-6 : ?brett=1 — App reicht brettProps (Leser und Rechte) ; ?brett=0 — App reicht sie (noch) nicht. Beide Male hängt ein Aushang am Brett.
const BRETT = new URLSearchParams(window.location.search).get("brett");
const brettProps = BRETT === "1" ? { leser: { istDispo: true, drole: "teamleiter", id: "d:" + TL.email, name: TL.name }, darfVerwalten: false, gesamtMitarbeiter: 0, toast: () => {}, empfaengerQuellen: null } : null;
window.__bank = { toasts: [], go: [] };
function Buehne() {
  const [liste, setListe] = useState(msgs0);
  window.__bank.liste = liste;
  window.__bank.elDm = async (id, text) => { const l = [...window.__bank.liste, dm(id, EL, TL, text, new Date().toISOString())]; window.__bank.liste = l; await sSet(NACHRICHTEN_KEY, l); setListe(l); };
  return <TeamChat account={{ email: TL.email, id: TL.id }} drole="teamleiter" dispoProfiles={profile} dispoMsgs={liste} onListe={setListe}
    toast={(t, art) => window.__bank.toasts.push((art || "") + ":" + t)} go={(v) => { window.__bank.go.push(v); return true; }} data={{ stammdaten: { mitarbeiter: [] } }} antraege={[]} brettProps={brettProps} />;
}
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
await sSet(NACHRICHTEN_KEY, msgs0);
await sSet("demo:dispogruppe", { stumm: {}, reaktionen: [], nachrichten: [{ id: "g1", von: EL.id, ts: vor(20), inhalt: { text: "Morgen 7 Uhr an Tor 3." } }],
  vermerke: [{ n: "g1", p: EL.id, z: vor(20), g: vor(20) }, { n: "g1", p: TL.id, z: vor(19), g: vor(18) }] });
await gruppeLaden(ICH, profile);
if (BRETT != null) await anschlaegeRepository.erstellen({ titel: "Betriebsversammlung am Freitag", text: "Um 15:00 Uhr findet unsere Betriebsversammlung in Halle 1 statt.", zielgruppe: "alle", gueltigBis: null, von: "Egon Einsatz", vonRolle: "einsatzleiter" });
// Un message de l'Einsatzleiter arrive dans « Ganzes Team » (comme gruppeNeu du banc Dispo-Team).
window.__bank.elGruppe = async (id, text) => {
  const d = await sGet("demo:dispogruppe", null), t = new Date().toISOString();
  await sSet("demo:dispogruppe", { ...d, nachrichten: [...d.nachrichten, { id, von: EL.id, ts: t, inhalt: { text } }], vermerke: [...d.vermerke, { n: id, p: EL.id, z: t, g: t }] });
  await gruppeLaden(ICH, profile);
};
window.__bank.gruppeGelesen = async (id) => { const d = await sGet("demo:dispogruppe", null); return !!(d && d.vermerke.some((x) => x.n === id && x.p === TL.id && x.g)); };
window.__bank.gruppeText = async (id) => { const d = await sGet("demo:dispogruppe", null); const n = d && d.nachrichten.find((x) => x.id === id || (x.inhalt && x.inhalt.text && x.inhalt.text.startsWith(id))); return n ? n.inhalt.text : null; };
window.__bank.gruppeLetzte = async () => { const d = await sGet("demo:dispogruppe", null); const n = d.nachrichten[d.nachrichten.length - 1]; return n && n.von === TL.id ? n.inhalt.text : null; };
window.__bank.dmGelesen = async (id) => { const l = await sGet(NACHRICHTEN_KEY, []); const m = (l || []).find((x) => x.id === id); return !!(m && ((m.readBy || []).includes(TL.id) || (m.readBy || []).includes(TL.email) || (m.gelesenAm && m.gelesenAm[TL.id]))); };
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
