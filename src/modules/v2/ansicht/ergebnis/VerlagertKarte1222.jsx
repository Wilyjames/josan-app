// V2 · ÉCRANS · ergebnis/VerlagertKarte1222.jsx (C2-KONZEPT-RESTE, concept 1.3) — la carte « Verbessert oder nur verlagert? », tout en
// bas de la Ergebniskontrolle. Clé concept:v2_verlagert_echt_1222 (AUS : null, rien n'est lu). Lecture seule ; `lader` et `stand` : bancs.
import { useEffect, useState, useSyncExternalStore } from "react";
import { tt } from "../../../../i18n.js";
import { heuteIso } from "../../../../lib/dates.js";
import { appStand, appStandVersion } from "../../anschluss/appStand.js"; import { appStandLesend } from "../../anschluss/wocheSelbst1221.js";
import { appTorTeil } from "../../kern/appTor.js";
import { verlagertEcht, verlagertEchtAn } from "./verlagertEcht1222.js";

const WORT = { verbessert: "Verbessert", nur_verlagert: "Nur verlagert", nicht_verbessert: "Nicht verbessert", nicht_vergleichbar: "Nicht vergleichbar", nicht_gemessen: "Nicht gemessen" };
const ueberTor = async (p) => { const f = appTorTeil("v2Zufuhr"); const m = typeof f === "function" ? await f() : null; return m && typeof m.v2VerlagertLaden === "function" ? m.v2VerlagertLaden(p) : null; };

export function VerlagertBild({ r }) {
  return (
    <div className="v2e-karte v2e-eg-breit" data-block="verlagert" data-urteil={r.urteil}>
      <p className="v2e-ueber">{tt("Der Monat danach")}</p>
      <h3>{tt("Haben die Entscheidungen verbessert oder nur verlagert?")}</h3>
      <p className="v2e-satz" {...(r.gemessen ? {} : { "data-ton": "ungemessen" })}>{tt(WORT[r.urteil])}</p>
      <ul>{r.zeilen.map((z) => <li key={z}>{tt(z)}</li>)}</ul>
      <p className="v2e-leise">{tt(r.zeitraum)} · {tt("Problem: Schicht mit Problem, Ausfall oder unbesetztem Platz")}</p>
      <p className="v2e-leise">{tt("Vergleich zweier Zeiträume, kein Beleg für eine Wirkung.")}</p>
    </div>
  );
}

function Inhalt({ dossiers, stand, heute, lader }) {
  useSyncExternalStore(appStandLesend, appStandVersion, appStandVersion);
  const s = stand !== undefined ? stand : appStand(), weeks = (s && s.weeks) || null;
  const [zeilen, setZeilen] = useState(null);
  useEffect(() => {
    let da = true;
    if (!weeks) { setZeilen(null); return undefined; }
    lader({ weeks }).then((z) => { if (da) setZeilen(z || null); }, () => { if (da) setZeilen(null); });
    return () => { da = false; };
  }, [weeks, lader]);
  return <VerlagertBild r={verlagertEcht({ zeilen, dossiers, heute: heute || heuteIso() })} />;
}

/** `dossiers` : ceux que l'écran a déjà lus (null = non lus). */
export function verlagertDazu(dossiers, p = {}) {
  return verlagertEchtAn() ? <Inhalt dossiers={dossiers} stand={p.stand} heute={p.heute || ""} lader={p.lader || ueberTor} /> : null;
}
