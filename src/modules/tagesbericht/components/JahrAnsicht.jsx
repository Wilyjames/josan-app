// ============================================================
//  TAGESBERICHT · L'ANNÉE EN CARTE DE CHALEUR (lot A5, Stufe A).
//  Douze mois ; la teinte (tb-heat-0..4) suit la quote du mois, chaque
//  case montre les heures et la quote. Clic (ou Entrée) → l'onglet Monat.
//  Les chiffres : `jahresUebersicht(bericht, jahr, heute)` de logic.js ;
//  à défaut, `periodenKennzahlen` mois par mois (contrat §5).
// ============================================================
import { tt } from "../../../i18n.js";
import { formatFuer, heuteIso } from "../../../lib/dates.js";
import * as L from "../logic.js";
import { periodenKennzahlen, stundenText } from "../logic.js"; import { chiffres1216An, stundenSumme } from "../../../lib/hotfixChiffres1216.js";

const zwei = (n) => String(n).padStart(2, "0");
const letzterTag = (j, m) => new Date(Date.UTC(j, m, 0)).getUTCDate();
/** Le premier jour d'affectation de la personne (avant : hors Soll). */
const erstesAb = (bericht) => (bericht?.zuordnungen || []).map((z) => z.gueltig_ab).filter(Boolean).sort()[0] || null;

/** 0 = pas de Soll (mois à venir, avant l'affectation) ; 1 < 50 % ; 2 < 80 % ; 3 < 100 % ; 4 = tout saisi. */
function heatStufe(k) {
  if (!k || !(Number(k.soll) > 0)) return 0;
  const q = Number(k.quote) || 0;
  if (q >= 1) return 4;
  if (q >= 0.8) return 3;
  if (q >= 0.5) return 2;
  return 1;
}

/** Les douze mois (1..12) avec leurs chiffres, quelle que soit la forme rendue par logic.js. */
function jahresMonate(bericht, jahr, heute) {
  let liste = null;
  if (typeof L.jahresUebersicht === "function") liste = L.jahresUebersicht(bericht, jahr, heute);
  const ab = erstesAb(bericht);
  return Array.from({ length: 12 }, (_, i) => {
    const monat = i + 1;
    const roh = Array.isArray(liste) ? (liste.find((x) => Number(x?.monat) === monat) || liste[i]) : null;
    const k = roh ? (roh.kennzahlen || roh) : periodenKennzahlen(bericht?.tage || [],
      `${jahr}-${zwei(monat)}-01`, `${jahr}-${zwei(monat)}-${zwei(letzterTag(jahr, monat))}`, { heute, ab });
    return { monat, k: k || {} };
  });
}

/** L'année montrée : `jahr` tel quel s'il est un entier ; sinon (prop absente) celle de `heute`, ou
 *  d'aujourd'hui à Berlin — jamais une date invalide. */
function jahrBezug(jahr, heute) {
  if (jahr != null && jahr !== "" && Number.isInteger(Number(jahr))) return jahr;
  const ref = /^\d{4}-\d{2}-\d{2}$/.test(String(heute || "")) ? String(heute) : heuteIso();
  return Number(ref.slice(0, 4));
}

/**
 * @param {{ bericht:object|null, jahr:number, heute:string, onMonatOeffnen:(monat:number)=>void }} props
 */
export default function JahrAnsicht({ bericht, jahr: jahrProp, heute, onMonatOeffnen }) {
  const jahr = jahrBezug(jahrProp, heute);
  const monate = jahresMonate(bericht, jahr, heute);
  const fmt = formatFuer("de-DE", { month: "long", timeZone: "UTC" });
  return (
    <div className="tb-jahr">
      <ul className="tb-jahr-monat" aria-label={tt("Jahresübersicht") + " " + jahr}>
        {monate.map(({ monat, k }) => {
          const name = tt(fmt.format(new Date(Date.UTC(jahr, monat - 1, 1))));
          const stufe = heatStufe(k);
          const quote = Number(k.soll) > 0 ? `${Math.round((Number(k.quote) || 0) * 100)} %` : "—";
          const stunden = chiffres1216An() ? stundenSumme({ summe: k.stunden, mit: k.tageMitZeit, ohne: k.ohneZeit }).text : stundenText(Number(k.stunden) || 0);   /* FIX-CHIFFRES 16.12 G3 (hotfix:chiffres_1216) : sans heure « — », jamais « 0 Std. » ; AUS : comme hier */
          const aktuell = heute && heute.slice(0, 7) === `${jahr}-${zwei(monat)}`;
          return (
            <li key={monat}>
              <button type="button" className={"tb-jahr-zelle tb-heat-" + stufe} data-monat={monat}
                aria-current={aktuell ? "date" : undefined}
                aria-label={`${name} ${jahr}: ${tt("Quote")} ${quote}, ${stunden}` +
                  (Number(k.soll) > 0 ? `, ${Number(k.erfasst) || 0} ${tt("von")} ${Number(k.soll)} ${tt("Tagen erfasst")}` : "") +
                  ` — ${tt("Monat öffnen")}`}
                onClick={() => onMonatOeffnen?.(monat)}>
                <strong>{name}</strong>
                <span>{stunden}</span>
                <span>{quote}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <ul className="tb-legende" aria-label={tt("Legende")}>
        <li><span className="tb-legende-punkt tb-heat-0" aria-hidden="true" /> {tt("kein Soll")}</li>
        <li><span className="tb-legende-punkt tb-heat-1" aria-hidden="true" /> {tt("unter 50 %")}</li>
        <li><span className="tb-legende-punkt tb-heat-2" aria-hidden="true" /> {tt("50–79 %")}</li>
        <li><span className="tb-legende-punkt tb-heat-3" aria-hidden="true" /> {tt("80–99 %")}</li>
        <li><span className="tb-legende-punkt tb-heat-4" aria-hidden="true" /> {tt("100 %")}</li>
      </ul>
    </div>
  );
}
