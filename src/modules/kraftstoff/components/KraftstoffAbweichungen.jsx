// ============================================================
//  KraftstoffAbweichungen — vue de contrôle (LECTURE SEULE) des écarts entre
//  le montant PROPOSÉ par l'application (Vorschlag) et le montant réellement
//  ENVOYÉ au Mitarbeiter (Freigegeben) par le Kraftstoff-Manager.
//
//  Wortlaut 19.07 : c'est le montant envoyé qui remonte dans les Kosten (jamais
//  le Vorschlag). Le Kraftstoff-Manager DOIT justifier chaque écart par une
//  note ; cet écart + la note sont VISIBLES par Teamleiter, Geschäftsführung et
//  Administrator (§ Überwachung). Composant autonome (lit les Anfragen lui-même).
// ============================================================
import { useMemo } from "react"; import { leerSatz, nichtAllesGeladen, QUELLE } from "../../../lib/planUngelesen.js"; import { secIkone } from "../../gemeinsam/SecIkone.jsx";
import { tt } from "../../../i18n.js";
import { euro, clean, tsLabel } from "../../../lib/format.js";
import { useLeitstand } from "../hooks.js";
import { freigabeAbweichungen } from "../logic.js"; import { sgetEhrlichAn, sgetGefallen } from "../../../lib/sgetEhrlich1219.js"; import { FUELREQ_KEY } from "../repository.js";   // fix:sget_ehrlich_1219 (AUS : rien)

export default function KraftstoffAbweichungen() {
  const lt = useLeitstand({ enabled: true });
  const abw = useMemo(() => freigabeAbweichungen(lt.anfragen), [lt.anfragen]); const ungelesen = !lt.laedt && !abw.length && sgetEhrlichAn() && (!!lt.fehler || sgetGefallen(FUELREQ_KEY));   // fix:sget_ehrlich_1219 : Anfragen nicht gelesen ≠ « keine Abweichungen »

  const summe = useMemo(() => abw.reduce((s, x) => s + x.differenz, 0), [abw]);
  const ohneNotiz = abw.filter((x) => !clean(x.notiz)).length;

  return (
    <section className="sec" data-anker="kraftstoff-abweichungen">
      <div className="sec-h"><span className="sec-n">{secIkone("⚖️")}</span>
        <span className="sec-t">{tt("KRAFTSTOFF — ABWEICHUNGEN (Vorschlag ≠ gesendet)")} ({ungelesen ? "—" : abw.length})</span></div>
      <div className="sec-b">
        <div className="hint">
          {tt("Der in die Kosten fließende Betrag ist immer der GESENDETE (freigegebene), nie der Vorschlag. Weicht er ab, begründet der Kraftstoff-Manager dies per Notiz — hier für Teamleitung, Geschäftsführung & Administrator einsehbar.")}
        </div>
        {/* 05.09.2026, vague PREMIUM — la liste a une forme connue : elle
            arrive en squelette, jamais derriere une phrase seule. */}
        {lt.laedt && <div className="kf-laden" role="status">
          <span className="kf-laden-t">{tt("Wird geladen …")}</span>
          <div className="skel skel-z lang" /><div className="skel skel-z mittel" /><div className="skel skel-z kurz" />
        </div>}
        {ungelesen && <div className="hint" role="status" data-anker="kraftstoff-abweichungen.nicht-gelesen">{tt("Kraftstoff-Anfragen nicht gelesen — keine Abweichung geprüft.")}</div>}{!lt.laedt && !abw.length && !ungelesen && (
          <div className={nichtAllesGeladen(QUELLE.kraftstoff) ? "hint" : "okrow"} style={{ marginTop: 8 }}>{nichtAllesGeladen(QUELLE.kraftstoff) ? null : "✓ "}<span>{tt(leerSatz("Keine Abweichungen — jeder gesendete Betrag entspricht dem Vorschlag.", QUELLE.kraftstoff))}</span></div>
        )}
        {abw.length > 0 && (
          <>
            <div className="kf-lt-betraege" style={{ marginTop: 8 }}>
              <div className="kf-lt-b"><span className="kf-k">{tt("Summe Abweichung")}</span>
                <b className={summe < 0 ? "neg" : ""}>{summe > 0 ? "+" : ""}{euro(summe)}</b></div>
              {ohneNotiz > 0 && <div className="kf-lt-b frei"><span className="kf-k">{tt("ohne Notiz")}</span>
                <b className="neg">{ohneNotiz}</b></div>}
            </div>
            <div className="kf-liste" style={{ marginTop: 10 }}>
              {abw.map((x) => {
                const rot = x.differenz > 0; // envoyé > proposé = surcoût
                return (
                  <div key={x.id} className={"kf-item " + (rot ? "orange" : "blau")}>
                    <div className="kf-item-h">
                      <b className="kf-item-t">{x.name}</b>
                      <span className="kf-chip grau">{x.baustelle}</span>
                      <span className="kf-item-d">{x.datum ? tsLabel(x.datum) : ""}</span>
                    </div>
                    <div className="kf-lt-betraege">
                      <div className="kf-lt-b"><span className="kf-k">{tt("Vorschlag")}</span><b>{x.ohneVorschlag ? tt("ohne Vorschlag") : euro(x.vorschlag)}</b>{/* AUD-D11-402 (04.11.2026) */}</div>
                      <div className="kf-lt-b frei"><span className="kf-k">{tt("Gesendet")}</span><b>{euro(x.freigegeben)}</b></div>
                      <div className="kf-lt-b"><span className="kf-k">{tt("Differenz")}</span>
                        <b className={rot ? "neg" : ""}>{x.differenz > 0 ? "+" : ""}{euro(x.differenz)}</b></div>
                    </div>
                    {clean(x.notiz)
                      ? <div className="hint">📝 {x.notiz}{x.bearbeiter ? " — " + x.bearbeiter : ""}</div>
                      : <div className="kf-abl">⚠ {tt("Keine Begründung hinterlegt")}{x.bearbeiter ? " (" + x.bearbeiter + ")" : ""}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
