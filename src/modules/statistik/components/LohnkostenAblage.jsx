// ============================================================
//  08.11.2026 · B.r33 (R3.3, Entscheid A 3pms, Option a) — DER LOHN LEGT AB.
//
//  `schreiben.lohnkosten_ablage` = master, chefin, lohn (roles.js, Inhaber
//  27.10). Die Rolle `lohn` trug das Recht, aber keiner ihrer Schirme legte
//  das Aggregat ab : der Dépôt lebte nur in der Statistik (useRentabilitaet),
//  die `lohn` nicht sieht. Dieser Baustein bringt DENSELBEN Dépôt in den
//  Lohn-Monat — dieselbe Rechnung (`useRentabilitaet`, StatistikBereich.jsx),
//  dieselbe Ablage (`lohnkostenAblegen`, lohnkosten.js, Wache
//  `torWache("lohnkosten_ablage")`), dieselbe Periodenleiste. Nichts wird neu
//  gerechnet : ein zweites Rezept ergäbe ein anderes Aggregat, und die zwei
//  Schirme würden sich gegenseitig überschreiben.
//
//  Kein Recht kommt hinzu, keins geht : wer `lohnkosten_ablage` nicht hat
//  (oder nur liest), sieht den Knopf NICHT — er fehlt, er ist nie disabled.
//  Der Dépôt geht erst auf den Geste los (`ablegen`), nie beim Öffnen.
// ============================================================
import { oderLuecke } from "../../../lib/planUngelesen.js"; import { Fragment, useState } from "react";
import { tt } from "../../../i18n.js"; import { InsBlock } from "../../gemeinsam/ImBlock.jsx";
import { darfSchreiben } from "../../../lib/roles.js";
import { useStatistik } from "../hooks.js";
import { useLeitstand } from "../../kraftstoff/hooks.js";
import { useRentabilitaet, PeriodSwitch } from "./StatistikBereich.jsx"; import GeldRuhig from "./GeldRuhig1223.jsx";
import StartIcon from "../../smart/components/StartIcon.jsx";

// c-stat 04 (11.11.2026, PR-gf-f-02) : `PeriodSwitch` est monté ici HORS de `.stk`, où vivent ses règles (styles.js:3349-3355) — ‹ › « Heute » sortaient bruts (20×22 px). Ses règles, jetons seulement, sous `.lka`.
const STIL = `.lka{display:flex;flex-direction:column;gap:var(--sp-2);margin:var(--sp-3) 0;padding:var(--sp-3);background:var(--flaeche);border:1px solid var(--linie-weich,var(--linie));border-radius:var(--r-m);color:var(--tinte);min-width:0}
@media (min-width:621px){.lka[aria-busy=true]{min-height:154px}} /* la hauteur de la carte remplie : le mois ne monte plus de 84 px pour redescendre (24.12.) */
.lka-kopf{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:var(--sp-2)}
.lka-kopf b{overflow-wrap:anywhere}
.lka small{color:color-mix(in srgb,var(--tinte) 70%,transparent);overflow-wrap:anywhere}
.lka-knopf{display:inline-flex;align-items:center;justify-content:center;gap:var(--sp-2);min-height:var(--mx-ziel,44px);height:var(--mx-ziel,44px);padding:0 var(--sp-4,16px);border-radius:var(--r-knopf,var(--r-m));border:1px solid transparent;background:var(--akzent);color:var(--auf-akzent);font:inherit;font-weight:600;cursor:pointer}
.lka-knopf:hover{background:color-mix(in srgb,var(--akzent) 88%,var(--tinte))}
.lka-knopf:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.lka-knopf:disabled{opacity:.55;cursor:not-allowed}
.lka-knopf[aria-invalid=true]{border-color:var(--st-gefahr);box-shadow:0 0 0 1px var(--st-gefahr)}
.lka-fehler{color:var(--st-gefahr)}
.lka .st-period{display:flex;justify-content:space-between;align-items:center;gap:var(--sp-3);flex-wrap:wrap;min-width:0}
.lka .st-period .seg{margin-bottom:0;flex:0 1 auto}
.lka .st-nav{display:flex;align-items:center;gap:var(--sp-2);flex-wrap:wrap}
.lka .st-nav>b{min-width:118px;text-align:center;font-variant-numeric:tabular-nums}
.lka .st-nav button{display:inline-flex;align-items:center;justify-content:center;min-width:var(--mx-ziel,44px);height:var(--mx-ziel,44px);padding:0;border:1px solid var(--linie);border-radius:var(--r-m);background:var(--flaeche);color:var(--tinte);font:inherit;font-weight:700;cursor:pointer}
.lka .st-nav button:hover{border-color:var(--akzent);color:var(--tx-gold)} /* M8 21.11 : encre or lisible au survol — l or de fond comme encre tombait à 2,36:1 en clair ; sombre réglé l. 47 */
.lka .st-nav button:focus-visible{outline:2px solid var(--fokus);outline-offset:2px}
.lka .st-nav .st-heute{padding:0 var(--sp-3)}
.lka-ok{color:var(--st-ok)}
[data-theme=dark] .lka{background:var(--flaeche);border-color:var(--linie)}
[data-theme=dark] .lka .st-nav button{background:var(--flaeche);border-color:var(--linie);color:var(--tinte)}
[data-theme=dark] .lka-knopf:hover{background:color-mix(in srgb,var(--akzent) 88%,white)}`;

