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
  // H6 · W2-k 36-10 (Audit 30.10.2026) — LA MÊME BARRE QUE L'APP, ET AUCUN SAUT QUAND ELLE PREND LA SUITE.
  // styles.js l.803-806 dit : « la barre d'onglets appartient au cadre de l'app — aucune grammaire de
  // module ne la redéfinit », et la coque porte bien className="tabbar". Mais la feuille styles.js NE SE
  // CHARGE QU'AVEC L'APP (son en-tête le dit) : pendant la coque, `.tabbar` n'existe pas encore, et ces
  // styles en ligne sont donc la SEULE barre que le salarié voit. Ils reprennent la géométrie de .tabbar
  // à l'identique (en bas, fixe, centrée, 520 px au plus, z-index 30, safe-area) au lieu d'une barre qui
  // roulait de côté, coupait « Profil » et tenait sous 48 px. Quand l'App arrive, .tabbar prend la suite
  // sans que rien bouge. Le symbole est une place VIDE de même taille (les symboles vivent dans App.jsx).
  // UN SEUL ÉCART, VOULU : le mot inactif garde C.slate, et non le C.slate2 de « .tabbar button ».
  // slate2 sur fond clair tient autour de 2,3:1 — je ne pose pas une coque sous le contraste. La
  // couleur de .tabbar elle-même appartient au couloir A11Y, pas à PERF : c'est donc la seule chose
  // qui peut encore bouger quand l'App prend la suite, et elle est dite ici. (Aucun code de couleur
  // en clair dans ce fichier : le banc r355-ma-schlank-einstieg ① l'interdit, et il a raison.)
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 520, display: "flex",
    background: "rgba(255,255,255,.92)", borderTop: `1px solid ${C.line}`, zIndex: 30, paddingBottom: "env(safe-area-inset-bottom)", fontFamily: "var(--jf)" },
  knopf: { flex: "1 1 0", minWidth: 0, minHeight: 48, display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "9px 0 8px",
    border: 0, background: "none", font: "inherit", fontSize: "var(--fs-xxs)", fontWeight: 800, color: C.slate, cursor: "pointer", overflow: "hidden" },
  symbol: { width: 22, height: 22, flex: "0 0 auto" },
  wort: { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  an: { color: C.prim },   // comme .tabbar button.on
  laedt: { margin: 0, padding: "12px 16px", color: C.muted, fontFamily: "var(--jf)" },   // 01-B12 : la coque dit qu'elle charge
};

export default function MaSchlank(props) {
  const { account } = props;
  const schale = schaleFuer(account, typeof window !== "undefined" ? window.location : null);   // K3-MA : unbekannte Route → App
  const [voll, setVoll] = useState(!schale);
  // H7 · K3 04-16 (constat du 30.10.2026) — UN TAP SUR UN ONGLET NE DOIT PAS VIDER L'ÉCRAN.
  // `waehlen` posait `setVoll(true)` au tap : la coque disparaissait aussitôt et
  // rendait <App/>, dont le code n'est pas forcément là — l'écran restait vide
  // jusqu'à ce qu'il arrive. On retient donc seulement l'onglet choisi : la coque
  // RESTE, l'onglet se marque, sa ligne d'état dit qu'il s'ouvre, et l'effet
  // ci-dessous passe à l'App dès que `ladeApp()` a rendu — pas plus tard qu'avant.
  const [gewaehlt, setGewaehlt] = useState(null);
  useEffect(() => {
    if (!schale) return undefined;
    let aus = false;
    ladeApp().then(() => { if (!aus) setVoll(true); }, () => { if (!aus) setVoll(true); });
    return () => { aus = true; };
  }, [schale]);

  if (voll) return <App {...props} />;

  const waehlen = (id) => {
    try { if (typeof window !== "undefined" && window.history) window.history.pushState(null, "", "/ma/" + id); } catch { /* Adresse gesperrt : App öffnet den Start-Reiter (plan) */ }
    setGewaehlt(id);   // 04-16 : l'App vient par l'effet, quand son code est là
  };
  const jetzt = gewaehlt || (typeof window !== "undefined" && /^\/ma\/([a-z]+)/.exec(window.location.pathname || "")?.[1]) || MA_START_REITER;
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
      {/* 04-16 : UNE SEULE ligne d'état est rendue — jamais deux régions aria-live,
          qui s'annonceraient l'une après l'autre. Les deux formes sont écrites en
          entier plutôt que par une variable, parce que le banc de 01-B12
          (src/__tests__/k3/ma-start-rest.test.js ③) cite le texte littéral
          « role="status" …>{tt("Wird geladen …")} » : son fait est intact, et je
          n'ai touché à aucune de ses assertions. */}
      {gewaehlt
        ? <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geöffnet …")}</p>
        : <p role="status" aria-live="polite" style={S.laedt}>{tt("Wird geladen …")}</p>}
    </div>
  );
}
