// ============================================================
//  LnPruefDialog — K3-LN-MITTEL · 30.10.2026 (Audit 13-M1, 13-M2).
//
//  La confirmation des deux gestes de la Prüfung du LN-Postfach :
//   · « Annehmen » quand quelque chose reste ouvert (13-M2) : la liste est
//     NOMMÉE (`offenVorAnnahme`, modules/ln/postfach.js), et seul le geste
//     « Trotzdem annehmen » accepte ; le motif porte les points au Verlauf ;
//   · « Korrektur anfordern » (13-M1) : le manager NOMME le manque. Le champ
//     est prérempli par la proposition (`korrekturGrund`), il se corrige, et
//     un champ vide n'envoie rien — la porte dit la même chose.
//
//  CE FICHIER N'ÉCRIT RIEN : les deux portes restent dans LnPostfach
//  (`mitPorte`), et leur refus s'affiche mot pour mot là-bas. Il vit à part
//  pour que les lignes relevées de LnPostfach.jsx ne bougent pas.
//  Classes existantes seulement (`lnp-form`, `lnp-hinweis`, `lnp-akt`).
// ============================================================
import { tt } from "../../../i18n.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { ABLEHNUNG_GRUENDE } from "../management.js";
import { korrekturGrundText } from "../korrekturGrund.js";

export const KORREKTUR_OHNE_MANGEL = "Ohne genannten Mangel wird keine Korrektur angefordert.";

export default function LnPruefDialog({ wert, setWert, laeuft = false, onAnnehmen, onKorrektur }) {
  if (!wert) return null;
  const schliessen = () => setWert(null);
  if (wert.art === "annehmen") {
    const offen = Array.isArray(wert.offen) ? wert.offen : [];
    return (
      <div className="lnp-form" role="alertdialog" data-anker="ln-postfach.pruef-dialog" data-art="annehmen">
        <p className="lnp-hinweis"><b>{tt("Vor der Annahme ist noch offen:")}</b></p>
        <ul className="lnp-hinweis">
          {offen.map((o) => <li key={o}>{tt(o)}</li>)}
        </ul>
        <p className="lnp-hinweis">{tt("Die Annahme wird mit diesen offenen Punkten im Verlauf vermerkt.")}</p>
        <div className="lnp-akt">
          <button type="button" className="btn-ghost" data-anker="ln-postfach.annehmen-bestaetigen"
            disabled={laeuft} onClick={() => onAnnehmen(offen)}>
            ✔ {tt("Trotzdem annehmen")}
          </button>
          <button type="button" className="btn-ghost" data-anker="ln-postfach.pruef-abbrechen"
            disabled={laeuft} onClick={schliessen}>
            {tt("Abbrechen")}
          </button>
        </div>
      </div>
    );
  }
  const grund = String(wert.grund == null ? "" : wert.grund);
  // K10.14s (Cockpit-Test, 30.10.2026) — LA LISTE DES MOTIFS DE LA MAISON
  // (`ABLEHNUNG_GRUENDE`, management.js) : un motif choisi part avec la note
  // (« Unleserlich — … ») ; « Sonstiges » exige sa note. Sans motif choisi,
  // la note seule fait foi, comme avant ; vide, rien ne part.
  const grundId = String(wert.grundId || "");
  const text = grundId ? korrekturGrundText(grundId, grund) : grund.trim();
  const leer = !text;
  return (
    <div className="lnp-form" role="dialog" data-anker="ln-postfach.pruef-dialog" data-art="korrektur">
      <label className="lnp-feld">
        <span className="lnp-label">{tt("Grund")}</span>
        <JosanWahl className="inp" value={grundId} data-anker="ln-postfach.korrektur-grund"
          onChange={(e) => setWert({ ...wert, grundId: e.target.value })}>
          <option value="">{tt("Grund wählen")}</option>
          {ABLEHNUNG_GRUENDE.map((g) => <option key={g.id} value={g.id}>{tt(g.label)}</option>)}
        </JosanWahl>
      </label>
      <label className="lnp-feld lnp-breit">
        <span className="lnp-label">{tt("Welcher Mangel soll korrigiert werden?")}</span>
        <textarea className="inp" rows={3} value={grund} data-anker="ln-postfach.korrektur-text"
          aria-label={tt("Mangel")} onChange={(e) => setWert({ ...wert, grund: e.target.value })} />
      </label>
      {leer && <p className="lnp-hinweis" role="status">{tt(KORREKTUR_OHNE_MANGEL)}</p>}
      <div className="lnp-akt">
        <button type="button" className="btn-ghost" data-anker="ln-postfach.korrektur-senden"
          disabled={laeuft || leer} onClick={() => text && onKorrektur(text)}>
          ✎ {tt("Korrektur anfordern")}
        </button>
        <button type="button" className="btn-ghost" data-anker="ln-postfach.pruef-abbrechen"
          disabled={laeuft} onClick={schliessen}>
          {tt("Abbrechen")}
        </button>
      </div>
    </div>
  );
}