/** Der Satz zum Ergebnis — `lohnkostenAblegen` rendert, was geschah ; das
 *  Schirm sagt es, statt es zu glauben (R3.3 Etappe 2). */
export function ablageSatz(stand, fehler) {   // eslint-disable-line react-refresh/only-export-components -- P058-2 : la phrase du dépôt, lue par son banc
  if (fehler) return { art: "fehler", text: tt("Nicht abgelegt") + " — " + fehler };
  if (!stand) return null;
  if (stand.geschrieben || stand.bereitsAbgelegt) return { art: "ok", text: tt("Lohnkosten-Aggregat für die Statistik abgelegt") };   // P058-2
  return { art: "info", text: tt("Nichts abzulegen") + (stand.grund ? " — " + tt(stand.grund) : "") };
}

const NurLesen = ({ children }) => <InsBlock id="lohn.lohnkosten-ablage" titel={tt("Lohnkosten für die Statistik")}>{children}</InsBlock>;
export default function LohnkostenAblage({ data, fin, fuelwk, rechnreg, ist, befund, drole, schreibRechte, nurLesen, ...p }) { return <GeldRuhig data={data} fin={fin} fuelwk={fuelwk} rechnreg={rechnreg} ist={ist} befund={befund ?? null} warten={<section className="lka" data-anker="lohn.lohnkosten-ablage" aria-busy="true" aria-label={tt("Lohnkosten für die Statistik")}><style>{STIL}</style><b>{tt("Lohnkosten für die Statistik")}</b><small role="status">{tt("Wird gerechnet …")}</small></section>}><Ablage {...p} {...{ data, fin, fuelwk, rechnreg, ist, befund, drole, schreibRechte, nurLesen }} /></GeldRuhig>; } function Ablage({ data, fin, fuelwk, rechnreg, ist, befund = null, drole, schreibRechte = null, nurLesen: nurLesenVon = null }) {
  // Wer das Recht nicht hat, liest nur : der Knopf FEHLT (nie disabled).
  const nurLesen = nurLesenVon === null ? !darfSchreiben("lohnkosten_ablage", drole, schreibRechte) : !!nurLesenVon;
  const st = useStatistik(); const ks = useLeitstand();
  const [periode, setPeriodeRoh] = useState("monat"); const [anker, setAnkerRoh] = useState(() => new Date());
  const [ablegen, setAblegen] = useState(false);
  // Eine andere Periode = ein anderes Aggregat : der Geste gilt nur der gezeigten.
  const setPeriode = (p) => { setAblegen(false); setPeriodeRoh(p); };
  const setAnker = (a) => { setAblegen(false); setAnkerRoh(a); };
  const rentab = useRentabilitaet({ data, fin, fuelwk, rechnreg, ist, st, ksAnfragen: ks.anfragen,
    periode, anker, sortBy: "gewinn", befund, ablegen: !nurLesen && ablegen });
  const satz = ablegen ? ablageSatz(rentab.ablageStand, rentab.ablageFehler) : null;
  const leer = !rentab.res || !(rentab.res.zeilen || []).length || rentab.lohnDatenFehlen;
  // Ein gesperrter Knopf sagt, WARUM (Charte premium : désactivé avec motif).
  const motiv = rentab.lohnDatenFehlen ? tt("Ohne Lohnsätze kein Aggregat — nichts abzulegen.")
    : leer ? tt(oderLuecke("Keine Einsätze in dieser Periode — nichts abzulegen."))
    : (ablegen && !satz) ? tt("Wird abgelegt …") : null;
  // Un geste de travail reste sur la page (COORD4, 24.12) ; seul qui ne fait que lire le trouve dans le bloc du bas.
  const Platz = nurLesen ? NurLesen : Fragment;
  return (
    <Platz><section className="lka no-print" data-anker="lohn.lohnkosten-ablage" aria-label={tt("Lohnkosten für die Statistik")}>
      <style>{STIL}</style>
      <div className="lka-kopf">
        <b>{tt("Lohnkosten für die Statistik")}</b>
        {!nurLesen && (
          <button type="button" className="lka-knopf" data-anker="lohn.lohnkosten-ablegen"
            disabled={!!motiv} title={motiv || undefined} aria-describedby={motiv ? "lka-motiv" : undefined} aria-invalid={satz && satz.art === "fehler" ? true : undefined}
            onClick={() => setAblegen(true)}>
            <StartIcon name="dokument" groesse={18} />{tt("Aggregat ablegen")}
          </button>
        )}
      </div>
      <PeriodSwitch periode={periode} setPeriode={setPeriode} anker={anker} setAnker={setAnker} />
      <small>{tt("Je Baustelle die Summe der Lohnkosten — ohne Einzellöhne. Die Statistik liest sie, ohne die Sätze zu sehen.")}</small>
      {!nurLesen && motiv && <small id="lka-motiv" data-anker="lohn.lohnkosten-ablage.motiv">{motiv}</small>}
      {satz && <small className={satz.art === "fehler" ? "lka-fehler" : satz.art === "ok" ? "lka-ok" : ""} role={satz.art === "fehler" ? "alert" : "status"}>{satz.text}</small>}
    </section></Platz>
  );
}
