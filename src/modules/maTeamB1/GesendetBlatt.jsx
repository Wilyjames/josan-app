// ============================================================
//  t-mateam · V-08 (Vidéo, 11.11) — « Für dich › Gesendet » : le détail de CET Antrag, dans Team.
//  Avant : toucher une entrée ouvrait l'ancien onglet Anträge (grille emoji, sans retour vers Team).
//  TRANCHÉ (voie 1 du rapport M1.r17b ; la voie 2 passait par App.jsx, compte A) : une feuille, même
//  cadre que « Neue Nachricht » (.ma-c2-hote, .mx-sheet) ; « Zurück », ✕, et le fond referment → Gesendet.
//  Sans icône dans la carte (le titre est dans l'en-tête ; hors de .mx-team l'icône restait invisible, sonde gesendet-blatt).
//  Rien n'est écrit ici ; l'entrée est celle de gesendetGruppen (titel, zeile, tage, am, an, grund, schritte, st).
// ============================================================
import "../ma-einreichen/ma-c2-host.css";
import { tt as tt0 } from "../../i18n.js"; import MaUrlaubAenderung from "../abwesenheit/components/MaUrlaubAenderung.jsx"; import { aenderungMoeglich } from "../abwesenheit/aenderung.js"; import MaAntragZurueckziehen from "../abwesenheit/components/MaAntragZurueckziehen.jsx"; import { gesendetZurueckZeigen } from "./gesendetZurueckziehen.js";   // n°151 : le retrait, ici aussi (team:gesendet_zurueckziehen_1121, AUS)   // T40 (ajout M4) : le geste T06, ici aussi

const X = "M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4Z";

export default function GesendetBlatt({ eintrag: k = null, onClose = () => {}, tt = tt0, antrag = null, name = "", toast = null, nurLesen = false, schalter = null, maId = null }) {   // M3.w12d : `maId` = la fiche de la session (abwesenheit:zurueckziehen_maid_1122)
  if (!k) return null;
  const tage = k.tage != null ? `${k.tage} ${tt(k.tage === 1 ? "Arbeitstag" : "Arbeitstage")}` : "";
  return (
    <div className="ma-c2-hote ma-c2-fix" data-anker="ma-team-b1.gesendet-blatt">
      <div className="mx-scrim on" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        <div className="mx-sheet on mx-sh-b" role="dialog" aria-modal="true" aria-label={tt(k.titel)}>
          <div />
          <div className="mx-sh-h">
            <b>{tt(k.titel)}</b>
            <button type="button" className="mx-x" aria-label={tt("Schließen")} onClick={onClose}><svg className="mx-i" viewBox="0 0 24 24" aria-hidden="true"><path d={X} /></svg></button>
          </div>
          <div className="mx-card mx-rows">
            <div className="mx-sub" data-v={k.id}>
              <span className="mx-tx">
                {(k.zeile || tage) && <small className="mx-team-zeitraum">{[k.zeile, tage].filter(Boolean).join(" · ")}</small>}
                {k.an && <small>{k.an}</small>}
                {k.am && <small>{tt("gesendet am")} {k.am}</small>}
                {k.grund && <small className="mx-team-grund">{k.grund}</small>}
                <span className="mx-steps2">
                  {(k.schritte || []).map((l, i) => (
                    <span className={k.abgelehnt && i === 2 ? "mx-no" : i <= k.st ? "mx-on" : undefined} key={i}><i />{tt(l)}</span>
                  ))}
                </span>
              </span>
            </div>
            {aenderungMoeglich(antrag, { nurLesen, schalter }) && <div className="mx-sub mx-sub-aenderung"><MaUrlaubAenderung antrag={antrag} name={name} toast={toast} nurLesen={nurLesen} schalter={schalter} maId={maId} /></div>}{gesendetZurueckZeigen(antrag, { nurLesen }) && <div className="mx-sub mx-sub-aenderung mx-sub-zurueck"><MaAntragZurueckziehen antrag={antrag} name={name} toast={toast} nurLesen={nurLesen} maId={maId} /></div>}{/* T40 : Urlaub accordé → « Änderung beantragen » ; AUS, vue empruntée, autre Antrag : rien. Le geste porte la MÊME ligne .mx-sub que l'entrée (marge 12/16 et filet du haut) : collé au bord sinon (capture nav37 p1-m5). */}
          </div>
          <button type="button" className="mx-row" data-a="w-gesendet-zurueck" onClick={onClose}><span className="mx-tx"><b>{tt("Zurück")}</b></span></button>
        </div>
      </div>
    </div>
  );
}
