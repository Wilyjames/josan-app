// ============================================================
//  V2 · ANSICHT · prognose134/PrognoseEcht.jsx (compte 2, I166b) — ce que montre le lecteur réel du concept §13.4
//  (gedaechtnis/lesen/prognose134/prognoseEcht.js : la table n3_prognose_ist). Même forme que repli22/Repli22Echt.jsx (I166) :
//  la phrase réelle, les KW, les horizons, l'état de la source. Source illisible → « nicht gelesen » ; jamais la Kopie.
//  Clé AUS : `r.aus` → rien rendu. Monté par aucun hôte (pose = choix du compte 1) : app identique à l'octet.
//  Profil sans droit (Mitarbeiter compris) : la phrase « Keine Berechtigung », rien d'autre.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";

export function PrognoseEcht({ r }) {
  if (!r || r.aus) return null;
  const titel = "Prognosen";
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-prognose-echt="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        {!r.recht ? <p className="v2e-satz">{tt(r.text)}</p>
          : !r.gelesen ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <p className="v2e-satz">{tt(r.text)}</p>
              {r.horizonte && r.horizonte.length ? <ul>{r.horizonte.map((t) => <li key={t} data-horizont="">{tt(t)}</li>)}</ul> : null}
              {r.zeilen && r.zeilen.length ? <ul>{r.zeilen.map((z, i) => <li key={`${z.code}-${i}`} data-hinweis={z.code}>{tt(z.text)}</li>)}</ul> : null}
            </>
          )}
        {r.recht && r.quellen ? <p className="v2e-leise">{Object.entries(r.quellen).map(([k, v]) => `${k}: ${tt(v)}`).join(" · ")}</p> : null}
      </div>
    </section>
  );
}
