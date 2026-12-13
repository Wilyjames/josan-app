/* eslint-disable react-refresh/only-export-components -- scène de banc, jamais servie en HMR */
// ============================================================
//  N3 · reste Q2 (13.12.2026), point 1 — SCÈNE « une cloche par sujet et par jour ».
//  Le VRAI NotificationCenter dans le panneau de la cloche, sous la VRAIE feuille de l'app, mode démo (aucun réseau).
//  DONNÉES INVENTÉES (« Testkraft … », plaques « XX-… »). ?dark=1 · ?aus=1 (clé n3:q2_reste_1213 éteinte : hier) ·
//  ?auf=1 (le premier paquet est déplié après le rendu, par un vrai clic) · ?oben=1 (le corps du panneau reste en haut).
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { zaehleUngelesen } from "../../logic.js";
import { buendelAn, zaehleBuendel } from "../../tagesBuendel1213.js";
import NotificationCenter from "../../components/NotificationCenter.jsx";

const q = new URLSearchParams(location.search);
setDemo(true);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = q.get("aus") === "1" ? {} : { "n3:q2_reste_1213": "an" };
schalterLeserSetzen(() => karte); _readFromFuerBank(karte);
const s = document.createElement("style"); s.textContent = css; document.head.appendChild(s);

const jetzt = Date.now(); const vor = (min) => new Date(jetzt - min * 60000).toISOString();
const G = (id, typ, prioritaet, titel, text, min, extra = {}) => ({ id, quelle_id: id, an: "dispo:einsatzleiter", typ, prioritaet, titel, text, ziel: { view: "plan" }, created_at: vor(min), gelesen_am: null, ...extra });
const LISTE = [
  ...[1, 2, 3, 4, 5].map((i) => G("best:" + i, "bestaetigung_offen", "wichtig", "Bestätigung offen", `Testkraft ${i} hat die Schicht am Montag (Bf Beispielstadt, Gleis ${i}) noch nicht bestätigt.`, 4 + i * 9, i === 3 ? { gelesen_am: vor(2) } : {})),
  G("krit:1", "schicht_kritisch", "kritisch", "Schicht kritisch unbesetzt", "Morgen 05:30 · Bf Beispielstadt — Sakra fehlt, Sperrpause beginnt in 17 Stunden.", 12, { deadline: new Date(jetzt + 17 * 3600000).toISOString() }),
  G("krit:2", "schicht_kritisch", "kritisch", "Schicht kritisch unbesetzt", "Morgen 13:00 · Bf Musterdorf — HFE fehlt.", 25),
  ...[1, 2, 3].map((i) => G("tank:" + i, "tankbeleg_fehlt", "wichtig", "Tankbeleg fehlt", `XX-AB ${100 + i} · Kombi — Tankung ohne Beleg.`, 24 * 60 + i * 30)),
  G("krank:1", "antrag_krank", "wichtig", "Neue Krankmeldung", "Testkraft 8 · ab heute, 3 Tage.", 41),
  ...[1, 2, 3, 4].map((i) => G("mitt:" + i, "nachricht", "info", "Neue Mitteilung", `Rückmeldung aus dem Fahrdienst · Nachricht ${i} von Testkraft ${10 + i}.`, 6 + i * 13)),
  ...[1, 2].map((i) => G("rech:" + i, "rechnung", "info", "Rechnung bezahlt", `Rechnung RE-2026-0${40 + i} ist beglichen.`, 26 * 60 + i * 20, { gelesen_am: vor(20 * 60) })),
];
const anzahl = buendelAn() ? zaehleBuendel(LISTE) : zaehleUngelesen(LISTE);   // la pastille, comme NotificationBell.jsx:14/65

const GLOCKE = (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></svg>);
function Buehne() {
  return (
    <div style={{ minHeight: "100vh", background: "var(--grund)" }}>
      <header className="mainbar"><b style={{ color: "var(--tinte)" }}>Disposition</b><span style={{ flex: 1 }} />
        <div className="nbell-wrap" data-anker="schale-glocke">
          <button className={"nbell" + (anzahl > 0 ? " has" : "")} aria-label={"Benachrichtigungen" + (anzahl ? ` (${anzahl})` : "")} aria-expanded="true">
            {GLOCKE}{anzahl > 0 && <i className="nbell-badge">{anzahl > 99 ? "99+" : anzahl}</i>}
          </button>
          <div className="nbell-panel" data-anker="schale-glocke-panel">
            <NotificationCenter list={LISTE} laedt={false} onOeffnen={() => {}} onAktion={() => {}} onAlleGelesen={() => {}} onClose={() => {}} toast={() => {}} />
          </div>
        </div>
      </header>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<Buehne />);
// le corps du panneau défile jusqu'au premier paquet (?oben=1 : il reste en haut) ; ?auf=1 : le paquet est déplié par un vrai clic
const scrollen = () => { const b = document.querySelector(".nc-body"), z = document.querySelector(".nc-bd"); if (b && z && q.get("oben") !== "1") b.scrollTop = z.offsetTop - b.offsetTop - 34; };
setTimeout(() => {
  if (q.get("auf") === "1") { const k = document.querySelector(".nc-bd-kopf"); if (k) k.click(); }
  setTimeout(() => { scrollen(); window.__fertig = true; }, 120);
}, 250);
