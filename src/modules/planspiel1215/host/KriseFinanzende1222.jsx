// ============================================================
//  PLANSPIEL · KRISE · FINANZENDE (C2-KONZEPT, 22.12.2026, clé planspiel:krise_finanzende_1222, AUS : jamais chargé).
//  La partie 9 de « Krise durchspielen » : « Bis zum Ergebnis: Rechnung, Storno, Zahlung ». Le geste « Von allein abspielen
//  (bis Stufe 4) » lit le registre et le catalogue (host/kriseFinanzende1222.js#finanzendeLaden), puis montre les pas un à un :
//  ce qui est demandé (Stufe 4), ce qui est joué (plafond du catalogue, raison écrite), les Rechnungen concernées, l'Ergebnis.
//  Rien n'est écrit, rien n'est envoyé. Aucune liste déroulante.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { finanzende, finanzendeLaden, NICHT_GELESEN } from "./kriseFinanzende1222.js";

const heuteBerlin = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

export default function KriseFinanzende({ baustellen = [], rolle = null, laden = finanzendeLaden, heute = undefined, takt = 600 }) {
  const [r, setR] = useState(null);
  const [laeuft, setLaeuft] = useState(false);
  const [n, setN] = useState(0);
  const uhr = useRef(null);
  useEffect(() => () => { if (uhr.current) clearTimeout(uhr.current); }, []);
  const abspielen = () => {
    setLaeuft(true); setN(0);
    laden({ rolle }).then((q) => {
      let x;
      try { x = finanzende({ ...q, baustellen, heute: heute || heuteBerlin() }); } catch { x = { gelesen: false, grund: `${NICHT_GELESEN}: die Probe konnte nicht rechnen.` }; }
      setR(x);
      if (!x.gelesen) { setLaeuft(false); return; }
      const weiter = (i) => { setN(i); if (i >= x.schritte.length + 1) { setLaeuft(false); return; } uhr.current = setTimeout(() => weiter(i + 1), takt); };
      weiter(1);
    }, () => { setR({ gelesen: false, grund: `${NICHT_GELESEN}: Register oder Katalog nicht geladen.` }); setLaeuft(false); });
  };
  const S = r && r.gelesen ? r.schritte : [];
  return (
    <div className="pkk" data-krise-finanzende-1222="" style={{ marginTop: 0 }}>
      <h3>9 · Bis zum Ergebnis: Rechnung, Storno, Zahlung</h3>
      <p>Die Krise endet erst mit dem Geld: Rechnung zuordnen, verfolgen, Storno, Zahlungseingang. Jeder Schritt wird auf Stufe 4 verlangt und so hoch gespielt, wie der Katalog der App ihn erlaubt. Gelesen wird der Rechnungsausgang; nichts wird gebucht, nichts gesendet.</p>
      <div className="pkk-knoepfe">
        <button type="button" data-geste="krise-finanzende" onClick={abspielen} disabled={laeuft}>{laeuft ? "spielt …" : r ? "Noch einmal abspielen" : "Von allein abspielen (bis Stufe 4)"}</button>
      </div>
      <div aria-live="polite">
        {r && !r.gelesen ? <p data-nicht-gelesen="" data-finanzende="nicht-gelesen">{r.grund}</p> : null}
        {r && r.gelesen ? <p data-register-stand="">{`Rechnungsausgang gelesen (Stand ${r.registerStand}) · ${r.rechnungen.length} ${r.rechnungen.length === 1 ? "Rechnung" : "Rechnungen"} zu den Baustellen der Krise.`}</p> : null}
        {S.length ? (
          <ul data-finanzende-schritte={S.length}>
            {S.slice(0, n).map((s) => (
              <li key={s.key} data-schritt={s.key} data-stufe={s.wirksam == null ? "keine" : s.wirksam}>
                <b>{s.titel}</b>
                <span>{s.wirksam == null ? ` · ${s.stufeName}` : ` · verlangt Stufe ${s.gewuenscht}, gespielt Stufe ${s.wirksam} „${s.stufeName}“`}</span>
                <p>{`${s.wer}${s.grund ? ` Warum nicht höher: ${s.grund}` : ""}`}</p>
                <p data-betroffen="">{s.betroffen.length ? s.betroffen.join(" · ") : s.leer}</p>
              </li>
            ))}
          </ul>
        ) : null}
        {r && r.gelesen && n > S.length ? <p data-finanzende-ergebnis=""><b>{r.ergebnis}</b></p> : null}
      </div>
    </div>
  );
}
