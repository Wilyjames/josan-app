// ============================================================
//  08.11.2026 · LAUF 4 · B1-r2 — Team MA · « Für dich · Gesendet » (EI-12), sur la PALETTE MA (rejet C.rel-k4, M1).
//  Composants de la palette : .mx-tph, .mx-tl-head, .mx-tseg, .mx-sec-h, .mx-sub (.mx-cav, .mx-steps2 .mx-on/.mx-no).
//  B1-r3 (C.rel-css M2) : en-tête commun TeamKopf — Zurück, onglets, Offen | Gesendet ont tous leur geste.
//  Données : gesendetGruppen (gesendetAnsicht + antragZiel), inchangé. Abgelehnt (décision de B) : carte grisée,
//  motif visible, SANS bouton, étape sur --st-gefahr (.mx-no de la palette).
// ============================================================
import { Fragment } from "react";
import "./team-b1.css";
import "./team-kontrast-1111.css";   // W3-ma (M3.css-ma, 11.11) : contraste et cibles — team-b1.css est à sa borne 79/80
import { gesendetZahl } from "./gesendetGruppen.js";
import I from "./Ikon.jsx";
import { P } from "./teamIkonen.js";
import TeamKopf from "./TeamKopf.jsx"; import { NichtGeladen } from "../ma-design/NichtGeladen.jsx";
import { tt } from "../../i18n.js";

export default function TeamGesendet({ gruppen = [], fehlt = null, zahlen = {}, offen = null, onTab = () => {}, onSeg = () => {}, onOeffne = () => {}, onAntraege = () => {}, onZurueck = () => {}, nurLesen = false }) {
  return (
    <div className="mx-tph mx-team">
      <TeamKopf zahlen={zahlen} seg2="sent" offen={offen} gesendet={fehlt ? null : gesendetZahl(gruppen)} nurLesen={nurLesen}
        onZurueck={onZurueck} onTab={onTab} onSeg={onSeg} onAntraege={onAntraege} />
      <div className="mx-tl-body">
        {fehlt && (fehlt.laedt ? <div className="mx-sysm" role="status">{tt("Wird geladen …")}</div> : <NichtGeladen was="gesendet" onErneut={fehlt.neu} className="mx-tempty mx-nichtgeladen" />)}
        {!fehlt && gruppen.length === 0 && <div className="mx-tempty" data-anker="ma-team-b1.gesendet-leer"><I d={P.antrag} /><b>{tt("Noch nichts gesendet")}</b><small>{tt("Deine Anträge und Belege erscheinen hier, sobald du sie eingereicht hast.")}</small></div>}
        {gruppen.map((g) => (
          <Fragment key={g.label || "-"}>
            <div className="mx-sec-h mx-team-abt">
              <span className="mx-cav t lg" style={{ "--c": g.farbe, "--av-bg": g.bg }}>{g.kurz}</span>
              <h3>{g.label}</h3>
            </div>
            {g.eintraege.map((k) => {
              const innen = (<>
                <span className="mx-cav mx-team-c-info"><I d={P.antrag} /></span>
                <span className="mx-tx">
                  <b>{tt(k.titel)}</b>
                  {(k.zeile || k.tage != null || k.am) && <small className="mx-team-zeitraum" data-testid="gesendet-zeitraum">{[k.zeile, k.tage != null ? `${k.tage} ${tt(k.tage === 1 ? "Arbeitstag" : "Arbeitstage")}` : "", k.am ? `${tt("gesendet am")} ${k.am}` : ""].filter(Boolean).join(" · ")}</small>}
                  <small>{k.an}</small>
                  {k.grund && <small className="mx-team-grund">{k.grund}</small>}
                  {k.weiter && <small data-anker="ma-team-b1.weiter">{tt(k.weiter)}</small>}
                  <span className="mx-steps2">
                    {k.schritte.map((l, i) => (
                      <span className={k.abgelehnt && i === 2 ? "mx-no" : i <= k.st ? "mx-on" : undefined} key={i}><i />{l}</span>
                    ))}
                  </span>
                </span>
              </>);
              return k.abgelehnt
                ? <div className="mx-sub mx-team-aus" data-v={k.id} key={k.id}>{innen}</div>
                : <button type="button" className="mx-sub" data-a="w-open" data-v={k.id} key={k.id} onClick={() => onOeffne(k)}>{innen}</button>;
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
