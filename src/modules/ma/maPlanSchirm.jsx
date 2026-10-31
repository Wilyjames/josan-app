// ============================================================
//  r363.7 · MA-PLAN — die ruhigen Zeilen des Plan-Schirms des Mitarbeiters.
//  (Auftrag des Inhabers 31.10. ~21:30Z, sinngemäß : der Plan war am Handy
//  überladen ; zuerst der Plan, dann knappe Hinweise.)
//
//  NICHTS ENTFERNT. Die große Warnung (`MaGrosseWarnung`) bleibt auf dem
//  Reiter « Heute » wie bisher ; auf dem Reiter « Plan » wird dieselbe
//  Auskunft (dieselbe Quelle `lnFehltFuerMa`, derselbe Wortlaut
//  « LEISTUNGSNACHWEIS FEHLT ») EINE antippbare Zeile UNTER der Schichtkarte.
//  Der Treffpunkt zeigt den Ort nur, wenn es einen gibt ; der Knopf Karte
//  bzw. Route bleibt.
// ============================================================
import { tt } from "../../i18n.js";
import { dateLabel, revDate } from "../../lib/dates.js";
import { treffpunktTeile, treffpunktLinkLabel, treffpunktRoute } from "../../lib/treffpunkt.js";

/** Der Treffpunkt der Schichtkarte : Ort nur wenn vorhanden, ein Knopf. */
export function MaTreffpunkt({ tp }) {
  const t = treffpunktTeile(tp);
  const route = t.url ? null : treffpunktRoute(tp);
  if (!t.text && !t.url && !route) return null;
  return (
    <div className={"next-psa soft tp-zeile" + (t.text ? "" : " tp-nur-karte")} data-anker="ma-plan-treffpunkt">
      {t.text ? <span className="tp-ort">📍 {t.text}</span> : null}
      {t.url
        ? <a className="tp-link" href={t.url} target="_blank" rel="noreferrer">🗺 {tt(treffpunktLinkLabel(t.host))}</a>
        : route ? <a className="tp-link" href={route} target="_blank" rel="noreferrer">{tt("🗺 Route")}</a> : null}
    </div>
  );
}

function Zeile({ onClick, titel, children, anker }) {
  return onClick
    ? <button type="button" className="warn-zeile" data-anker={anker} title={titel} onClick={onClick}>{children}<span className="warn-zeile-pfeil" aria-hidden="true">›</span></button>
    : <div className="warn-zeile" data-anker={anker} title={titel}>{children}</div>;
}

/** Die Hinweiszeilen unter der Schichtkarte : LN und Tankbeleg, je eine Zeile. */
export function MaLnZeile({ lnFehlt = [], belege = [], onLn = null, onBeleg = null }) {
  if (!lnFehlt.length && !belege.length) return null;
  const f = lnFehlt[0];
  return (
    <div className="ma-plan-hinweise" role="status">
      {f ? <Zeile anker="ma-plan-ln-zeile" titel={tt("Bitte den LN in der App hochladen — die Warnung bleibt, bis er bearbeitet ist.")} onClick={onLn ? () => onLn(f) : null}>
        <b>{tt("LEISTUNGSNACHWEIS FEHLT")} ({lnFehlt.length})</b>
        <span className="warn-zeile-t">{f.baustelle} · {dateLabel(revDate(f.datum))}{lnFehlt.length > 1 ? " …" : ""}</span>
      </Zeile> : null}
      {belege.length ? <Zeile anker="ma-plan-beleg-zeile" titel={tt("Beleg fotografieren und in der Tank-Anfrage einreichen.")} onClick={onBeleg}>
        <b>{tt("TANKBELEG FEHLT")} ({belege.length})</b>
        <span className="warn-zeile-t">{tt("Geld wurde ausgezahlt, der Beleg fehlt noch.")}</span>
      </Zeile> : null}
    </div>
  );
}
