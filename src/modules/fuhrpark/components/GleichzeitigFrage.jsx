// ============================================================
//  GleichzeitigFrage — fix:fuhrpark_gleichzeitig_1218 (clé AUS : jamais monté).
//
//  Le même champ a été changé dans un autre onglet (ou par quelqu'un d'autre)
//  pendant que ce formulaire était ouvert. Rien n'a été écrit : la question se
//  pose ici, comme au Wochenplan — « Meine behalten » / « Die andere
//  behalten ». L'écran n'écrit rien lui-même : il rend la réponse par
//  `onWahl(feld, wahl)`, c'est le formulaire qui renvoie l'écriture.
//
//  ANCRES : fuhrpark-gleichzeitig, fuhrpark-gleichzeitig-<feld>,
//  fuhrpark-gleichzeitig-<feld>-meins, fuhrpark-gleichzeitig-<feld>-server.
// ============================================================
import { tt } from "../../../i18n.js";
import { wertNorm } from "../gleichzeitig.js";

const FELD_NAME = {
  kennzeichen: "Kennzeichen", name: "Bezeichnung", typ: "Typ",
  verbrauch: "Eigener Verbrauch (l/100 km)", tuevBis: "TÜV bis", status: "Status",
  notiz: "Notiz", adac: "ADAC-Schutz", adacNummer: "ADAC-Nummer", adacBis: "ADAC bis",
  verbrauchAuto: "Auto l/100 km", verbrauchBus: "Bus l/100 km",
};

export function gleichzeitigWert(w) {
  if (w === true) return tt("Ja");
  if (w === false) return tt("Nein");
  const n = wertNorm(w);
  if (n === "") return tt("(leer)");
  return /^-?\d+(\.\d+)?$/.test(n) ? n.replace(".", ",") : n;
}

export default function GleichzeitigFrage({ konflikte, onWahl, laeuft = false }) {
  const liste = Array.isArray(konflikte) ? konflikte : [];
  if (!liste.length) return null;
  return (
    <div className="card" role="alert" data-anker="fuhrpark-gleichzeitig">
      <p className="lbl">
        <span className="wchip gold">{tt("Zu entscheiden")}</span>{" "}
        {tt("Gleichzeitig geändert")}
      </p>
      <p className="hint">
        {tt("Jemand anderes hat dasselbe Feld inzwischen gespeichert. Noch ist nichts überschrieben — entscheide, welcher Wert gilt.")}
      </p>
      {liste.map((k) => (
        <div key={k.feld} data-anker={`fuhrpark-gleichzeitig-${k.feld}`}>
          <p className="lbl">{tt(FELD_NAME[k.feld] || k.feld)}</p>
          <p className="hint">
            {tt("Deine Eingabe")}: <strong>{gleichzeitigWert(k.meins)}</strong>
            {" · "}
            {tt("Gespeichert ist derzeit")}: <strong>{gleichzeitigWert(k.server)}</strong>
          </p>
          <div className="kf-lt-akt">
            <button type="button" className="btn-ghost sm" disabled={laeuft}
              data-anker={`fuhrpark-gleichzeitig-${k.feld}-meins`}
              onClick={() => onWahl && onWahl(k.feld, "meins")}>
              {tt("Meine behalten")}
            </button>
            <button type="button" className="btn-ghost sm" disabled={laeuft}
              data-anker={`fuhrpark-gleichzeitig-${k.feld}-server`}
              onClick={() => onWahl && onWahl(k.feld, "server")}>
              {tt("Die andere behalten")}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
