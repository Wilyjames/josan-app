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
import { MA_REITER, schaleFuer } from "./maSchale.js";

const ladeApp = () => import("../legacy/App.jsx");
const App = faul(ladeApp);

const S = {
  kopf: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", fontWeight: 600, fontFamily: "var(--jf)" },
  // W2-k · 36-10 (Audit 30.10.) : dieselbe Lage wie die Leiste der App (styles.js l.804-806 : unten fest, 7 gleiche
  // Knöpfe, Symbol über Wort, ≤ 520 px) — kein waagrechtes Rollen, kein abgeschnittenes « Profil », ≥ 48 px hoch,
  // und kein Sprung, wenn die App übernimmt. Das Symbol ist ein leerer Platz gleicher Größe (die Symbole wohnen in App.jsx).
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 520, display: "flex",
    background: "rgba(255,255,255,.92)", borderTop: `1px solid ${C.line}`, zIndex: 30, paddingBottom: "env(safe-area-inset-bottom)", fontFamily: "var(--jf)" },
  knopf: { flex: "1 1 0", minWidth: 0, minHeight: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "9px 0 8px",
    border: 0, background: "none", font: "inherit", fontSize: 11, fontWeight: 800, color: C.slate, cursor: "pointer", overflow: "hidden" },
  symbol: { width: 22, height: 22, flex: "0 0 auto" },
  wort: { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  an: { color: C.primDeep },
  // VEREINIGUNG beim Nachzug auf e3a055abb (K4-RETTUNG-BAU, Auftrag 6531623638) :
  // nav/knopf/an sind auf beiden Seiten dieselben Schluessel, und ihre Ersetzung
  // IST die beurteilte Aenderung dieses Zweigs (W2-k 36-10, zwei GRUEN) - also gilt
  // seine Fassung. Vom Train kommt ein NEUER Schluessel hinzu, den der Zweig nicht
  // kennt; er bleibt unveraendert stehen, damit die Schale weiter sagt, dass sie laedt.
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
    try { if (typeof window !== "undefined" && window.history) window.history.pushState(null, "", "/ma/" + id); } catch { /* Adresse gesperrt : App öffnet « heute » */ }
    setVoll(true);
  };
  const jetzt = (typeof window !== "undefined" && /^\/ma\/([a-z]+)/.exec(window.location.pathname || "")?.[1]) || "heute";
  const name = (account && (account.name || account.anzeigename)) || "";
  return (
    <div className="ma-schlank" data-anker="ma-schlank">
      <header style={S.kopf}><span>JOSAN</span>{name ? <span style={{ fontWeight: 400 }}>{name}</span> : null}</header>
      <nav className="tabbar" data-anker="ma-tabbar" style={S.nav}>
        {MA_REITER.map(([id, wort]) => (
          <button key={id} type="button" data-anker={"ma-tab-" + id} className={jetzt === id ? "on" : ""}
            style={jetzt === id ? { ...S.knopf, ...S.an } : S.knopf} onClick={() => waehlen(id)}><span aria-hidden="true" style={S.symbol} /><span style={S.wort}>{tt(wort)}</span></button>
        ))}
      </nav>
      <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geladen …")}</p>
    </div>
  );
}
