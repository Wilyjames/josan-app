/* eslint-disable react-refresh/only-export-components -- scène de banc (point d'entrée), jamais rechargée à chaud */
// ============================================================
//  Z1 HOTFIX 5 (13.12) — SCÈNE « Konten prüfen » (banc konten-hotfix-1213-browser, captures).
//  Le VRAI composant (KontenPruefung) et la VRAIE règle (kontenPruefung) sous la VRAIE feuille de l'app, dans un cadre
//  de la section Stammdaten › Mitarbeiter. DONNÉES INVENTÉES (répartition agrégée de prod), aucun réseau.
//  Les gestes changent la liste locale comme le ferait la relecture après la RPC. ?dark=1 : sombre.
// ============================================================
import { createRoot } from "react-dom/client";
import { useMemo, useState } from "react";
import { css } from "../../../../styles.js";
import KontenPruefung from "../../KontenPruefung.jsx";
import { kontenPruefung } from "../../kontenHotfix1213.js";
import { welt, HEUTE } from "../konten-hotfix-1213-faelle.js";

const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const W = welt();

function Szene() {
  const [konten, setKonten] = useState(W.konten);
  const [log, setLog] = useState([]);
  const pr = useMemo(() => kontenPruefung({ konten, mitarbeiter: W.mitarbeiter, heute: HEUTE }), [konten]);
  return (
    <div style={{ padding: "24px clamp(16px, 3vw, 40px)", maxWidth: "100%", boxSizing: "border-box" }}>
      <h2 style={{ margin: "0 0 16px", color: "var(--tinte)", fontSize: "var(--fs-xl)" }}>Stammdaten · Mitarbeiter</h2>
      <KontenPruefung pruefung={pr} busyK="" sammelLauf={null}
        einladeStand={(m) => (m.email ? { st: "einladbar" } : { st: "ohne_mail", wort: "keine E-Mail" })}
        onVerknuepfen={async (a, m) => { setKonten((k) => k.map((p) => (p.id === a.id ? { ...p, mitarbeiter_id: m.id } : p))); setLog((l) => [...l, `verknuepft:${a.id}:${m.id}`]); return true; }}
        onDeaktivieren={async (a) => { setKonten((k) => k.map((p) => (p.id === a.id ? { ...p, aktiv: false } : p))); setLog((l) => [...l, `deaktiviert:${a.id}`]); }}
        onEinladen={(m) => setLog((l) => [...l, `eingeladen:${m.id}`])} />
      <pre id="log" hidden>{log.join("\n")}</pre>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<Szene />);
