// ============================================================
//  PROJEKTIERUNG · LA FICHE D'INSTRUCTION D'UNE SCHICHT (écran)
//
//  On choisit une Schicht du Wochenplan qui cite ce Sicherungsplan ; l'écran
//  montre la fiche telle qu'elle sortira (mêmes blocs que le PDF,
//  einweisungBloecke) et la sort en PDF, pour cette Schicht ou pour toutes.
//  L'écran ne saisit rien et n'enregistre rien : la fiche est tirée du dossier.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { pdfZeigen } from "../ergebnis.js";   // MOBIL-B : la porte de sortie commune
import { einweisungBloecke, einweisungFuerSchicht, einweisungenFuerSchichten } from "../einweisung.js";
import { einweisungSeiten } from "../einweisungPdf.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

const schichtName = (s) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(s.datum || ""));
  return [m ? `${m[3]}.${m[2]}.${m[1]}` : tt("ohne Datum"), s.baustelle].filter(Boolean).join(" · ");
};

export function EinweisungAbschnitt({ dossier, plan, modell, haus, schichten, toast, firma }) {
  const [wahl, setWahl] = useState(0);
  const [laeuft, setLaeuft] = useState(false);
  const liste = Array.isArray(schichten) ? schichten : (schichten && Array.isArray(schichten.schichten) ? schichten.schichten : []);
  if (!dossier || !plan || !modell) return null;
  const sortiert = [...liste].sort((a, b) => String(a.datum || "").localeCompare(String(b.datum || "")));
  const schicht = sortiert[Math.min(wahl, sortiert.length - 1)] || null;
  const fiche = schicht ? einweisungFuerSchicht(dossier, plan, modell, schicht, { haus }) : null;
  const bloecke = fiche ? einweisungBloecke(fiche) : [];

  async function pdfOeffnen(alle) {
    setLaeuft(true);
    try {
      const pdfLib = await import("pdf-lib");
      const fiches = alle ? einweisungenFuerSchichten(dossier, plan, modell, sortiert, { haus }) : [fiche];
      const { bytes } = await einweisungSeiten(pdfLib, fiches, { firma: typeof firma === "string" ? firma : (firma && firma.name) || "" });
      pdfZeigen(bytes, alle ? "Einweisungen.pdf" : "Einweisung.pdf");   // MOBIL-B : la porte de sortie commune (lib/dateiAusgabe.js) — plus de window.open après un await
    } catch { if (toast) toast(tt("Die Einweisung konnte nicht erzeugt werden.")); } finally { setLaeuft(false); }
  }

  return (
    <div className="sec" data-anker="projektierung-einweisung">
      <div className="sec-h"><span className="sec-n">📋</span><span className="sec-t">{tt("EINWEISUNG ZUR SCHICHT")}</span>
        <div className="sec-act no-print">
          {fiche && <button className="btn-prim" data-anker="projektierung-einweisung-pdf" disabled={laeuft} onClick={() => pdfOeffnen(false)}>{tt("PDF dieser Schicht")}</button>}
          {sortiert.length > 1 && <button className="btn-ghost" data-anker="projektierung-einweisung-pdf-alle" disabled={laeuft} onClick={() => pdfOeffnen(true)}>{tt("PDF aller Schichten")} ({sortiert.length})</button>}
        </div></div>
      <div className="sec-b">
        {!sortiert.length && <div className="hint" data-anker="projektierung-einweisung-leer">{tt("Keine Schicht im Wochenplan nennt diesen Sicherungsplan. Die Einweisung entsteht je Schicht.")}</div>}
        {sortiert.length > 0 && (
          <div className="fgrid no-print">
            <label>{tt("Schicht")}
              <JosanWahl className="inp" data-anker="projektierung-einweisung-schicht" value={Math.min(wahl, sortiert.length - 1)} onChange={(ev) => setWahl(Number(ev.target.value))}>
                {sortiert.map((s, i) => <option key={`${s.wi}-${s.bi}-${s.tag}-${i}`} value={i}>{schichtName(s)}{s.imZeitraum === false ? ` — ${tt("außerhalb der Gültigkeit")}` : ""}</option>)}
              </JosanWahl></label>
          </div>
        )}
        {fiche && (
          <div data-anker="projektierung-einweisung-vorschau">
            <div className="hint">
              <span className={`kf-chip ${fiche.zustand.gueltig || (fiche.zustand.abgeschlossen && fiche.zustand.imZeitraum === true) ? "gruen" : "orange"}`} data-anker="projektierung-einweisung-stand">
                {fiche.zustand.gueltig ? tt("geprüft, Schicht in der Gültigkeit") : fiche.zustand.geprueft ? tt("geprüft, Schicht außerhalb der Gültigkeit")
                  : fiche.zustand.abgeschlossen ? (fiche.zustand.imZeitraum === true ? tt("Planung abgeschlossen, Schicht in der Gültigkeit") : tt("Planung abgeschlossen, Schicht außerhalb der Gültigkeit")) : tt("Entwurf, nicht geprüft")}
              </span>
            </div>
            {bloecke.map((b) => (
              <div key={b.id} data-anker={`projektierung-einweisung-${b.id}`}>
                <div className="fns"><b>{tt(b.titel)}</b></div>
                {b.warn
                  ? <div className="hint" role="alert">{b.zeilen.map((z, i) => <div key={i}><b>{tt(z.wert)}</b></div>)}</div>
                  : (
                    <div className="table-scroll"><table className="tbl"><tbody>
                      {b.zeilen.map((z, i) => (
                        <tr key={i}>
                          {z.label ? <th>{tt(z.label)}</th> : null}
                          <td colSpan={z.label ? 1 : 2}>{z.leer && !z.wert ? <span className="fns">{tt("von Hand einzutragen")}</span> : z.fett ? <b>{z.wert}</b> : z.wert}</td>
                        </tr>
                      ))}
                    </tbody></table></div>
                  )}
              </div>
            ))}
            <div data-anker="projektierung-einweisung-nachweis" className="fns">
              {tt("Unterweisungsnachweis")}: {fiche.unterweisung.zeilen.length} {tt("nummerierte Zeilen für Name, Funktion und Unterschrift (im PDF)")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default EinweisungAbschnitt;
