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
import KorrekturGrundFeld from "./KorrekturGrundFeld.jsx";

export const KORREKTUR_OHNE_MANGEL = "Ohne genannten Mangel wird keine Korrektur angefordert.";

//  B-06 · K1E-08 (K1-Entscheide 31.10.2026) — `grundListe` : le réglage du LN
//  (`sd.lnKorrekturGrundListe`). AUS (standard) : le texte libre d'aujourd'hui,
//  inchangé. AN : `KorrekturGrundFeld` (la liste des motifs de la maison, note
//  libre pour chaque motif, « Sonstiges » exige sa note) ; `onKorrektur(text,
//  code)`. `onGrundListeSetzen(an)` : la ligne du réglage, seulement si
//  l'appelant sait l'écrire.
export default function LnPruefDialog({ wert, setWert, laeuft = false, onAnnehmen, onKorrektur, grundListe = false, onGrundListeSetzen = null }) {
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
  const leer = !grund.trim();
  const einstellung = typeof onGrundListeSetzen === "function" && (
    <div className="lnp-feld" data-testid="ln-korrektur-grundliste-einstellung">
      <label className="chk">
        <input type="checkbox" checked={!!grundListe} disabled={laeuft}
          data-testid="ln-korrektur-grundliste" onChange={(e) => onGrundListeSetzen(e.target.checked)} />
        {tt("Korrektur-Gründe als Auswahlliste anbieten")}
      </label>
      <span className="lnp-hinweis">{tt("Einstellung für das ganze LN-Postfach. Standard: freier Text. Mit der Liste bleibt die Notiz frei; „Sonstiges“ braucht eine Notiz.")}</span>
    </div>);
  if (grundListe) {
    return (
      <div role="dialog" data-anker="ln-postfach.pruef-dialog" data-art="korrektur" data-grundliste="an">
        <KorrekturGrundFeld vorschlag={grund} laeuft={laeuft} tt={tt}
          onSenden={(text, code) => onKorrektur(text, code)} onAbbrechen={schliessen}>
          {einstellung || null}
        </KorrekturGrundFeld>
      </div>
    );
  }
  return (
    <div className="lnp-form" role="dialog" data-anker="ln-postfach.pruef-dialog" data-art="korrektur">
      <label className="lnp-feld lnp-breit">
        <span className="lnp-label">{tt("Welcher Mangel soll korrigiert werden?")}</span>
        <textarea className="inp" rows={3} value={grund} data-anker="ln-postfach.korrektur-text"
          aria-label={tt("Mangel")} onChange={(e) => setWert({ ...wert, grund: e.target.value })} />
      </label>
      {leer && <p className="lnp-hinweis" role="status">{tt(KORREKTUR_OHNE_MANGEL)}</p>}
      <div className="lnp-akt">
        <button type="button" className="btn-ghost" data-anker="ln-postfach.korrektur-senden"
          disabled={laeuft || leer} title={leer ? tt(KORREKTUR_OHNE_MANGEL) : ""} onClick={() => onKorrektur(grund.trim())}>
          ✎ {tt("Korrektur anfordern")}
        </button>
        <button type="button" className="btn-ghost" data-anker="ln-postfach.pruef-abbrechen"
          disabled={laeuft} onClick={schliessen}>
          {tt("Abbrechen")}
        </button>
      </div>
      {einstellung || null}
    </div>
  );
}
