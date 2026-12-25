// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — DER SCHLANKE MA-EINSTIEG (Schalter `ma_schlank`, lib/maSchlank.js ; Weiche in AuthGate, EXT-27).
//  Er lädt die volle App und hält davor das Startbild, bis sie etwas zu zeigen hat.
//
//  25.12.2026 (Ordre du Chef) : pendant le démarrage, aucun message, aucune liste ; seulement le logo et « wird geladen ».
//  La coque d'avant (nom, onglets, « Heute », « Nächste Schicht », « Wird geladen … » sur fond clair) passait entre le logo et l'app :
//  elle n'est plus rendue. Le logo reste à sa place du premier trait jusqu'à l'app écrite ; l'app n'est montée qu'une fois.
//
//  IMPORTE NUR AUS DEM START-CHUNK (react, FaulerBildschirm, StartBild, LadeWache), ./BildSchale.jsx und ./maSchale.js : jedes weitere Modul aus src/
//  landet in `geteilt` und zöge 1,2 MB nach. Bank : src/__tests__/r355-ma-schlank-einstieg.test.js
// ============================================================
import { useEffect, useRef, useState } from "react";
import { faul } from "../components/FaulerBildschirm.jsx";
import LadeWache from "../components/LadeWache.jsx";
import StartBild from "../components/StartBild.jsx";
import BildSchale from "./BildSchale.jsx";
import { schaleFuer, appHatEtwas, bildZuerstAn, nachDemBild, heuteKarteLesen, SCHALE_HOECHSTENS_MS } from "./maSchale.js";

const warte = (p) => <LadeWache sofort={!!(p && p.gescheitert)}><StartBild /></LadeWache>;
const App = faul(() => import("../legacy/App.jsx"), { warte });
const DAVOR = { position: "fixed", inset: 0, zIndex: 8900, overflow: "hidden", pointerEvents: "none" };   // le bouton de LadeWache (8950) passe devant
const DAVOR_SCHICHT = { ...DAVOR, overflow: "auto", pointerEvents: "auto" };

const p2 = (n) => String(n).padStart(2, "0");
/** MA-TELEFON 25.12 (clé perf:ma_erstes_bild_1225, AUS : null) — SA Schicht d'aujourd'hui, gardée sur ce téléphone : le premier écran de l'app la montre
 *  tout de suite, l'app se dessine derrière. Sinon null, et le logo reste seul jusqu'à l'app. */
const schichtHier = (konto, d = new Date()) => { const k = bildZuerstAn() ? heuteKarteLesen({ konto, heute: `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`, uhr: `${p2(d.getHours())}:${p2(d.getMinutes())}` }) : null; return k && k.heute ? k : null; };

export default function MaSchlank(props) {
  // K3-MA : unbekannte Route, ?Suche oder #Anker (Deep-Link), zusätzliche Rolle → gleich die App.
  const [davor, setDavor] = useState(() => schaleFuer(props.account, typeof window !== "undefined" ? window.location : null));
  const bild = useRef(null);
  const [karte] = useState(() => (davor ? schichtHier(props.account.id) : null)), [los, setLos] = useState(!karte);
  useEffect(() => { if (!los) nachDemBild(() => setLos(true)); }, [los]);
  useEffect(() => {
    if (!davor) return undefined;
    let da = null, uhr = null, aus = false;
    App.vorladen().catch(() => {}).then(() => { if (aus) return; da = Date.now(); uhr = setInterval(() => { if (Date.now() - da >= SCHALE_HOECHSTENS_MS || appHatEtwas(bild.current)) setDavor(false); }, 80); });
    return () => { aus = true; clearInterval(uhr); };
  }, [davor]);
  // La même place pour l'app, avant et après : elle n'est jamais remontée.
  return <>{davor ? <div ref={bild} style={karte ? DAVOR_SCHICHT : DAVOR} data-anker="ma-schlank">{karte ? <BildSchale account={props.account} karte={karte} appDa={los} /> : <StartBild />}</div> : null}{los ? <App {...props} /> : null}</>;
}
