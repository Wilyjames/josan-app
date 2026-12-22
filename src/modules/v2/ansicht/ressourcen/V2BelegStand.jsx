// ============================================================
//  V2 · ÉCRANS · ressourcen/V2BelegStand.jsx (C3, 20.12.2026) — « Beleg · Stand » sous le Dossier réel (concept 4.2, N28).
//  Quatre étapes qui ne se sautent jamais : erhalten → Zuordnung bestätigt → Geprüft → Angenommen (dossier/belegStand.js).
//  Lecture seule : aucun bouton, aucune écriture. Source non lue → « nicht gelesen » (jamais 0, jamais une liste vide). Classes
//  v2e-* existantes, tailles en rem, aucun montant, aucun id à l'écran. Monté par nachweisHost.jsx (clé AUS : jamais chargé).
// ============================================================
import { useMemo } from "react";
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { useAppStand } from "../../anschluss/QuellenBand.jsx";
import { belegSicht, belegeAusStand } from "./belegSicht.js";
import { useBelegQuelle } from "./belegQuelle1222.js";   // K4 (planspiel:ville_uploads_1222) : les vraies pièces ; AUS : null, l'écran d'hier

export function V2BelegStand() {
  const stand = useAppStand();
  const Q = useBelegQuelle(stand && stand.weeks), da = belegeAusStand(stand) || Q.belege, s = useMemo(() => belegSicht(da), [da]);
  return (
    <section className="v2e" aria-label={tt("Beleg · Stand")} data-anker="v2.dossier.beleg" data-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt("Beleg und Einsatz")}</p>
        <h3>{tt("Beleg · Stand")}</h3>
        {s.gelesen ? (s.zeilen.length ? (
          <div className="v2e-stapel">{s.zeilen.map((z, i) => (
            <div key={i} className="v2e-stapel" data-beleg-stufe={z.stufe} style={{ gap: ".25rem" }}>
              <p><b>{tt(z.name)}</b> · {tt(z.text)}</p>
              <p className="v2e-leise">{z.stufen.map((x) => `${tt(x.text)}: ${x.erreicht ? tt("ja") : tt("offen")}`).join(" · ")}</p>
              {z.kandidaten ? <p className="v2e-leise">{z.kandidaten === 1 ? tt("1 möglicher Einsatz, nicht bestätigt") : `${z.kandidaten} ${tt("mögliche Einsätze, nicht bestätigt")}`}</p> : null}
            </div>))}</div>
        ) : <p className="v2e-leise" data-beleg-leer="">{tt("Keine Belege gelesen.")}</p>) : (
          Q.laedt ? <p className="v2e-leise" role="status">{tt("Belege werden gelesen …")}</p> : <p className="v2e-ng" data-nicht-gelesen="">{tt("Belege: nicht gelesen")}</p>
        )}
        {Q.rest.map((t) => <p key={t} className="v2e-leise" data-beleg-rest="">{t}</p>)}
        <p className="v2e-leise">{tt("Erhalten, Zuordnung, Prüfung und Annahme werden nie zusammengelegt. Josan ordnet nichts selbst zu.")}</p>
      </div>
    </section>
  );
}
