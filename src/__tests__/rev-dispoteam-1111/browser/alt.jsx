/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  REVUE dispoteam (11.11.2026) — la scène de l'ANCIENNE fenêtre (DispoTeamPanel / DispoGruppe), mode démo,
//  données inventées (example.test), aucun réseau. Pour B2 (envoi raté gardé en changeant de fil),
//  B5 (citation d'un message retiré), B8 (barre de réactions refermée), B13 (défilement forcé du groupe).
//  window.__bank : setListe(l), sendenScheitert(bool), gruppeNeu(id, von), liste.
// ============================================================
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { css } from "../../../styles.js";
import DispoTeamPanel from "../../../modules/dispoteam/components/DispoTeamPanel.jsx";
import { dispoNachrichtenRepository } from "../../../modules/dispoteam/repository.js";
import { setDemo, sSet, sGet } from "../../../lib/storage.js";
import { NACHRICHTEN_KEY } from "../../../modules/dispoteam/logic.js";
import { gruppeLaden } from "../../../modules/dispoteam/gruppeSpeicher.js";
import { GRUPPE_ID } from "../../../modules/dispoteam/gruppe.js";

setDemo(true);
const q = new URLSearchParams(location.search);
const jetzt = Date.now();
const vor = (min) => new Date(jetzt - min * 60000).toISOString();
const IDA = { email: "ida@example.test", name: "Ida Ich", drole: "teamleiter", id: "k-ida" };
const BEN = { email: "ben.bauer@example.test", name: "Ben Bauer", drole: "einsatzleiter", id: "k-0" };
const CLA = { email: "clara.conrad@example.test", name: "Clara Conrad", drole: "verwaltung", id: "k-1" };
const profile = { ida: IDA, p0: BEN, p1: CLA };
const ICH = { email: IDA.email, name: IDA.name, drole: "teamleiter", kontoId: IDA.id };
const m = (id, von, an, text, ts, extra = {}) => ({ id, from: von.email, fromId: von.id, fromName: von.name, to: [an.email], toIds: [an.id], text, ts, readBy: [von.id, von.email, an.id], ...extra });
const msgs = [
  m("z1", BEN, IDA, "Der Code für Tor 3 ist 4711.", vor(50), { zurueckgezogen: true, text: "" }),
  m("z2", IDA, BEN, "Danke, notiert.", vor(49), { zitat: { id: "z1", von: "k-0", name: "Ben Bauer", text: "Der Code für Tor 3 ist 4711." } }),
  m("z3", BEN, IDA, "Bis morgen.", vor(40)),
  m("c1", CLA, IDA, "Hallo Ida", vor(30)),
];
let scheitert = false;
const echt = dispoNachrichtenRepository.senden.bind(dispoNachrichtenRepository);
dispoNachrichtenRepository.senden = (x) => (scheitert ? Promise.reject(new Error("Keine Verbindung")) : echt(x));
window.__bank = { sendenScheitert: (b) => { scheitert = !!b; } };
function Buehne() {
  const [liste, setListe] = useState(msgs);
  window.__bank.liste = liste;
  return <DispoTeamPanel ich={ICH} dispoProfiles={profile} dispoMsgs={liste} praesenz={{ personen: [], zuletzt: {} }} start={q.get("start") === "gruppe" ? GRUPPE_ID : BEN.email}
    onListe={setListe} konten={null} toast={() => {}} setDispoProfiles={() => true} />;
}
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
await sSet(NACHRICHTEN_KEY, msgs);
const gn = [{ id: "g0", von: "k-0", ts: vor(300), zurueckgezogen_am: vor(200), inhalt: { text: "Das WLAN-Passwort ist geheim123." } },
  { id: "gq", von: "k-1", ts: vor(299), inhalt: { text: "Danke!", zitat: { id: "g0", von: "k-0", name: "Ben Bauer", text: "Das WLAN-Passwort ist geheim123." } } }];
for (let i = 0; i < 60; i++) gn.push({ id: "g" + (i + 1), von: i % 2 ? "k-0" : "k-1", ts: vor(240 - i), inhalt: { text: "Nachricht " + (i + 1) + " — ein ganz normaler Satz über die Baustelle und den Kran." } });
await sSet("demo:dispogruppe", { stumm: {}, reaktionen: [], nachrichten: gn, vermerke: gn.map((n) => ({ n: n.id, p: "k-ida", z: n.ts, g: n.ts })) });
await gruppeLaden(ICH, profile);
window.__bank.gruppeNeu = async (id) => {
  const d = await sGet("demo:dispogruppe", null), t = new Date().toISOString();
  await sSet("demo:dispogruppe", { ...d, nachrichten: [...d.nachrichten, { id, von: "k-0", ts: t, inhalt: { text: "Neu: " + id } }], vermerke: [...d.vermerke, { n: id, p: "k-0", z: t, g: t }] });
  await gruppeLaden(ICH, profile);
};
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
