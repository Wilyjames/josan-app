// ============================================================
//  V2 · ANSICHT · zeitluecken1220/WissenAm.jsx (compte 3, 20.12.2026) — la carte « Passé : zwei Lesungen » (concept §13.1 l. 930,
//  §13.2 l. 941) : ce que Josan savait à la Bezugszeit et ce qui est connu aujourd'hui, côte à côte. Données : wissenAm.js
//  (RPC existante, lecture seule). Tout ce qui n'est pas lu s'écrit « nicht gelesen ». Aucun id, aucun nom, aucun montant.
//  Les boutons choisissent la Bezugszeit (7, 14, 28 Tage) : un état local, rien n'est écrit.
// ============================================================
import { tt } from "../../../../i18n.js";
import { V2Stil, NeuMarke } from "../Teile.jsx";
import { TAGE_ZURUECK, NICHT_GELESEN, wissenAmModell } from "./wissenAm.js";   import { wissenAmTitel } from "../texte1220.js";   // fix:v2_texte_1220 (AUS : le titre d'hier)

export function WissenAm({ r, jetzt, tage, onTage }) {
  if (!r || r.aus) return null;
  const titel = wissenAmTitel("Passé: damals gewusst, heute bekannt");
  const m = r.recht && r.gelesen ? wissenAmModell(r.zeilen, jetzt, tage) : null;
  return (
    <section className="v2e" aria-label={tt(titel)} data-v2-wissen-am="">
      <V2Stil />
      <div className="v2e-karte v2e-neu">
        <NeuMarke />
        <p className="v2e-ueber">{tt(titel)} · {tt("nur lesen")}</p>
        {!r.recht ? <p className="v2e-satz">{tt(r.text)}</p>
          : !m ? <p className="v2e-satz" data-v2-nicht-gelesen="">{tt(r.text)}</p>
          : (
            <>
              <div role="group" aria-label={tt("Bezugszeit des Rückblicks")}>
                {TAGE_ZURUECK.map((d) => <button key={d} type="button" aria-pressed={d === tage} data-geste="v2-wissen-tage" data-tage={d} onClick={() => onTage && onTage(d)}>{tt(`Vor ${d} Tagen`)}</button>)}
              </div>
              <p className="v2e-satz" data-v2-wissen-text="">{tt(m.text)}</p>
              {m.zeilen.filter((z) => z.art !== "gleich").length ? (
                <ul>
                  {m.zeilen.filter((z) => z.art !== "gleich").map((z) => (
                    <li key={`${z.montag}-${z.glied}`} data-art={z.art}>
                      {tt(z.name)} · {tt("Woche ab")} {z.montag.slice(8, 10)}.{z.montag.slice(5, 7)}.{z.montag.slice(0, 4)}: {tt("damals")} {tt(z.damals)} · {tt("heute")} {tt(z.heute)}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="v2e-leise" data-v2-wissen-verlauf="">{tt("Frühere Werte vor einer Korrektur")}: {tt(NICHT_GELESEN)}</p>
            </>
          )}
      </div>
    </section>
  );
}
