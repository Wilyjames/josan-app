// ============================================================
//  J2 · 13.12.2026 (tableau C l. 213) — SCÈNE : la page « Regler » du menu, onglet Übersicht, clé
//  zwilling:regler_eine_seite_1213 AN : « Profil einstellen » sous la matrice. Aucun réseau. DONNÉES INVENTÉES.
//  ?dark=1 · ?premium=1 (zwilling:regler_premium_1213) · ?drole=lohn (sans droit) · ?auf=1 (Träger et Vertretung ouverts)
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ReglerAnsicht } from "../../etape7/ReglerSeite.jsx";
import { eineSeiteToreSetzen } from "../../eineSeite/eineSeite.js";
import * as R from "../hotfix-regler-1213.welt.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:regler_1213": "an", "tagesbericht:design": "an", "zwilling:regler_eine_seite_1213": "an",
  ...(q.get("premium") === "1" ? { "zwilling:regler_premium_1213": "an" } : {}) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const LEITUNG = q.get("drole") !== "lohn";
const LESEN = R.lesen(LEITUNG, false);
const KONTEN = [["k1", "Konto Leitung"], ["k2", "Konto Einsatz A"], ["k3", "Konto Einsatz B"], ["k4", "Konto Fuhrpark"], ["k5", "Konto Verwaltung"]].map(([id, name]) => ({ id, name }));
eineSeiteToreSetzen({
  tLesen: async () => ({ darf_regeln: LEITUNG, konten: KONTEN, profile: R.PROFILE.map((p, i) => ({ profil: p,
    quelle: p === "fuhrpark" ? "ohne" : p === "master" ? "inhaberin" : "haupt", konten: p === "fuhrpark" ? [] : [KONTEN[i % KONTEN.length].id],
    gewaehlt: p === "master" ? [{ konto: "k1" }] : [] })) }),
  tSetzen: async (a) => ({ konten: a.konten }), vSetzen: async (a) => ({ vertretung: a.vertretung }),
});
const porten = { lesen: async () => LESEN, ziel: async (m) => R.detail(m), autonomieLesen: async () => ({ zeilen: [], darf_autonomie: LEITUNG }),
  vorschau: async () => ({}), speichern: async () => ({}), annehmen: async () => ({}), verwerfen: async () => ({}),
  fristSetzen: async () => ({}), sollSetzen: async () => ({}), autonomieSetzen: async () => ({}) };

createRoot(document.getElementById("root")).render(
  <div className="shell"><aside className="side no-print" aria-label="Menü (Attrappe)" /><main className="main"><div className="content">
    <ReglerAnsicht porten={porten} start={LESEN} tabStart="uebersicht" />
  </div></main></div>,
);
const klick = (sel) => { const el = document.querySelector(sel); if (el) el.click(); return !!el; };
setTimeout(() => {
  if (q.get("auf") === "1") {
    klick('[data-es-profil="einsatzleiter"]');
    setTimeout(() => { klick('[data-geste="es-traeger-waehlen"]'); klick('[data-geste="es-vertretung-waehlen"]'); }, 60);
    setTimeout(() => { klick('[data-es-konto="k3"]'); klick('[data-es-vertretung="teamleiter"]'); }, 160);
  }
  setTimeout(() => { document.querySelector('[data-anker="zwilling.regler.eine-seite"]')?.scrollIntoView(); window.__bereit = true; }, 500);
}, 800);
