// ============================================================
//  WegToleranzEinstellung — ORDRE DE LE PROPRIÉTAIRE (24.10.2026, Wortlaut) :
//  « quand on calcule le Verbrauch par rapport au kilomètre et au prix de
//    l'essence, on peut par exemple ajouter 5% sur le trajet. Et ce n'est
//    pas encore paramétrable alors que je t'ai demandé de le faire. »
//
//  LA RÈGLE, PAS UN CHIFFRE EN DUR (modèle Unterkunft-Regeln : « Die
//  Schwellen des Moduls — einstellbar hier, nirgends im Code fest
//  verdrahtet ») : la valeur vit dans `verbrauchRegeln.wegToleranzProzent`
//  (kraftstoff/repository.js, porte `wegToleranzSpeichern`), le fabricant
//  unique l'applique (logic.js#betragVorschlag, 4ᵉ argument), et CET écran
//  la règle. Défaut : WEG_TOLERANZ_STANDARD (5 %) ; 0 = la formule d'hier.
//
//  FEUILLE PILOTÉE PAR PROPS (même idiome que KraftstoffEinstellungen) :
//  `regeln` est lu par l'appelant (useQuery sur VERBRAUCH_REGELN_QK, la
//  MÊME clé de cache — aucune seconde autorité), jamais ici — pour rester
//  testable par renderToStaticMarkup, sans fournisseur de requête.
// ============================================================
import { useState } from "react";
import { tt } from "../../../i18n.js";
import { darfSchreiben } from "../../../lib/roles.js";
import { queryClient } from "../../../data/queryClient.js";
import { kraftstoffRepository } from "../repository.js";
import ZahlFeld from "../../../components/ZahlFeld.jsx"; // AUD-D10-301 (04.11.2026) : « 2,5 » % restait 25
import { FUELREQ_KEY } from "../repository.js"; import { stempel, nichtGesendet, NICHT_GESENDET_GERAET } from "../../../lib/nichtGesendet.js";   // AUD-D11-407

export default function WegToleranzEinstellung({ regeln, drole, schreibRechte, wer, toast }) {
  const darf = darfSchreiben("kraftstoff", drole, schreibRechte);
  const [wert, setWert] = useState("");
  const [busy, setBusy] = useState(false); const [gueltig, setGueltig] = useState(true);   // AUD-D11-406 (04.11.2026)
  const jetzt = regeln && regeln.wegToleranzProzent != null ? regeln.wegToleranzProzent : null;

  const speichern = async () => {
    setBusy(true);
    try {
      const vorher = stempel(FUELREQ_KEY);
      const r = await kraftstoffRepository.wegToleranzSpeichern({
        wegToleranzProzent: String(wert).trim() === "" ? jetzt : wert,
        akteur: wer, rolle: drole, schreibRechte });
      queryClient.invalidateQueries({ queryKey: ["kraftstoff"] });
      if (!(r && r.unveraendert) && nichtGesendet(FUELREQ_KEY, vorher)) toast && toast("⚠ " + tt("Weg-Toleranz") + ": " + tt(NICHT_GESENDET_GERAET), "warn");
      else toast && toast(r && r.unveraendert ? tt("Weg-Toleranz unverändert") : tt("Weg-Toleranz gespeichert"));
      setWert("");
    } catch (e) { toast && toast(tt(e.message), "err"); }
    setBusy(false);
  };

  return (
    <div className="kf-einst" data-anker="kraftstoff.einstellungen-weg-toleranz">
      <h3>{tt("Weg-Toleranz: Aufschlag auf die Kilometer des Vorschlags")}</h3>
      <p className="fns">
        {tt("Prozent-Aufschlag auf den berechneten Weg im Tankgeld-Vorschlag: km × (1 + Toleranz) × Verbrauch/100 × Preis. 0 % = Vorschlag ohne Toleranz, wie bisher.")}
      </p>
      <div className="kf-einst-zeile">
        <label className="lbl" htmlFor="kf-einst-weg-toleranz-feld">{tt("Weg-Toleranz")}</label>
        {/* REVUE DU 24.10 (relève KW44) : la porte arrondit au DIXIÈME
            (`Math.round(wert * 10) / 10`) et son refus annonce « 0 et 100 » ;
            `step="1"` mettait 2,5 % hors d'atteinte depuis cet écran. */}
        <ZahlFeld id="kf-einst-weg-toleranz-feld" className="inp kf-einst-toleranz-feld" min="0" max="100" nachkomma={1} onGueltig={setGueltig}
          inputMode="decimal" disabled={!darf || busy} value={wert}
          placeholder={jetzt == null ? "" : String(jetzt).replace(".", ",")} onChange={(e) => setWert(e.target.value)} />
        <span className="kfv-klein">%</span>
        <button type="button" className="btn-ghost sm" data-anker="kraftstoff.einstellungen-weg-toleranz-speichern"
          disabled={!darf || busy || !String(wert).trim() || !gueltig} onClick={speichern}
          title={!darf ? tt("Keine Berechtigung") : busy ? tt("Wird geladen …") : !String(wert).trim() ? tt("Nicht verfügbar") : ""}>{tt("Speichern")}</button>
      </div>
      <div className="fns">
        {tt("Der Aufschlag steckt bereits im vorgeschlagenen Betrag — der Mitarbeiter sieht ihn als „inkl. Weg-Toleranz“ unter dem Vorschlag.")}
        {regeln && regeln.wegToleranzVon ? ` ${tt("Zuletzt gesetzt von")} ${regeln.wegToleranzVon}.` : ""}
      </div>
      {!darf && <div className="fns">{tt("Nur der Kraftstoff-Manager ändert die Weg-Toleranz.")}</div>}
    </div>
  );
}
