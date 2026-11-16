/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  06.11.2026 · DISPO-TEAM TEIL 4 — die Bühne des Browser-Bancs
//  (dispoteam-modern-browser.test.js) : das ECHTE Fenster, mit ERFUNDENEN
//  Daten (example.test), ohne Netz. ?szene=… wählt das Bild, ?n=1000 die Last.
// ============================================================
import { Profiler, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../../data/queryClient.js";
import { css } from "../../../../styles.js";
import DispoTeamPanel from "../../components/DispoTeamPanel.jsx";
import { schreibtEmpfangen } from "../../praesenzSpeicher.js";
import { setDemo, sSet, sGet } from "../../../../lib/storage.js";
import { NACHRICHTEN_KEY } from "../../logic.js";
import { gruppeLaden } from "../../gruppeSpeicher.js";
import { GRUPPE_ID } from "../../gruppe.js";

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
profile.p1.status = { text: "Im Termin", emoji: "📅", bis: new Date(jetzt + (q.get("kurz") ? 30000 : 3600000)).toISOString() };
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
  // Sprachnachricht (Los dispoteam-audio) : eine erfundene Sekunde Stille.
  m("a9", BEN, IDA, "🎤 Sprachnachricht (0:42)", heute(9, 31), { art: "audio", readBy: [BEN.id, IDA.id],
    audio: { dateiId: "bank-audio-1", mime: "audio/wav", dauerMs: 42000, wellenform: Array.from({ length: 48 }, (_, i) => 0.15 + 0.7 * Math.abs(Math.sin(i / 3.1))) } }),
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
// 08.11.2026 · KOMM-DESIGN-9 (règle C du banc de temps) : ?bremse=30 — le MUTANT du banc ①. Chaque frappe coûte 30 ms de vrai travail
// DANS l'arbre mesuré (un composant sous le Profiler « fenster » qui se repeint à chaque touche) : le banc doit le voir et rougir.
const BREMSE = Number(q.get("bremse") || 0);
function Bremse({ ms }) {
  const [, setN] = useState(0);
  useEffect(() => { const f = () => setN((x) => x + 1); window.addEventListener("keydown", f, true); return () => window.removeEventListener("keydown", f, true); }, []);
  const t = performance.now(); while (performance.now() - t < ms) { /* travail réel pendant le rendu */ }
  return null;
}
if (szene === "schreibt") setTimeout(() => schreibtEmpfangen({ von: BEN.id, an: "k-ida" }), 50);

function Buehne() {
  const [liste, setListe] = useState(msgs);
  const [prof, setProf] = useState(profile);
  const [pr, setPr] = useState(praesenz);
  window.__bank.praesenz = setPr;
  // Neue Nachricht « vom Server » : in den Speicher (MEM) UND in die Anzeige.
  window.__bank.neu = async (n) => { const l = [...window.__bank.liste, n]; window.__bank.liste = l; await sSet(NACHRICHTEN_KEY, l); setListe(l); };
  window.__bank.liste = liste;
  window.__bank.lesen = () => sGet(NACHRICHTEN_KEY, []);
  return (
    <Profiler id="fenster" onRender={onRender}>
      {BREMSE > 0 && <Bremse ms={BREMSE} />}
      <DispoTeamPanel ich={ICH} dispoProfiles={prof} dispoMsgs={liste} praesenz={pr} start={szene === "liste" || szene === "status" ? "" : szene === "gruppe" || szene === "gruppe-info" ? GRUPPE_ID : BEN.email}
        onListe={setListe} konten={null} toast={() => {}} setDispoProfiles={(v) => { setProf(v); return true; }} />
    </Profiler>
  );
}
const s = document.createElement("style");
s.textContent = css;
document.head.appendChild(s);
await sSet(NACHRICHTEN_KEY, msgs);
// Eine Sekunde Stille als WAV (8 kHz, 8 bit) — das Audio der Bühne, im Speicher des Tabs.
{ const n = 8000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), t = (o, x) => [...x].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  t(0, "RIFF"); v.setUint32(4, 36 + n, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); t(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  let bin = ""; b.forEach((x) => { bin += String.fromCharCode(x); });
  await sSet("file:bank-audio-1", { name: "sprachnachricht.wav", type: "audio/wav", data: "data:audio/wav;base64," + btoa(bin) }); }
// Die Gruppe « Dispo » (erfunden) : Ben, Clara, Dora und Ida ; ein Faden von heute.
{ const v = (n, p, z, g) => ({ n, p, z, g });
  await sSet("demo:dispogruppe", { stumm: {}, reaktionen: [{ n: "g2", p: "k-0", e: "👍" }, { n: "g2", p: "k-1", e: "👍" }],
    nachrichten: [
      { id: "g1", von: "k-0", ts: heute(8, 2), inhalt: { text: "Morgen alle Teams um 7 Uhr an Tor 3." } },
      { id: "g2", von: "k-ida", ts: heute(8, 10), inhalt: { text: "Danke Ben, ich sage es der Frühschicht." } },
      { id: "g3", von: "k-1", ts: heute(8, 14), inhalt: { text: "Ich bringe die Schlüssel mit 🔑", zitat: { id: "g1", von: "k-0", name: "Ben Bauer", text: "Morgen alle Teams um 7 Uhr an Tor 3." } } },
      { id: "g4", von: "k-ida", ts: heute(9, 40), inhalt: { text: "Bitte bis Mittag die Stunden eintragen." } },
    ],
    vermerke: [v("g1", "k-0", heute(8, 2), heute(8, 2)), v("g1", "k-ida", heute(8, 3), heute(8, 9)), v("g1", "k-1", heute(8, 4), heute(8, 12)), v("g1", "k-2", heute(8, 5), null),
      v("g2", "k-ida", heute(8, 10), heute(8, 10)), v("g2", "k-0", heute(8, 11), heute(8, 12)), v("g2", "k-1", heute(8, 11), heute(8, 13)), v("g2", "k-2", heute(8, 20), heute(8, 21)),
      v("g3", "k-1", heute(8, 14), heute(8, 14)), v("g3", "k-ida", heute(8, 15), null), v("g3", "k-0", heute(8, 15), heute(8, 17)), v("g3", "k-2", heute(8, 30), heute(8, 31)),
      v("g4", "k-ida", heute(9, 40), heute(9, 40)), v("g4", "k-0", heute(9, 41), heute(9, 45)), v("g4", "k-1", heute(9, 42), null)] });
  await gruppeLaden(ICH, profile); }
// 06.11 (relecture finale m2, C5) : un message de groupe qui arrive, et MON vermerk « gelesen ».
window.__bank.gruppeNeu = async (id) => {
  const d = await sGet("demo:dispogruppe", null), jetzt = new Date().toISOString();
  await sSet("demo:dispogruppe", { ...d, nachrichten: [...d.nachrichten, { id, von: "k-0", ts: jetzt, inhalt: { text: "Ist jemand da?" } }],
    vermerke: [...d.vermerke, { n: id, p: "k-0", z: jetzt, g: jetzt }] });
  await gruppeLaden(ICH, profile);
};
window.__bank.gruppeGelesen = async (id) => { const d = await sGet("demo:dispogruppe", null); return !!(d && d.vermerke.some((x) => x.n === id && x.p === ICH.kontoId && x.g)); };
if (q.get("theme") === "dark") document.documentElement.setAttribute("data-theme", "dark");   // der Speicher hält, was das Fenster zeigt (gelesen, Reaktion : über den Unterschied)
createRoot(document.getElementById("root")).render(<QueryClientProvider client={queryClient}><Buehne /></QueryClientProvider>);
