// ============================================================
//  V2 · ANSCHLUSS · Fortschritt.jsx (plan 1217, V2-RACCORD LOT 7) — CONCEPT 16.4 À L'ÉCRAN : progression, interruption,
//  réponse partielle qualifiée. Sous la clé concept:v2_echte_daten_1217 (comme les écrans réels ; AUS : jamais monté).
//  Petite semaine (≤ SYNC_SCHWELLE Schichten) : calcul direct, comme au LOT 4 (mesuré sous 300 ms d'interaction).
//  Au-delà : Dossier 17.2, Vergleich et Krise attendent le calcul par étapes (rechnen.js), la main est rendue entre deux
//  étapes, la bande dit « n von m · … », « Abbrechen » arrête entre deux étapes et montre ce qui manque ; « Weiter
//  rechnen » reprend. Ce qui est calculé reste dans le cache partagé : rien n'est recalculé en revenant.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { V2Stil, NeuMarke } from "../ansicht/Teile.jsx";
import { lauf, abgeleitetDa, laufBereit } from "./echt.js";
import { laufWorkerAn } from "./laufHintergrund.js";   // PERF-LAUF (clé perf:lauf_worker_1218, AUS)
import { rechnenSchrittweise, neueAnfrage, fortschrittText } from "./rechnen.js";
import { QuellenBand, useAppStand, heuteIso } from "./QuellenBand.jsx"; import { quellenUnten } from "../ansicht/quellenUnten1221Punkt.js";   /* C2-QUELLEN-UNTEN : css:v2_quellen_unten_1221 (AUS : l'élément tel quel) */

export const SYNC_SCHWELLE = 40;

/** → { fertig, fortschritt, ende, abbrechen(), weiter() } */
export function useSchrittweise(stand, heute) {
  const l = laufWorkerAn() ? laufBereit(stand, { heute }) : lauf(stand, { heute });   // premier résultat exploitable (Lage), partagé ; PERF-LAUF AN : jamais calculé au rendu (null tant que le Worker compte)
  const fertig = !!l && (l.a.eingabe.bedarfe.length <= SYNC_SCHWELLE || (abgeleitetDa(l, "doppelt") && abgeleitetDa(l, "vergleich")));
  const [z, setZ] = useState({ p: null, ende: null, nr: 0 });
  const stopp = useRef(false);
  useEffect(() => {
    if (fertig) return undefined;
    stopp.current = false;
    let lebt = true;
    const anfrage = neueAnfrage();
    rechnenSchrittweise(stand, { heute, anfrage, abbruch: () => stopp.current, fortschritt: (p) => { if (lebt) setZ((x) => ({ ...x, p })); } })
      .then((e) => { if (lebt && e.status !== "veraltet") setZ((x) => ({ ...x, ende: e })); }, () => {});
    return () => { lebt = false; stopp.current = true; };
  }, [stand, heute, fertig, z.nr]);
  return { fertig, fortschritt: z.p, ende: z.ende, abbrechen: () => { stopp.current = true; }, weiter: () => setZ((x) => ({ p: null, ende: null, nr: x.nr + 1 })) };
}

export function RechnenBand({ s }) {
  const p = s.fortschritt;
  const ab = s.ende && s.ende.status === "abgebrochen";
  const anteil = p ? Math.round(p.anteil * 100) : 0;
  return (
    <div className="v2e-stapel" role="status" aria-live="polite" data-v2-rechnen={ab ? "abgebrochen" : "laeuft"} style={{ gap: ".5rem" }}>
      <p className="v2e-satz">{tt(ab ? s.ende.hinweis : p ? fortschrittText(p) : "Die Woche wird gerechnet …")}</p>
      {ab ? null : (
        <div aria-hidden="true" style={{ border: "1px solid currentColor", borderRadius: ".25rem", height: ".5rem", overflow: "hidden" }}>
          <div style={{ width: `${anteil}%`, height: "100%", background: "currentColor", opacity: 0.5 }} />
        </div>
      )}
      <div className="v2e-reihe">
        {ab
          ? <button type="button" className="v2e-knopf" data-klein="" data-v2-weiter="" onClick={s.weiter}>{tt("Weiter rechnen")}</button>
          : <button type="button" className="v2e-knopf" data-klein="" data-v2-abbrechen="" onClick={s.abbrechen}>{tt("Abbrechen")}</button>}
      </div>
      <p className="v2e-leise">{tt("Du kannst weiter navigieren: gerechnet wird zwischen deinen Schritten.")}</p>
    </div>
  );
}

/** Le cadre d'un écran long : le contenu quand le calcul est là, sinon la bande. */
export function MitFortschritt({ titel, anker, children }) {
  const stand = useAppStand();
  const s = useSchrittweise(stand, heuteIso());
  if (s.fertig) return children();
  return (
    <section className="v2e" aria-label={tt(titel)} data-anker={anker} data-echt="" data-v2-wartet="">
      <V2Stil />
      <div className="v2e-karte v2e-neu" data-held="">
        <NeuMarke />
        <p className="v2e-ueber">{tt(`${titel} · echte Woche`)}</p>
        {quellenUnten(<QuellenBand />)}
        <RechnenBand s={s} />
      </div>
    </section>
  );
}
