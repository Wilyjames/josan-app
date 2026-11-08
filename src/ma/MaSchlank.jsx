// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — DER SCHLANKE MA-EINSTIEG (Schalter
//  `ma_schlank`, lib/maSchlank.js ; Weiche in AuthGate, EXT-27).
//
//  Befund (scripts/r355/ma-boot-bank.mjs, 390, CPU ×4, Slow 4G) : der
//  Mitarbeiter wartet kalt 14,4 s, davon 9,3 s auf den Chunk `geteilt`
//  (1,2 MB gz), den legacy/App.jsx statisch zieht.
//
//  Was dieser Einstieg tut : er zeigt SOFORT die sieben Reiter des
//  Mitarbeiters (dieselben IDs, Namen und Anker wie App.jsx l.19915) und
//  lädt im selben Augenblick die volle App nach. Inhalte zeigt er KEINE
//  eigenen : jeder Reiter und jede Aktion ist die volle App wie heute.
//    · Reiter gewählt → Adresse /ma/<reiter> (lib/navigation/adresse.js,
//      `maAdresseLesen`), dann App ; App öffnet genau diesen Reiter.
//    · App geladen → App übernimmt mit den vier Props, wie ohne Schalter.
//    · zusätzliche Rolle (droles) → sofort App, ohne Schale.
//    · K3-MA : unbekannte Route, ?Suche oder #Anker (Deep-Link) → sofort App.
//  Sichtbar ist damit nichts, was der Mitarbeiter nicht heute sieht : sein
//  Name und die Namen seiner Reiter. Keine Lesung, kein Recht.
//
//  IMPORTE NUR AUS DEM START-CHUNK (react, i18n, FaulerBildschirm, tokens) und
//  ./maSchale.js (nur hier importiert, bleibt im eigenen Chunk) : jedes
//  weitere Modul aus src/ landet in `geteilt` und zöge 1,2 MB nach.
//  Bank : src/__tests__/r355-ma-schlank-einstieg.test.js
// ============================================================
import { useEffect, useState } from "react";
import { tt } from "../i18n.js";
import { faul } from "../components/FaulerBildschirm.jsx";
import { C } from "../styles/tokens.js";
import { MA_REITER, MA_START_REITER, schaleFuer } from "./maSchale.js";

const ladeApp = () => import("../legacy/App.jsx");
const App = faul(ladeApp);

const S = {
  kopf: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", fontWeight: 600, fontFamily: "var(--jf)" },
  nav: { display: "flex", overflowX: "auto", gap: 4, padding: "0 8px", borderBottom: `1px solid ${C.line}`, fontFamily: "var(--jf)" },
  knopf: { flex: "0 0 auto", padding: "10px 12px", border: 0, background: "none", font: "inherit", fontSize: "var(--fs-lg)", color: C.ink, cursor: "pointer" },
  an: { borderBottom: `2px solid ${C.prim}`, color: C.primDeep },
  laedt: { margin: 0, padding: "12px 16px", color: C.muted, fontFamily: "var(--jf)" },   // 01-B12 : la coque dit qu'elle charge
};

export default function MaSchlank(props) {
  const { account } = props;
  const schale = schaleFuer(account, typeof window !== "undefined" ? window.location : null);   // K3-MA : unbekannte Route → App
  const [voll, setVoll] = useState(!schale);
  useEffect(() => {
    if (!schale) return undefined;
    let aus = false;
    ladeApp().then(() => { if (!aus) setVoll(true); }, () => { if (!aus) setVoll(true); });
    return () => { aus = true; };
  }, [schale]);

  if (voll) return <App {...props} />;

  const waehlen = (id) => {
    try { if (typeof window !== "undefined" && window.history) window.history.pushState(null, "", "/ma/" + id); } catch { /* Adresse gesperrt : App öffnet den Start-Reiter (plan) */ }
    setVoll(true);
  };
  const jetzt = (typeof window !== "undefined" && /^\/ma\/([a-z]+)/.exec(window.location.pathname || "")?.[1]) || MA_START_REITER;
  const name = (account && (account.name || account.anzeigename)) || "";
  return (
    <div className="ma-schlank" data-anker="ma-schlank">
      <header style={S.kopf}><span>JOSAN</span>{name ? <span style={{ fontWeight: 400 }}>{name}</span> : null}</header>
      <nav className="tabbar" data-anker="ma-tabbar" style={S.nav}>
        {MA_REITER.map(([id, wort]) => (
          <button key={id} type="button" data-anker={"ma-tab-" + id} className={jetzt === id ? "on" : ""}
            style={jetzt === id ? { ...S.knopf, ...S.an } : S.knopf} onClick={() => waehlen(id)}>{tt(wort)}</button>
        ))}
      </nav>
      <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geladen …")}</p>
    </div>
  );
}
