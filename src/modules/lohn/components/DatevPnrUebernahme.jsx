// ============================================================
//  05.11.2026 · « DATEV-PNr. übernehmen » (Stundenlöhne) — décision du
//  propriétaire : « oui remplis les numéros DATEV ».
//
//  Le Lohnmanager colle la liste « Name;PNr » des Abrechnungen DATEV ; la
//  table montre, ligne par ligne, la personne trouvée et ce qui se passerait.
//  Seules les lignes « eindeutig » sont cochées d'avance ; « würde
//  überschreiben » reste décochée ; une ligne sans personne unique ne peut
//  pas l'être. Rien n'est écrit avant « Übernehmen (n) » : alors les SEULES
//  lignes cochées passent par le chemin de la colonne « DATEV-PNr. » —
//  `datevPnrSpeichern`, `setStammdaten` (forme de setMa) et `journal`
//  (« datev_personalnr_geaendert », une trace par personne, acteur = la
//  session). Le bouton ne se montre qu'à qui écrit déjà ce champ : la
//  lohnSperre du schirm (`gesperrt`) et le droit `lohn.write` (datevPnrSperre).
// ============================================================
import { karten } from "../../gemeinsam/gleitTabelle1226.js"; import { useMemo, useState } from "react";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { tt } from "../../../i18n.js";
import { pnrVorschau, uebernahmeAusfuehren, uebernahmeSperre, STATUS } from "../datevPnrUebernahme.js";

const FARBE = {
  [STATUS.eindeutig]: "green", [STATUS.unveraendert]: "blue", [STATUS.ueberschreiben]: "amber",
  [STATUS.mehrdeutig]: "amber", [STATUS.doppeltListe]: "red", [STATUS.vergeben]: "red",
  [STATUS.ungueltig]: "red", [STATUS.nichtGefunden]: "red",
};
const ANKREUZBAR = [STATUS.eindeutig, STATUS.ueberschreiben, STATUS.unveraendert];

