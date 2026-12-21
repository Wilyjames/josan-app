// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 — le BLOC V2 du lieu « Gedächtnis » du Planspiel (monté par
//  planspiel1215/host/gedaechtnisOrtAnsicht1221.jsx, clé planspiel:v2_gedaechtnis_ort_1221 AN seulement ; AUS : jamais chargé). Il est
//  ici, dans v2/ansicht, pour que l'hôte du Planspiel n'importe de la V2 QU'UN écran (bancs v2/zeit V2_HOSTS et lot6-konvergenz).
//  Rien de neuf n'est dessiné : les écrans V2 EXISTANTS, montés tels quels :
//   ① « Ergebnis, Beweise, Lektion » = la Zwilling-Steuerung (V2Steuerung, v2/ansicht/zwilling/V2Zwilling.jsx), SEUL hôte de
//      l'Ergebniskontrolle : son bouton « Ergebniskontrolle » ouvre l'écran (clés concept:v2_ecran_steuerung_1218 ou
//      concept:v2_steuerung_echt_1219, puis concept:v2_zwilling_suite_1218 et concept:v2_ergebnis_1218, les siennes) ;
//   ② « Nutzen für Josan » = nutzenDazu (v2/ansicht/nutzen/V2Nutzen.jsx, le relais de l'écran Pilot ; sa clé
//      concept:v2_ecran_nutzen_1219, Geschäftsführung / Administrator).
//  Un écran dont la clé est aus : une ligne le dit (quel Schalter), rien d'autre — jamais un écran inventé à sa place.
//  La Zwilling-Steuerung est PASSÉE par l'hôte (prop `Ergebnis`) : V2Zwilling.jsx atteint la paie (liste ROUGE_JSX_19_12 du banc
//  v2/__tests__/keine-paie.test.js, cliquet) — ce fichier n'en importe rien et reste sans paie.
// ============================================================
import { v2SteuerungAn, V2_ECRAN_STEUERUNG } from "../zwilling/schalter.js";
import { steuerungEchtAn } from "../zwilling/steuerungEcht.jsx";
import { nutzenDazu } from "../nutzen/V2Nutzen.jsx";
import { V2_ECRAN_NUTZEN } from "../nutzen/schalter.js";

export const TEXT = Object.freeze({
  titel: "Was die V2 sich merkt",
  satz: "Hier liest du, was eine Entscheidung bewirkt hat, wie sicher das belegt ist, welche Lektion daraus wird und was die V2 Josan bringt. Nur Lesen: hier wird nichts übernommen.",
  ergebnis: "Ergebnis, Beweise, Lektion",
  ergebnisWas: "Der Abend-Rückblick: was besser wurde, was offen bleibt, die sechs Beweisstufen und die Lektion. Tippe unten in der Zwilling-Steuerung auf „Ergebniskontrolle“.",
  nutzen: "Nutzen für Josan",
  nutzenWas: "Was die V2 bringt: zehn Messgrößen, jede gemessen oder „nicht gemessen“.",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  nutzenNicht: (k) => `Nicht sichtbar: der Schalter „${k}“ ist nicht an, oder dein Profil ist nicht Geschäftsführung.`,
});

export const GEDAECHTNIS_ORT_CSS = `
.ps1215 .pg-v2{display:flex;flex-direction:column;gap:.75rem;margin:.75rem 0;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.875rem;background:var(--flaeche-hoch,#fff);color:var(--tinte,#14212B)}
.ps1215 .pg-v2 h2{margin:0;font-size:var(--fs-lg);line-height:1.25}
.ps1215 .pg-v2 h3{margin:0;font-size:var(--fs-md);line-height:1.3}
.ps1215 .pg-v2 p{margin:0;font-size:var(--fs-sm);line-height:1.4}
.ps1215 .pg-v2-teil{display:flex;flex-direction:column;gap:.5rem;min-width:0}
.ps1215 .pg-v2-aus{padding:.5rem .75rem;border:1px dashed var(--linie,#9AAAB6);border-radius:.625rem;color:var(--tx-muted,#5B6B78)}
`;

/** Le bloc V2 (rendu seul : banc) ; `profil` = le profil de la ville (drole). `Ergebnis` : l'hôte de l'écran (la Zwilling-Steuerung). */
const steuerungDa = () => v2SteuerungAn() || steuerungEchtAn();
export function GedaechtnisV2({ profil = null, ergebnisAn = steuerungDa, nutzen = nutzenDazu, Ergebnis = null } = {}) {
  const LEER = <span data-pg-v2-leer="" hidden />;
  let n = LEER; try { n = nutzen(LEER, profil ? { drole: profil } : null); } catch { n = LEER; }
  let eAn = false; try { eAn = ergebnisAn() === true; } catch { eAn = false; }
  return (
    <section className="pg-v2" data-pg-v2="" aria-label={TEXT.titel}>
      <style>{GEDAECHTNIS_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pg-v2-teil" data-teil="ergebnis">
        <h3>{TEXT.ergebnis}</h3>
        <p>{TEXT.ergebnisWas}</p>
        {eAn && typeof Ergebnis === "function" ? <Ergebnis /> : <p className="pg-v2-aus" role="note" data-aus={V2_ECRAN_STEUERUNG}>{TEXT.aus(V2_ECRAN_STEUERUNG)}</p>}
      </div>
      <div className="pg-v2-teil" data-teil="nutzen">
        <h3>{TEXT.nutzen}</h3>
        <p>{TEXT.nutzenWas}</p>
        {n === LEER ? <p className="pg-v2-aus" role="note" data-aus={V2_ECRAN_NUTZEN}>{TEXT.nutzenNicht(V2_ECRAN_NUTZEN)}</p> : n}
      </div>
    </section>
  );
}
