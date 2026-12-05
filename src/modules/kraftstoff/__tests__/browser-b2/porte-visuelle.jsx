// ============================================================
//  M40-BV1 (04.12) · SCÈNE DE LA PORTE VISUELLE du lot B2 (ln-rechnung) — la marque « im Auftrag » d'un Tankbeleg
//  (correction nue B2 #8 : le jour de Berlin), sous la VRAIE feuille de l'app, dans la coque `.app-bg .shell`, et la
//  carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an).
//  Les lignes autour de la marque sont un support neutre (la carte du Leitstand n'est pas montée ici).
//  DONNÉES INVENTÉES, aucun réseau. ?s=marke   ?dark=1 : html[data-theme=dark].
//  Dépôt le 01.12.2026 à 00:30 de Berlin (= 30.11 23:30 UTC) : la marque doit dire « am 01.12.2026 » sur tout appareil.
// ============================================================
import { createRoot } from "react-dom/client";
import { css } from "../../../../styles.js";
import { setDemo } from "../../../../lib/storage.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { StellvertretendMarke } from "../../components/BelegStellvertretend.jsx";

const KARTE = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an", "kraftstoff:beleg_stellvertretend": "an" };
const q = new URLSearchParams(location.search);
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
setDemo(true); schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE);
try { localStorage.clear(); } catch { /* */ }
const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

const AM = "2026-11-30T23:30:00.000Z";
const BELEGE = [
  { titel: "Tankbeleg · Aral Musterstadt (erfunden) · 62,40 €", beleg: { stellvertretend: { rolle: "kraftstoff", eingang: "whatsapp", am: AM } } },
  { titel: "Tankbeleg · Shell Beispielweg (erfunden) · 48,10 €", beleg: { stellvertretend: { rolle: "geschaeftsfuehrung", eingang: "papier", am: AM, abweichung: true, abweichungGrund: "Betrag laut Kassenbon (erfunden)" }, ersetzteDateien: ["f-alt"] } },
  { titel: "Tankbeleg · Esso Probestraße (erfunden) · 55,00 €", beleg: { stellvertretend: { rolle: "kraftstoff", eingang: "email", am: AM, abgelehnt: true } } },
];
const s = q.get("s") || "marke";
const coque = (kind) => <div className="app-bg"><div className="shell"><aside className="side no-print" /><main className="main"><div className="content">{kind}</div></main></div></div>;
let inhalt = null;
if (s === "marke") inhalt = coque(<section className="sec" data-b2-szene="marke"><div className="sec-h"><span className="sec-t">Tankbelege (erfunden)</span></div>
  <div className="sec-b">{BELEGE.map((b) => <div key={b.titel} style={{ padding: "var(--sp-3) 0", borderBottom: "1px solid var(--linie)" }}><span style={{ fontWeight: "var(--fw-text)" }}>{b.titel}</span><StellvertretendMarke beleg={b.beleg} /></div>)}</div></section>);
createRoot(document.getElementById("root")).render(inhalt);
window.__bereit = true;
