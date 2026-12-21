// ============================================================
//  20.11.2026 · hf-vws-zeile-1120 — LA SAISIE DANS LA LIGNE (Vertragliche Wochenstunden).
//
//  Le propriétaire croyait l'écran « bloqué » : il fallait d'abord choisir le
//  Mitarbeiter dans une liste en haut, sinon « Übernehmen » restait gris, muet.
//  Ici, chaque ligne du tableau porte son champ h/Woche (placeholder = la valeur
//  d'aujourd'hui de la ligne), son « gültig ab » (aujourd'hui) et son « Speichern ».
//
//  AUCUNE ÉCRITURE PROPRE : le bouton appelle `onSpeichern(id, ab, stunden)`,
//  c'est-à-dire le `setzen` de VertragsWochenstunden — wochenstundenSetzen, le
//  journal « vertragsvolumen_geaendert », la même règle de refus. L'écran ne fait
//  que dire AVANT le clic ce que le calcul refuserait (> 0 et ≤ 168, « gültig ab »).
//  Rendu seulement quand l'écran n'est pas gesperrt (le parent en décide).
// ============================================================
import { useState } from "react";
import DatumFeld from "../../../components/DatumFeld.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx";
import { tt } from "../../../i18n.js";
import { clean } from "../../../lib/format.js";
import { heuteIso } from "../../../lib/dates.js";

/** "" quand la saisie est vide ou valide ; sinon le motif, en clair. */
function zeileFehler(stunden, ab) {
  if (String(stunden ?? "").trim() === "") return "";
  const n = Number(String(stunden).replace(",", "."));
  if (!(n > 0) || n > 168) return "Stunden pro Woche zwischen 0 und 168";
  if (!ab) return "„gültig ab“ angeben";
  return "";
}

export default function VwsZeileEingabe({ maId, name, platzhalter = "", onSpeichern, stundenAnfang = "", abAnfang = "" }) {
  const [stunden, setStunden] = useState(stundenAnfang);
  const [ab, setAb] = useState(abAnfang || heuteIso());
  const leer = String(stunden ?? "").trim() === "";
  const fehler = zeileFehler(stunden, ab);
  const bereit = !leer && !fehler;
  const speichern = () => {
    if (!bereit) return;
    onSpeichern(maId, ab, stunden);
    setStunden("");
  };
  return (
    <div className="no-print" data-testid="vws-zeile">
      <div className="kf-lt-akt">
        <label className="fns">{tt("h/Woche")}{" "}
          <ZahlFeld className="inp w-menge" punktIstDezimal data-testid="vws-zeile-stunden"
            value={stunden} placeholder={platzhalter} aria-label={`${tt("Vertragliche Wochenstunden")} · ${name}`}
            onChange={(e) => setStunden(e.target.value)} />
        </label>
        <label className="fns">{tt("gültig ab")}{" "}
          <DatumFeld className="inp w-datum" data-testid="vws-zeile-ab" value={ab}
            aria-label={`${tt("gültig ab")} · ${name}`} onChange={(e) => setAb(clean(e.target.value))} />
        </label>
        <button className="btn sm" data-testid="vws-zeile-speichern" onClick={speichern} disabled={!bereit}
          title={leer ? tt("Erst Stunden pro Woche eintragen") : fehler ? tt(fehler) : ""}>{tt("Speichern")}</button>
      </div>
      {fehler && <div className="hint rot" role="alert" data-testid="vws-zeile-fehler">{tt(fehler)}</div>}
    </div>
  );
}
