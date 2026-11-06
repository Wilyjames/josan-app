// ============================================================
//  06.11.2026 · DISPO-TEAM TEIL 4 — die Bühne des Browser-Bancs
//  (dispoteam-modern-browser.test.js) : das ECHTE Fenster, mit ERFUNDENEN
//  Daten (example.test), ohne Netz. ?szene=… wählt das Bild, ?n=1000 die Last.
// ============================================================
import { Profiler, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import DispoTeamPanel from "../../components/DispoTeamPanel.jsx";
import { schreibtEmpfangen, schreibtSenderSetzen } from "../../praesenzSpeicher.js";
import { useAktivitaet } from "../../hooks.js";
import { sGet } from "../../../../lib/storage.js";
import { setDemo, sSet } from "../../../../lib/storage.js";
import { NACHRICHTEN_KEY } from "../../logic.js";

setDemo(true);   // KEIN Netz : alles im Speicher des Tabs (MEM)

const q = new URLSearchParams(location.search);
const szene = q.get("szene") || "haken";
const N = Number(q.get("n") || 0);
const P = Number(q.get("p") || 6);
const jetzt = Date.now();
const vor = (min) => new Date(jetzt - min * 60000).toISOString();
const heute = (h, m) => { const d = new Date(jetzt); d.setHours(h, m, 0, 0); return d.toISOString(); };
const tagVor = (t, h, m) => { const d = new Date(jetzt - t * 86400000); d.setHours(h, m, 0, 0); return d.toISOString(); };

const NAMEN = ["Ben Bauer", "Clara Conrad", "Dora Dietz", "Emil Engel", "Fiona Fuchs", "Gert Graf", "Hanna Horn", "Ivo Imhof", "Jana Jung", "Kai Kern"];
const profile = { ida: { email: "ida@example.test", name: "Ida Ich", drole: "teamleiter", id: "k-ida" } };
for (let i = 0; i < Math.max(P, 3); i++) {
  const n = NAMEN[i % NAMEN.length] + (i >= NAMEN.length ? " " + i : "");
  const mail = n.toLowerCase().replace(/\s+/g, ".") + "@example.test";
  profile["p" + i] = { email: mail, name: n, drole: i % 2 ? "verwaltung" : "einsatzleiter", id: "k-" + i };
}
const BEN = profile.p0, CLARA = profile.p1;
profile.p0.status = { text: "Auf Baustelle", emoji: "🏗️", bis: null };
profile.p1.status = { text: "Im Termin", emoji: "📅", bis: new Date(jetzt + 3600000).toISOString() };
profile.p2.status = { text: "Pause", emoji: "☕", bis: null };
const ICH = { email: "ida@example.test", name: "Ida Ich", drole: "teamleiter", kontoId: "k-ida" };
const m = (id, von, an, text, ts, extra = {}) => ({ id, from: von.email, fromId: von.id, fromName: von.name, to: [an.email], toIds: [an.id], text, ts, readBy: [von.id, von.email], ...extra });
const IDA = profile.ida;

let msgs = [
  m("a1", BEN, IDA, "Guten Morgen! Ist der Kran für Montag bestätigt?", tagVor(1, 7, 40), { readBy: [BEN.id, IDA.id], zugestellt: { "k-ida": tagVor(1, 7, 41) } }),
  m("a2", IDA, BEN, "Ja, ab 7 Uhr vor Ort.", tagVor(1, 7, 52), { zugestellt: { "k-0": tagVor(1, 7, 53) }, gelesenAm: { "k-0": tagVor(1, 7, 55) }, readBy: [IDA.id, BEN.id] }),
  m("a3", BEN, IDA, "👍", tagVor(1, 7, 56), { readBy: [BEN.id, IDA.id] }),
  m("a4", IDA, BEN, "Kannst du heute die Schichtliste prüfen?", heute(9, 12), { zugestellt: { "k-0": heute(9, 13) }, gelesenAm: { "k-0": heute(9, 20) }, readBy: [IDA.id, BEN.id],
    reaktionen: { "👍": ["k-0"], "🙏": ["k-0"] } }),
  m("a5", BEN, IDA, "Mache ich nach der Baustelle.", heute(9, 22), { readBy: [BEN.id, IDA.id], zitat: { id: "a4", von: "k-ida", name: "Ida Ich", text: "Kannst du heute die Schichtliste prüfen?" },
    reaktionen: { "❤️": ["k-ida"] } }),
  m("a6", IDA, BEN, "Danke! Die Tabelle liegt im Ordner.", heute(9, 25), { zugestellt: { "k-0": heute(9, 26) } }),
  m("a7", IDA, BEN, "Und bitte Clara Bescheid geben.", heute(9, 27)),
  m("a8", IDA, BEN, "🎉🎉", heute(9, 28)),
];
for (let i = 0; i < N; i++) {
  const von = i % 2 ? IDA : BEN, an = i % 2 ? BEN : IDA;
  msgs.unshift(m("v" + i, von, an, "Nachricht " + i + " — ein ganz normaler Satz über die Baustelle.", tagVor(2 + (i % 20), 8, i % 60), { readBy: [von.id, an.id] }));
}
const praesenz = { personen: [
  { email: BEN.email, name: BEN.name, kontoId: BEN.id, seit: vor(90), zustand: szene === "abwesend" ? "abwesend" : "aktiv", abwesendSeit: szene === "abwesend" ? heute(15, 10) : null },
  { email: CLARA.email, name: CLARA.name, kontoId: CLARA.id, seit: vor(30), zustand: "abwesend", abwesendSeit: vor(12) },
], zuletzt: { [profile.p2.email]: Date.parse(heute(12, 45)) } };

window.__bank = { faden: 0, commits: [] };
window.__dtProfil = () => { window.__bank.faden += 1; };
const onRender = (id, phase, dauer) => { if (id === "fenster") window.__bank.commits.push(dauer); };
if (szene === "schreibt") setTimeout(() => schreibtEmpfangen({ von: BEN.id, an: "k-ida" }), 50);

function Aktiv() { const a = useAktivitaet(); window.__bank.aktivRender = (window.__bank.aktivRender || 0) + 1; window.__bank.aktiv = a.zustand; return null; }
window.__bank.gesendet = []; schreibtSenderSetzen((an) => { window.__bank.gesendet.push([Date.now(), an]); });
function Buehne() {
  const [liste, setListe] = useState(msgs);
  const [prof, setProf] = useState(profile);
  const [praes, setPraes] = useState(praesenz);
  window.__bank.praes = setPraes; window.__bank.praesenz = praesenz; window.__bank.sGet = sGet; window.__bank.KEY = NACHRICHTEN_KEY;
  // Neue Nachricht « vom Server » : in den Speicher (MEM) UND in die Anzeige.
  window.__bank.neu = async (n) => { const l = [...window.__bank.liste, n]; window.__bank.liste = l; await sSet(NACHRICHTEN_KEY, l); setListe(l); };
  window.__bank.liste = liste;
  return (
    <Profiler id="fenster" onRender={onRender}><Aktiv />
      <DispoTeamPanel ich={ICH} dispoProfiles={prof} dispoMsgs={liste} praesenz={praes} start={szene === "liste" || szene === "status" ? "" : BEN.email}
        onListe={setListe} konten={null} toast={() => {}} setDispoProfiles={(v) => { setProf(v); return true; }} />
    </Profiler>
  );
}
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
await sSet(NACHRICHTEN_KEY, msgs);   // der Speicher hält, was das Fenster zeigt (gelesen, Reaktion : über den Unterschied)
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
