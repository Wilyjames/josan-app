// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · GestenNatur1220.jsx (C3, 20.12.2026, RESTE-CONCEPT 14-10, concept 14.1 l. 1008) — LE BOUTON
//  « Wählen » QUI DIT LA NATURE DU GESTE ET DEMANDE LA CONFIRMATION AVANT L'ORDRE.
//  Monté par EntscheidungAnlegen.jsx seulement si concept:v2_gesten_natur_1220 est AN (dossier/gestenNatur1220.js › naturAn) ;
//  AUS : l'hôte rend son bouton d'avant, ce fichier n'est pas appelé.
//  · vorbereitend (rien n'est écrit) : un clic → le même `waehlen(d, o)` qu'avant ;
//  · umkehrbar : un clic ouvre « Bestätigen » / « Abbrechen » ;
//  · zustimmungspflichtig, unumkehrbar, Art nicht festgelegt : une case à cocher explicite, puis « Verbindlich ausführen ».
//  Le bouton de confirmation appelle EXACTEMENT `waehlen(d, o)` (aucun autre appel, aucune écriture, rien d'envoyé en plus).
//  Textes allemands ; aucun identifiant visible, aucun montant ; classes existantes (zp-*), rem seulement.
// ============================================================
import { useState } from "react";
import { tt } from "../../../../i18n.js";
import { ZpAktion } from "../../../zwillingRegler/premium/Teile.jsx";
import { natur } from "../../dossier/gestenNatur1220.js";

export function NaturWaehlen({ d, o, laeuft, gesten, waehlen }) {
  const [offen, setOffen] = useState(false);
  const [gesehen, setGesehen] = useState(false);
  const n = natur(o.geste, gesten());
  const zu = () => { setOffen(false); setGesehen(false); };
  const los = () => { zu(); return waehlen(d, o); };
  const name = `${tt("Wählen")}: ${o.name}`;
  if (!offen) {
    return <ZpAktion disabled={laeuft} data-v2a="waehlen" data-option-id={o.id} data-natur={n.art} title={`${tt(n.text)}. ${tt(n.satz)}`}
      onClick={() => (n.bestaetigung === 0 ? waehlen(d, o) : setOffen(true))}>{`${name} · ${tt(n.text)}`}</ZpAktion>;
  }
  return (
    <span data-v2a="bestaetigen" data-natur={n.art} role="group" aria-label={name}>
      <span className="zp-zeile-meta">{`${name} · ${tt(n.text)}. ${tt(n.satz)}`}</span>
      {n.bestaetigung >= 2 ? (
        <label className="zp-zeile-meta"><input type="checkbox" checked={gesehen} data-v2a="gesehen" onChange={(e) => setGesehen(e.target.checked === true)} />{` ${tt("Ich habe die Art geprüft und bestätige.")}`}</label>
      ) : null}
      <ZpAktion disabled={laeuft || (n.bestaetigung >= 2 && !gesehen)} data-v2a="bestaetigt" data-option-id={o.id} onClick={los}>
        {n.bestaetigung >= 2 ? tt("Verbindlich ausführen") : tt("Bestätigen")}
      </ZpAktion>
      <ZpAktion art="sek" data-v2a="abbrechen" onClick={zu}>{tt("Abbrechen")}</ZpAktion>
    </span>
  );
}
