// ============================================================
//  V2 · ANSICHT · repli22/Repli22Echt.jsx (compte 2, I166) — ce que montrent les quatre lecteurs réels du lot REPLI-22
//  (gedaechtnis/lesen/repli22/ : R15 fahrzeugWeg, R16 einheitDoppelt, R17 teilDossier, R35 serverUhr). Même forme que
//  l'écran des factures réelles (R25) : la phrase réelle, les lignes signalées, l'état de chaque source. Source manquante ou
//  vide → « nicht gelesen » ; jamais la Kopie. Clé du lecteur AUS : `r.aus` → rien rendu. Monté par aucun hôte (pose = choix
//  du compte 1) : app identique à l'octet. Profil sans droit (Mitarbeiter compris) : la phrase « Keine Berechtigung », rien d'autre.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

// I172e (SELBST) : les sources nommées en allemand, jamais la clé app_state ni le nom de la fonction serveur.
const QUELLE_DE = Object.freeze({ "state:fuhrpark": "Fuhrpark", "state:unterkunft": "Unterkünfte", "waechter_uhr_stand()": "Server-Uhr der Kontrollen" });
const quelleDe = (k) => QUELLE_DE[k] || "weitere Quelle";

export function Repli22Echt({ r, titel = "" }) {
  if (!r || r.aus) return null;
  return (
    <section className="v2e" aria-label={tt(titel || "Echte Daten")} data-v2-repli22-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel || "Echte Daten")} · {tt("nur lesen")}</p>
        {!r.recht ? <p className="v2e-satz">{tt(r.text)}</p>
          : !r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-satz">{tt(r.text)}</p>
              {r.zeilen && r.zeilen.length ? <ul>{r.zeilen.map((z, i) => <li key={`${z.code}-${i}`} data-hinweis={z.code}>{tt(z.text)}</li>)}</ul> : null}
            </>
          )}
        {r.recht && r.quellen ? <p className="v2e-leise">{Object.entries(r.quellen).map(([k, v]) => `${tt(quelleDe(k))}: ${tt(v)}`).join(" · ")}</p> : null}
      </div>
    </section>
  );
}
