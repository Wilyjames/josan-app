// ============================================================
//  28.10.2026 · EXT-06b · X1 — LES RÉGLAGES DU BUCHUNGSSTAPEL.
//
//  Le Buchungsstapel refuse de sortir sans Berater, Mandant, WJ-Beginn,
//  Sachkontenlänge et Kontenrahmen ; une écriture dont la catégorie n'a pas de
//  compte ne sort pas. Ce panneau est l'endroit où un humain les pose. Les
//  comptes SKR03/SKR04 sont une PROPOSITION qu'on reprend d'un clic et qu'on
//  corrige avec le Steuerberater — rien n'est posé d'office.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { datevKategorieWort } from "../kostenKategorien.js";
import { statistikRepository } from "../repository.js";
import { DATEV_KATEGORIEN, datevKopfFehlt, skrVorschlag } from "../../../lib/export/datevBuchungsstapel.js";
import "./statistikZieleStil.js";   // M3.css-cibles (12.11.2026, wagon W5b-cibles-modules) ; feuille posée dans <head> (MAX_ASSETS, train 37)

const LEER = { berater: "", mandant: "", wjBeginn: "01-01", sachkontenlaenge: 4, skr: "SKR03", konten: {} };
const label = (k) => datevKategorieWort(k, tt);

export default function DatevEinstellungen({ einstellungen, akteur, drole, darf = true, toast, eigene = [], offen, setOffen }) {
  const gespeichert = (einstellungen && einstellungen.datev) || null;
  const [d, setD] = useState({ ...LEER, ...(gespeichert || {}) });
  // Les réglages relus (après un enregistrement) remplacent le brouillon : dérivé au rendu, pas dans un effet.
  const [quelle, setQuelle] = useState(gespeichert);
  if (quelle !== gespeichert) { setQuelle(gespeichert); setD({ ...LEER, ...(gespeichert || {}) }); }
  const fehlt = datevKopfFehlt(d);
  // A6 23.12. : une dépense saisie avec son propre mot (« Material », « Sonstiges ») n'avait aucune ligne ici — on ne pouvait
  // donc pas lui donner de compte. Les mots rencontrés, et ceux déjà réglés, reçoivent la leur ; aucun compte n'est proposé.
  const kategorien = [...new Set([...DATEV_KATEGORIEN, ...eigene, ...Object.keys((gespeichert && gespeichert.konten) || {})])].filter((k) => k && k !== "—");
  const ohneKonto = kategorien.filter((k) => !(d.konten[k] && d.konten[k].konto && d.konten[k].gegenkonto));
  const feld = (name) => ({ value: d[name] ?? "", disabled: !darf,
    onChange: (e) => setD({ ...d, [name]: e.target.value }) });
  const konto = (k, seite) => ({ value: (d.konten[k] && d.konten[k][seite]) || "", disabled: !darf, inputMode: "numeric",
    onChange: (e) => setD({ ...d, konten: { ...d.konten, [k]: { ...(d.konten[k] || {}), [seite]: e.target.value } } }) });
  const vorschlag = () => setD({ ...d, konten: { ...skrVorschlag(d.skr), ...Object.fromEntries(
    Object.entries(d.konten).filter(([, v]) => v && v.konto && v.gegenkonto)) } });
  const speichern = async () => {
    try {
      await statistikRepository.datevEinstellungenSetzen({ datev: d, akteur, drole });
      toast && toast("✓ " + tt("DATEV-Einstellungen gespeichert"));
    } catch (e) { toast && toast((e && e.message) || tt("Speichern fehlgeschlagen"), "err"); }
  };
  return (
    <details open={!!offen} onToggle={(e) => setOffen && setOffen(e.currentTarget.open)}>
      <summary data-anker="statistik.datev-einstellungen">{tt("DATEV-Einstellungen (Buchungsstapel)")}
        {fehlt.length || ohneKonto.length ? " — " + tt("unvollständig") : " ✓"}</summary>
      <div className="hint">{tt("Ohne Berater-/Mandantennummer, WJ-Beginn, Sachkontenlänge und Kontenrahmen wird der Buchungsstapel nicht erstellt. Buchungen einer Kategorie ohne Konto bleiben draußen und werden beim Export genannt. Die SKR-Konten sind ein Vorschlag — mit dem Steuerberater abstimmen.")}</div>
      <div className="kf-lt-akt">
        <label>{tt("Beraternummer")} <input className="inp" inputMode="numeric" {...feld("berater")} /></label>
        <label>{tt("Mandantennummer")} <input className="inp" inputMode="numeric" {...feld("mandant")} /></label>
        <label>{tt("WJ-Beginn (MM-TT)")} <input className="inp" placeholder="01-01" {...feld("wjBeginn")} /></label>
        <label>{tt("Sachkontenlänge")} <input className="inp" inputMode="numeric" {...feld("sachkontenlaenge")} /></label>
        <label>{tt("Kontenrahmen")}
          <JosanWahl className="inp" data-anker="statistik.datev-kontenrahmen" {...feld("skr")}><option value="SKR03">SKR03</option><option value="SKR04">SKR04</option></JosanWahl>
        </label>
      </div>
      {fehlt.length > 0 && <div className="hint">{tt("Fehlt")}: {fehlt.join(" · ")}</div>}
      <table className="tbl">
        <thead><tr><th>{tt("Kategorie")}</th><th>{tt("Konto")}</th><th>{tt("Gegenkonto")}</th></tr></thead>
        <tbody>
          {kategorien.map((k) => (
            <tr key={k}><td>{label(k)}</td>
              <td><input className="inp" {...konto(k, "konto")} /></td>
              <td><input className="inp" {...konto(k, "gegenkonto")} /></td></tr>
          ))}
        </tbody>
      </table>
      {darf && (
        <div className="kf-lt-akt">
          <button className="btn" onClick={vorschlag}>{tt("Vorschlag")} {d.skr} {tt("für leere Kategorien")}</button>
          <button className="btn btn-p" onClick={speichern}>{tt("Speichern")}</button>
        </div>
      )}
    </details>
  );
}
