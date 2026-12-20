// ============================================================
//  V2 · LIBELLÉ « BEDINGUNGEN » (concept 10.2 ; audit QUELLEN L4) — la ligne « N Std. nach Ursache · … » au-dessus de la
//  liste des conditions de la Lage, et « Betroffene Schichten » : la réconciliation (heures par cause, Schichten touchées,
//  total distinct ou « Überschneidungen noch offen »). Clé concept:v2_bedingungen_libell_1218 AUS → null (octet).
//  Monté par zwillingRegler/leitstand/Leitstand.jsx (ligne « Bedingungen » complétée, arbitrage COORD 21:55), seul fichier
//  qui tient `bed` : la V2 ne peut pas le recalculer (stundenKette.js tire la paie). Rien n'est écrit ni envoyé.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { LibellZeile } from "../libellen/LibellZeile.jsx";
import { bedingungenLibell } from "./modell.js";
import { bedingungenLibellAn } from "./schalter.js";

const de = (x) => Number(x).toLocaleString("de-DE", { maximumFractionDigits: 1 });

export function BedingungenLibell({ bed }) {
  const [auf, setAuf] = useState(false);
  const l = bedingungenLibell(bed);
  return (
    <div data-v2-bedingungen-libell="" data-ton={l.ton}>
      <LibellZeile libell={l} onAktion={l.aktion ? () => setAuf(!auf) : null} ort="bedingungen" />
      {auf && l.ursachen.length ? (
        <div className="v2e" data-v2-bedingungen-abgleich="">
          <ul className="v2e-stapel" style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {l.ursachen.map((u) => (
              <li key={u.key} data-ursache={u.key}>
                <b>{tt(u.label)}</b> · {de(u.stunden)} {tt("Std.")}{u.schichten != null ? ` · ${u.schichten} ${tt(u.schichten === 1 ? "Schicht" : "Schichten")}` : ""}
              </li>
            ))}
          </ul>
          <p className="v2e-leise">{tt(l.verschieden != null
            ? `Zusammen ${de(l.gesamt)} Std. nach Ursache, davon ${de(l.verschieden)} Std. in verschiedenen Schichten.`
            : "Eine Schicht kann mehreren Ursachen zugeordnet sein: die Summe ohne Überschneidung ist noch nicht ermittelt.")}</p>
        </div>
      ) : null}
    </div>
  );
}

/** Une ligne dans l'hôte : clé AUS → null. */
export function bedingungenLibellDazu(bed, { an = bedingungenLibellAn } = {}) {
  if (!an()) return null;
  return <BedingungenLibell bed={bed} />;
}