// `offenAnfang` / `textAnfang` : état initial (bancs et démo) — l'écran s'ouvre fermé et vide.
export default function DatevPnrUebernahme({ sd, setStammdaten, gesperrt = false, journal = null, drole, offenAnfang = false, textAnfang = "" }) {
  const sperre = uebernahmeSperre({ gesperrt, drole });
  const [offen, setOffen] = useState(offenAnfang);
  const [text, setText] = useState(textAnfang);
  const [wahl, setWahl] = useState({});
  const [haken, setHaken] = useState({});        // { [nr]: true|false } — Abweichung vom Vorschlag
  const [ergebnis, setErgebnis] = useState(null); const [fehler, setFehler] = useState("");
  const vorschau = useMemo(() => pnrVorschau(sd, text, { wahl }), [sd, text, wahl]);
  if (sperre) return null;
  const an = (z) => ANKREUZBAR.includes(z.status) && (haken[z.nr] ?? z.an);
  const zeilen = vorschau.map((z) => ({ ...z, an: an(z) }));
  const n = zeilen.filter((z) => z.an).length;
  const uebernehmen = () => {
    const r = uebernahmeAusfuehren({ sd, zeilen, gesperrt, drole, setStammdaten, journal });
    if (!r.fertig) { setErgebnis(r); setHaken({}); return; }
    setErgebnis(null); setFehler("");
    r.fertig.then((ok) => { if (ok) { setErgebnis(r); setHaken({}); } else setFehler(tt("Nicht gespeichert — der Server hat die Änderung nicht übernommen. Bitte neu laden und erneut versuchen.")); });
  };
  const zuruecksetzen = () => { setText(""); setWahl({}); setHaken({}); setErgebnis(null); };
  return (
    <div className="no-print" data-testid="pnr-uebernahme">
      <div className="kf-lt-akt">
        <button className="btn-ghost sm" data-testid="pnr-uebernahme-oeffnen" aria-expanded={offen}
          title={tt("DATEV-Personalnummern aus einer eingefügten DATEV-Liste Zeile für Zeile bestätigen")}
          onClick={() => setOffen((x) => !x)}>{offen ? tt("DATEV-PNr. übernehmen schließen") : tt("DATEV-PNr. übernehmen")}</button>
      </div>
      {offen && (
        <div className="card" data-testid="pnr-uebernahme-panel">
          <label className="fns">{tt("Liste aus DATEV einfügen — je Zeile „Name;PNr“ oder „PNr;Name“ (Tab, ; oder ,), Kopfzeile erlaubt")}
            <textarea className="inp ta" rows={5} value={text} data-testid="pnr-uebernahme-text"
              placeholder={"Nachname, Vorname;123"} onChange={(e) => { setText(e.target.value); setErgebnis(null); }} />
          </label>
          <div className="hint" role="note">{tt("Nichts wird geschrieben, bevor du „Übernehmen“ drückst — und dann nur die angekreuzten Zeilen. Zeilen ohne eindeutige Person werden nie übernommen.")}</div>
          {fehler && <div className="hint rot" role="alert" data-testid="pnr-uebernahme-fehler">{fehler}</div>}
          {zeilen.length > 0 && (
            <div className="table-scroll"><table className={"tbl" + karten(zeilen.length) + " loehne"} data-testid="pnr-uebernahme-tabelle">
              <thead><tr>
                <th className="no-print" aria-label={tt("Übernehmen")} />
                <th>{tt("Name in Datei")}</th><th>{tt("Person in JOSAN")}</th>
                <th className="r">{tt("PNr.")}</th><th>{tt("Status")}</th>
              </tr></thead>
              <tbody>{zeilen.map((z) => (
                <tr key={z.nr} data-status={z.status}>
                  <td data-lbl={tt("Übernehmen")}><input type="checkbox" checked={!!z.an} disabled={!ANKREUZBAR.includes(z.status)}
                    aria-label={tt("Zeile übernehmen") + ": " + z.name}
                    title={ANKREUZBAR.includes(z.status) ? tt("Zeile übernehmen") : tt("Ohne eindeutige Person und gültige PNr. nicht übernehmbar")}
                    onChange={(e) => setHaken((h) => ({ ...h, [z.nr]: e.target.checked }))} /></td>
                  <td data-lbl={tt("Name in Datei")}>{z.name || "—"}</td>
                  <td data-lbl={tt("Person in JOSAN")}>{z.kandidaten.length > 1 ? (
                    <JosanWahl className="inp w-text" value={wahl[z.nr] ?? ""} aria-label={tt("Person wählen") + ": " + z.name}
                      onChange={(e) => { const v = e.target.value; setWahl((w) => ({ ...w, [z.nr]: v })); setHaken((h) => { const x = { ...h }; delete x[z.nr]; return x; }); }}>
                      <option value="">{tt("— Person wählen —")}</option>
                      {z.kandidaten.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
                    </JosanWahl>
                  ) : (z.person || "—")}</td>
                  <td className="r mono" data-lbl={tt("PNr.")}>{z.pnr || "—"}</td>
                  <td data-lbl={tt("Status")}><span className={"wchip " + (FARBE[z.status] || "")}>{tt(z.status)}</span>
                    {z.status === STATUS.ueberschreiben && <span className="fns"> {tt("bisher")} {z.alt}</span>}
                    {(z.status === STATUS.vergeben || z.status === STATUS.doppeltListe) && z.mit && <span className="fns"> ({z.mit})</span>}</td>
                </tr>
              ))}</tbody>
            </table></div>
          )}
          <div className="kf-lt-akt">
            <button className="btn sm" data-testid="pnr-uebernahme-ok" disabled={!n}
              title={n ? tt("Die angekreuzten Zeilen in die Stammdaten übernehmen") : tt("Keine Zeile angekreuzt")}
              onClick={uebernehmen}>{tt("Übernehmen")} ({n})</button>
            <button className="btn-ghost sm" title={tt("Liste leeren")} onClick={zuruecksetzen}>{tt("Leeren")}</button>
          </div>
          {ergebnis && (
            <div className="hint" role="status" data-testid="pnr-uebernahme-ergebnis">
              <b>{ergebnis.geschrieben.length} {tt("übernommen")}</b>{ergebnis.abgelehnt.length ? ` · ${ergebnis.abgelehnt.length} ${tt("abgelehnt")}` : ""}
              {ergebnis.abgelehnt.map((a) => <div key={a.nr} className="fns">{a.name}: {a.grund}</div>)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
