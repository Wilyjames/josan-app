// ============================================================
//  KraftstoffEinstellungen — NOUVEL ORDRE DE LE PROPRIÉTAIRE (23.10, §0 bis) :
//  « pour le carburant au nveau des parametres, il faut ajouter un endroit
//    ou on met einstellen la tolerance.. »
//
//  UNE SEULE VALEUR, DEUX USAGES. « ce reglage migre ou se lie, jamais deux
//  valeurs » : ceci EST l'endroit nomme, mais la regle qu'il montre est
//  EXACTEMENT celle que VerbrauchWoche lit deja (verbrauchRegeln /
//  schwelleProzent, repository.js:1082-1122, meme cle de cache
//  VERBRAUCH_REGELN_QK) -- aucune seconde autorite, aucune seconde porte.
//  (a) L'alerte de depassement de la semaine la lit deja (VerbrauchWoche).
//  (b) La Freigabe automatique la lira a son tour (volet SUIVANT, pas
//      construit ici -- cf. COORDINATION.md, ordre du 23.10 03h06).
//  Ce commit pose seulement l'ENDROIT et le LIBELLE qui disent les deux
//  usages ; il ne change ni la porte, ni les bornes (1-500 %), ni le
//  Verlauf, deja tenus par verbrauchRegelnSpeichern.
//
//  FEUILLE PILOTEE PAR PROPS (meme idiome que `Schwelle` dans
//  VerbrauchWoche.jsx) : `regeln` est lu par l'appelant (useQuery sur
//  VERBRAUCH_REGELN_QK, la MEME cle), jamais ici -- pour rester testable
//  par renderToStaticMarkup, sans fournisseur de requete.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { queryClient } from "../../../data/queryClient.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js"; import { stempel, nichtGesendet, NICHT_GESENDET_GERAET } from "../../../lib/nichtGesendet.js";
// Ordre du 24.10 : la Weg-Toleranz du Vorschlag — même écran de réglages,
// même `regeln` (VERBRAUCH_REGELN_QK), son propre bloc dans son propre fichier.
import WegToleranzEinstellung from "./WegToleranzEinstellung.jsx";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; // AUD-D10-301 (04.11.2026)

export default function KraftstoffEinstellungen({ regeln, drole, schreibRechte, wer, toast }) {
  const darf = darfSchreiben("kraftstoff", drole, schreibRechte);
  const [wert, setWert] = useState("");
  const [busy, setBusy] = useState(false); const [gueltig, setGueltig] = useState(true);   // AUD-D11-406 (04.11.2026)
  const jetzt = regeln ? regeln.schwelleProzent : null;

  const speichern = async () => {
    setBusy(true);
    try {
      const vorher = stempel(FUELREQ_KEY);   // AUD-D11-407 (04.11.2026) : l'écriture est-elle PARTIE ?
      const r = await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: wert || jetzt,
        akteur: wer, rolle: drole, schreibRechte });
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      if (!(r && r.unveraendert) && nichtGesendet(FUELREQ_KEY, vorher)) toast && toast("⚠ " + tt("Schwelle") + ": " + tt(NICHT_GESENDET_GERAET), "warn");
      else toast && toast(r && r.unveraendert ? tt("Schwelle unverändert") : tt("Schwelle gespeichert"));
      setWert("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-einst" data-anker="kraftstoff.einstellungen-toleranz">
      <h3>{tt("Toleranz: Abweichung Schätzung ↔ Tankgeld")}</h3>
      <p className="fns">
        {tt("Eine einzige Schwelle, in Prozent, für zwei Zwecke: die Alarmschwelle über der Wochenschätzung und die automatische Freigabe bei Aktualisierung des Betrags.")}
      </p>
      <div className="kf-einst-zeile">
        <label className="lbl" htmlFor="kf-einst-toleranz-feld">{tt("Toleranz")}</label>
        <ZahlFeld id="kf-einst-toleranz-feld" className="inp kf-einst-toleranz-feld" min="1" max="500" nachkomma={1} onGueltig={setGueltig}
          inputMode="decimal" disabled={!darf || busy} value={wert}
          placeholder={jetzt == null ? "" : String(jetzt).replace(".", ",")} onChange={(e) => setWert(e.target.value)} />
        <span className="kfv-klein">%</span>
        <button type="button" className="btn-ghost sm" data-anker="kraftstoff.einstellungen-toleranz-speichern"
          disabled={!darf || busy || !String(wert).trim() || !gueltig} onClick={speichern}
          title={!darf ? tt("Keine Berechtigung") : busy ? tt("Wird geladen …") : !String(wert).trim() ? tt("Nicht verfügbar") : ""}>{tt("Speichern")}</button>
      </div>
      <div className="fns">
        {tt("Nichts wird gesperrt: über der Schwelle erscheint eine Warnung, innerhalb der Schwelle wird die Freigabe automatisch gesetzt.")}
        {regeln && regeln.gesetztVon ? ` ${tt("Zuletzt gesetzt von")} ${regeln.gesetztVon}.` : ""}
      </div>
      <div className="fns">
        {tt("Die automatische Freigabe geht nie über +100 % der Schätzung hinaus — auch bei einer höheren Toleranz, die nur für die Alarmschwelle gilt.")}
      </div>
      {!darf && <div className="fns">{tt("Nur der Kraftstoff-Manager ändert die Toleranz.")}</div>}
      <WegToleranzEinstellung regeln={regeln} drole={drole} schreibRechte={schreibRechte} wer={wer} toast={toast} />
    </div>
  );
}
