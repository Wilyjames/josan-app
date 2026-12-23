// ============================================================
//  08.11.2026 · LAUF 4 · B2 — le Schwarzes Brett vu par le MA (AU-01…04), sur la PALETTE MA.
//  Composants : .mx-chat · .mx-ch-h · .mx-msgs · .mx-sysm · .mx-bb/.mx-who/.mx-tm2 · .mx-acard + .mx-btn.
//  Chaque Aushang est une carte (règle de l'app, décision B 08.11) : « Gelesen & verstanden » tant que
//  SA signature n'est pas valide, « bitte erneut lesen » après un changement de fond, retrait avec motif.
//  viewAs (nurLesen) : aucun bouton ne se monte (n°302, comme MaAnschlaege), la ligne dit pourquoi.
// ============================================================
import { Fragment } from "react";
import { TeamB2Icon as I } from "./teamB2Icons.jsx";

export const NUR_LESEN_BRETT = "Nur lesen: In dieser Ansicht wird nichts bestätigt.";

export default function TeamBrett({ ansicht: a, laeuft = null, hinweis = null, nurLesen = false,
  onBestaetigen = () => {}, onZuruecknehmen = () => {}, onZurueck = undefined }) {
  if (!a) return null;
  return (
    <div className="mx-chat mx-team mx-team-brett" data-anker="team.ma.brett">
      <div className="mx-ch-h">
        <button type="button" className="mx-ib0" aria-label="Zurück" onClick={onZurueck}><I id="zurueck" /></button>
        <span className="mx-cav lg mx-b2-c-lila"><I id="brett" /></span>
        <span className="mx-tx"><b>{a.name}</b><small>{a.untertitel}</small></span>
      </div>
      <div className="mx-msgs">
        <div className="mx-sysm"><I id="schloss" />{a.hinweis}</div>
        {a.karten.map((k) => (
          <Fragment key={k.id}>
            {k.tag && <div className="mx-sysm">{k.tag}</div>}
            <div className="mx-bm" data-mid={k.id}>
              <div className="mx-who" style={{ color: k.farbe ? `color-mix(in srgb,${k.farbe} 65%,var(--tinte))` : undefined }}>{k.wer}{k.rolle && <small>{" · " + k.rolle}</small>}</div>
              <div className="mx-bb">
                <div className={"mx-acard" + (k.gelesen ? " ok" : "")}>
                  <b>{k.titel}</b>
                  {k.text && <small>{k.text}</small>}
                  {k.fuer && <small>{k.fuer}</small>}
                  {k.erneut && <small><b>{"Geändert · bitte erneut lesen"}</b></small>}
                  {k.knopf && !nurLesen && (
                    <button type="button" className="mx-btn sm pri" data-a="w-todo" data-v={k.id} disabled={laeuft === k.id}
                      onClick={() => onBestaetigen(k.id)}><I id="haken" />{a.knopf}</button>
                  )}
                  {k.gelesen && <span className="mx-okl"><I id="haken" />{"Gelesen & verstanden · bestätigt"}</span>}
                  {k.gelesen && !nurLesen && (
                    <button type="button" className="mx-btn sm line" data-a="w-undo" data-v={k.id} disabled={laeuft === k.id}
                      onClick={() => onZuruecknehmen(k.id, k.titel)}><I id="zurueckziehen" />{"Bestätigung zurücknehmen"}</button>
                  )}
                </div>
                <span className="mx-tm2">{k.zeit}</span>
              </div>
            </div>
          </Fragment>
        ))}
        {nurLesen && <div className="mx-b2-grund" role="note">{NUR_LESEN_BRETT}</div>}
        {hinweis && <div className="mx-b2-grund" role="status">{hinweis}</div>}
      </div>
      <div className="mx-ro"><I id="pin" />{a.fuss}</div>
    </div>
  );
}
