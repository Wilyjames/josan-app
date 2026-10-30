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
import { MA_REITER, schaleFuer, heuteKarteLesen } from "./maSchale.js";   // MSK.A : die Leseseite der Heute-Karte, im selben Chunk

const ladeApp = () => import("../legacy/App.jsx");
const App = faul(ladeApp);

const S = {
  kopf: { display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", fontWeight: 600, fontFamily: "var(--jf)" },
  nav: { display: "flex", overflowX: "auto", gap: 4, padding: "0 8px", borderBottom: `1px solid ${C.line}`, fontFamily: "var(--jf)" },
  knopf: { flex: "0 0 auto", padding: "10px 12px", border: 0, background: "none", font: "inherit", fontSize: "var(--fs-lg)", color: C.ink, cursor: "pointer" },
  an: { borderBottom: `2px solid ${C.prim}`, color: C.primDeep },
  // MSK.A : « Heute » und die nächste Schicht. Inline, ohne neue Klasse —
  // `design.klassen-existieren` bleibt damit unberührt.
  karte: { padding: "16px", fontFamily: "var(--jf)", color: C.ink },
  kTitel: { fontSize: "var(--fs-sm)", opacity: 0.7, marginBottom: 4 },
  kOrt: { fontWeight: 600, fontSize: "var(--fs-lg)" },
  kZeit: { fontVariantNumeric: "tabular-nums" },
  kNaechste: { marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.line}` },
};

// MSK.A — der heutige Tag, hier gerechnet : diese Datei darf nichts aus
// `src/` importieren (sonst käme der Chunk `geteilt` nach, F4). Dieselbe
// Rechnung wie `lib/dates.js#isoDay`, auf der Uhr des Telefons (MSP.2 : die
// Telefone stehen auf deutscher Zeit).
const heuteIso = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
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
  // MSK.A : nur auf « Heute », nur die Karte DIESES Kontos von HEUTE.
  const karte = jetzt === "heute" ? heuteKarteLesen({ konto: account && account.id, heute: heuteIso() }) : null;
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
      {karte ? (
        <div style={S.karte} data-testid="ma-schlank-heute">
          <div style={S.kTitel}>{tt("Heute")}</div>
          {karte.heute ? (
            <div data-testid="ma-schlank-heute-zeile">
              <div style={S.kOrt}>{karte.heute.ort}</div>
              {karte.heute.zeit ? <div style={S.kZeit}>{karte.heute.zeit}</div> : null}
            </div>
          ) : <div>{tt("Heute kein Einsatz.")}</div>}
          {karte.naechste ? (
            <div style={S.kNaechste} data-testid="ma-schlank-naechste">
              <div style={S.kTitel}>{tt("Nächste Schicht")}</div>
              <div style={S.kOrt}>{karte.naechste.ort}</div>
              <div style={S.kZeit}>{karte.naechste.tag}{karte.naechste.zeit ? " · " + karte.naechste.zeit : ""}</div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
