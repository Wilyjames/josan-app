// 24.12.2026 (COORD, nach dem Entscheid vom 23.12.) — WER IM VORJAHR MEHR URLAUB GENOMMEN HAT ALS IHM ZUSTAND.
//  Der Jahreswechsel zieht diese Tage nicht von selbst ab : der Übertrag bleibt 0. Hier wird es gesagt, und wer das Konto ändern darf, entscheidet je Person.
//  Rein. Die Zahl steht schon im Konto : `dezemberStand.rest`, der Rest am 31.12. (urlaubJahresregeln.js). Es gibt kein neues Feld.
import { urlaubKontoAnzeige, verdraengteUrlaubstage } from "./logic.js";
import { mitSpaeterKrankheit, uebertragMinusAn } from "./urlaubJahresregeln.js";

/** Ausgetreten vor diesem Jahr und nicht wieder da : im neuen Jahr gibt es nichts abzuziehen. */
const weg = (m, jahr) => { const a = String((m && m.austritt) || ""), e = String((m && m.eintritt) || ""); return /^\d{4}-/.test(a) && +a.slice(0, 4) < jahr && !(e > a); };

/** [{ ma, vorjahr, tage, gebucht, abgezogen, ziel }] : `ziel` = der Übertrag, den « abziehen » schreibt. */
export function zuVielGenommen({ mitarbeiter = [], urlaubKonto = {}, now = new Date(), kontoOpts = () => ({}) }) {
  const jahr = now.getFullYear();
  return (mitarbeiter || []).flatMap((ma) => {
    const roh = ma && (urlaubKonto || {})[ma.id]; if (!roh || weg(ma, jahr)) return [];
    const gebucht = +roh.jahr === jahr; if (!gebucht && +roh.jahr !== jahr - 1) return [];
    const opts = kontoOpts(ma.id) || {}, k = gebucht ? roh : urlaubKontoAnzeige(roh, now, opts).konto, st = k.dezemberStand;
    if (!st || +st.jahr !== jahr - 1 || !(+st.rest < 0)) return [];
    const u = +k.uebertrag || 0, abgezogen = u === +st.rest; if (u && !abgezogen) return [];   // eine andere Zahl von Hand : schon entschieden
    const tage = -((gebucht ? mitSpaeterKrankheit(k, opts.belegtDurch, verdraengteUrlaubstage) : k).dezemberStand.rest);
    return tage > 0 ? [{ ma, vorjahr: jahr - 1, tage, gebucht, abgezogen, ziel: +st.rest }] : [];
  });
}

export const kannAbziehen = () => uebertragMinusAn();
/** « 2 Personen haben 2026 mehr Urlaub genommen als ihnen zustand. » */
export const zuVielSatz = (n, vorjahr, tt = (x) => x) => (n === 1 ? `${tt("1 Person hat")} ${vorjahr} ${tt("mehr Urlaub genommen, als ihr zustand.")}` : `${n} ${tt("Personen haben")} ${vorjahr} ${tt("mehr Urlaub genommen, als ihnen zustand.")}`);
