// ============================================================
//  PROJEKTIERUNG · LE STRECKENBAND À L'ÉCRAN
//
//  Le schéma d'ensemble du chantier, fabriqué sans saisie à partir du plan lu
//  et du plan calculé (streckenband.js). L'écran l'affiche en SVG — dans une
//  image, pour qu'aucun texte venu d'un PDF lu ne devienne du balisage —, le
//  grossit, et le sort en PDF A3 paysage. Aucune option n'est gardée ici.
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { STRECKENBAND_TEXT, seitenZahl, streckenband } from "../streckenband.js";
import { streckenbandSvg } from "../streckenbandSvg.js";
import { streckenbandPdf } from "../streckenbandPdf.js";
import { ausgabeStatus } from "../dossier.js";

const STUFEN = [0.75, 1, 1.5, 2, 3];
const hinweisWort = (h) => { const v = STRECKENBAND_TEXT[h.code]; return typeof v === "function" ? v(h) : v || h.code; };

export function StreckenbandAbschnitt({ dossier, plan, modell, optionen, haus, toast }) {
  const [stufe, setStufe] = useState(1);
  const [laeuft, setLaeuft] = useState(false);
  const o = optionen || {};
  // Le tampon « ENTWURF » suit l'état de ce qui sort (ausgabeStatus.js), pas l'état du dossier.
  const status = useMemo(() => (dossier ? ausgabeStatus(dossier, { haus }) : undefined), [dossier, haus]);
  const absteigend = o.planKmAbsteigend === true;
  const kettenBeginnKm = (o.aufbau || {}).kettenBeginnKm;
  const band = useMemo(() => (modell && plan ? streckenband(modell, plan, { planKmAbsteigend: absteigend, zentraleKm: o.zentraleKm, kettenBeginnKm, status }) : null), [modell, plan, absteigend, o.zentraleKm, kettenBeginnKm, status]);
  const bild = useMemo(() => (band && !band.fehler ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(streckenbandSvg(band, { titel: tt("Streckenband") }))}` : null), [band]);
  if (!band) return null;
  const seiten = band.fehler ? 0 : seitenZahl(modell, o);
  const zoom = STUFEN[stufe];

  async function pdfOeffnen() {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const { bytes } = await streckenbandPdf(pdfLib, modell, plan, { planKmAbsteigend: absteigend, zentraleKm: o.zentraleKm, kettenBeginnKm, status });
      if (!bytes) throw new Error("streckenband");
      pdfZeigen(bytes, "Streckenband.pdf");   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
    } catch { if (toast) toast(tt("Das Streckenband konnte nicht erzeugt werden.")); } finally { setLaeuft(false); }
  }

  return (
    <section className="sec" data-anker="projektierung-streckenband">
      <div className="sec-h"><span className="sec-n">🛤️</span><span className="sec-t">{tt("STRECKENBAND")}</span>
        <div className="sec-act no-print">
          {bild && <>
            <button className="btn-ghost" data-anker="projektierung-streckenband-kleiner" disabled={stufe === 0} onClick={() => setStufe(Math.max(0, stufe - 1))} aria-label={tt("Verkleinern")}>−</button>
            <span className="tnum" data-anker="projektierung-streckenband-zoom">{Math.round(zoom * 100)} %</span>
            <button className="btn-ghost" data-anker="projektierung-streckenband-groesser" disabled={stufe === STUFEN.length - 1} onClick={() => setStufe(Math.min(STUFEN.length - 1, stufe + 1))} aria-label={tt("Vergrößern")}>+</button>
            <button className="btn-dark" data-anker="projektierung-streckenband-pdf" disabled={laeuft} onClick={pdfOeffnen}>{tt("Streckenband als PDF (A3)")}{seiten > 1 ? ` (${seiten})` : ""}</button>
          </>}
        </div></div>
      <div className="sec-b">
        <div className="hint">{tt("Übersicht der ganzen Arbeitsstelle, ohne Eingabe aus dem Sicherungsplan und der Projektierung gezeichnet: Gleise, Arbeitsstelle, Warnbereich, Annäherungsstrecken, Einschaltpunkte, Warngeber, Posten, Feste Absperrung und Sh 2.")}</div>
        {band.fehler
          ? <div className="hint" data-anker="projektierung-streckenband-fehler">{tt(STRECKENBAND_TEXT.streckenband_km_fehlt)}</div>
          : <>
            {!band.skala.linear && <div className="hint" data-anker="projektierung-streckenband-massstab"><b>{tt("Nicht maßstäblich.")}</b>{" "}{tt("Die Annäherungsstrecken sind verkürzt gezeichnet (Achsbruch //). Maßgebend sind die eingetragenen Kilometer und Längen.")}</div>}
            <div className="table-scroll" data-anker="projektierung-streckenband-bild">
              <img src={bild} alt={tt("Streckenband der Arbeitsstelle")} width={Math.round(band.breite * zoom)} height={Math.round(band.hoehe * zoom)} />
            </div>
            {band.hinweise.filter((h) => h.code !== "streckenband_nicht_massstaeblich").map((h) => <div key={h.code} className="fns" data-anker={`projektierung-streckenband-hinweis-${h.code}`}>{tt(hinweisWort(h))}</div>)}
          </>}
      </div>
    </section>
  );
}

export default StreckenbandAbschnitt;
