// ============================================================
//  Wortlaut 455, lot C (08.10.2026) — L'HÔTE DE « Was hat Josan verhindert ? ».
//  (Concept V5 SMART V2 §9 et §12.6.)
//
//  BilanzSchirm était écrit et testé, et monté par son seul banc. Il vit
//  maintenant dans la Lage de l'Administrator, de la Geschäftsführung, du
//  Teamleiter et du Qualitätsmanagement. Ce composant choisit la SEMAINE
//  (les photos gardées, la plus récente d'abord, en une rangée bornée qui
//  défile), calcule le bilan par `bilanzDerWoche` et le passe à l'écran.
//
//  IL NE CALCULE RIEN D'AUTRE. Sans photo, il le dit : « Noch keine
//  Momentaufnahme », et le bilan reste « nicht gemessen ».
// ============================================================
import { useMemo, useState } from "react";
import { tt } from "../../../i18n.js";
import BilanzSchirm from "./BilanzSchirm.jsx";
import { bilanzZeitraeume, bilanzDerWoche } from "../../../lib/smart/bilanzWoche.js";
import { smartSchalterAn, SMART_SCHALTER } from "../schalter.js"; import BilanzStunden from "../../zwillingRegler/r36/BilanzStunden.jsx";   // GF-06 part smart ; Z1 raccordement 6 (13.12) : heures sauvées, clé zwilling:raccord_36_1213 (AUS : rien)

/**
 * @param {object} p
 * @param {Array|null} p.wochen      les photos (`useBilanzWochen`), `null` = non lues
 * @param {Array|null} p.fileJetzt   la file vivante, `null` = non lue
 * @param {Array|null} p.verlauf     le journal, `null` = non lu
 * @param {Array|null} p.aufschuebe  les reports et refus, `null` = non lus
 * @param {Array|null} p.akten       les décisions nommées, `null` = non lues
 * @param {string}     [p.jetzt]
 */
export default function BilanzWoche({ wochen = null, fileJetzt = null, verlauf = null,
  aufschuebe = null, akten = null, jetzt = undefined }) {
  const zeitraeume = useMemo(() => bilanzZeitraeume(wochen, { jetzt }), [wochen, jetzt]);
  const [gewaehlt, setGewaehlt] = useState(null);
  const z = Array.isArray(zeitraeume) && zeitraeume.length
    ? (zeitraeume.find((x) => x.woche === gewaehlt) || zeitraeume[0]) : null;
  const bilanz = useMemo(() => (z ? bilanzDerWoche(z, { fileJetzt, verlauf, aufschuebe, akten }) : null),
    [z, fileJetzt, verlauf, aufschuebe, akten]);

  return (
    <section className="bzw" data-anker="bilanz.tor" aria-label={tt("Was hat Josan verhindert?")}>
      {zeitraeume === null
        ? <p className="bz-leer" data-anker="bilanz.wochen-ungelesen">{tt("Die Momentaufnahmen wurden nicht gelesen.")}</p>
        : !zeitraeume.length
          ? <p className="bz-leer" data-anker="bilanz.wochen-leer">{tt("Noch keine Momentaufnahme: sie wird beim ersten Öffnen der Woche angelegt.")}</p>
          : (
            <div className="bzw-wochen" role="tablist" data-anker="bilanz.wochen" aria-label={tt("Woche")}>
              {zeitraeume.map((x) => (
                <button key={x.woche} type="button" role="tab" aria-selected={x === z}
                  className={"bzw-woche" + (x === z ? " bzw-woche-an" : "")}
                  data-anker="bilanz.woche" data-woche={x.woche}
                  onClick={() => setGewaehlt(x.woche)}>
                  {tt("KW")} {x.kw != null ? String(x.kw).padStart(2, "0") : x.woche}
                </button>
              ))}
            </div>
          )}
      {smartSchalterAn(SMART_SCHALTER.BILANZ_LUECKE) && z && Array.isArray(z.luecken) && z.luecken.length > 0 && <p className="bz-leer" data-anker="bilanz.luecke">{`${tt("Keine Momentaufnahme")}: ${z.luecken.map((l) => `${tt("KW")} ${String(l.kw).padStart(2, "0")}`).join(", ")}`}</p>}<BilanzStunden bilanz={bilanz} vorher={z && Array.isArray(z.vorher) ? z.vorher : null} /><BilanzSchirm bilanz={bilanz} />   {/* K4 · Audit 27-9 : la semaine sans photo est nommée — le Zeitraum ci-dessous la couvre en silence sinon */}
    </section>
  );
}
