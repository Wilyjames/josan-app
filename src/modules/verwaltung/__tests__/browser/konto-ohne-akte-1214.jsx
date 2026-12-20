// ============================================================
//  Z1 · concept #253 (14.12.2026) — SCÈNE : « Mein Regelkreis » complet (Administrator, Verwaltung) avec la mesure
//  « Konto ohne Personalakte ». DONNÉES INVENTÉES, aucun réseau. ?p=master|verwaltung · ?an=1|0 · ?dark=1
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { ProfilZieleVollAnsicht } from "../../../zwillingRegler/leitstand/ProfilZieleVoll.jsx";
import { profilZieleVoll } from "../../../zwillingRegler/leitstand/ziele.js";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "zwilling:leitstand_voll_1213": "an", ...(q.get("an") === "0" ? {} : { "concept:konto_ohne_akte_1214": "an" }) };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const MITARBEITER = [{ id: "ma-1", name: "Person Eins (erfunden)", email: "eins@beispiel.invalid", aktiv: true }];
const KONTEN = [
  { id: "k-1", email: "eins@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: "ma-1", last_sign_in_at: "2026-12-01T08:00:00Z" },
  { id: "k-2", email: "zwei@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: null, last_sign_in_at: "2026-12-03T08:00:00Z" },
  { id: "k-3", email: "drei@beispiel.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: "ma-weg", last_sign_in_at: null },
  { id: "k-4", email: "probe@josan-test.invalid", role: "mitarbeiter", aktiv: true, mitarbeiter_id: null, last_sign_in_at: null },
];
const p = q.get("p") === "verwaltung" ? "verwaltung" : "master";
const aufgaben = p === "master" ? [{ id: "d1", regel: "dokument_auffaelligkeit", text: "Dublette im Datencenter", stand: "2026-12-11", aktion: { view: "datencenter" } }] : [];
const r = profilZieleVoll(p, { gelesen: true, aufgaben, stumm: [] }, { heute: "2026-12-14", quellen: { konto_akte: { konten: KONTEN, mitarbeiter: MITARBEITER, heute: "2026-12-14" }, diagnose: [], schalter_fiche: { readFrom: {}, index: { keys: {} } } } });

createRoot(document.getElementById("root")).render(<div className="app-bg" style={{ minHeight: "100vh" }}><div style={{ maxWidth: "70rem", margin: "0 auto", padding: "1rem" }}><ProfilZieleVollAnsicht drole={p} r={r} onGehZu={() => {}} /></div></div>);
