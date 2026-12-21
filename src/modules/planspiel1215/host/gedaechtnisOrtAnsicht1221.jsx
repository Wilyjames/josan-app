// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 — la VUE du lieu « Gedächtnis » (clé planspiel:v2_gedaechtnis_ort_1221 AN seulement ;
//  AUS : ce morceau n'est jamais chargé). Elle ne dessine rien de neuf : la vue d'hier du lieu (ansichtFuer("zwilling"), la même
//  qu'hier pour ce lieu, dessin compris) puis, dessous, les écrans V2 EXISTANTS montés tels quels :
//   ① « Ergebnis, Beweise, Lektion » = la Zwilling-Steuerung (V2Steuerung, v2/ansicht/zwilling/V2Zwilling.jsx), SEUL hôte de
//      l'Ergebniskontrolle : son bouton « Ergebniskontrolle » ouvre l'écran (clés concept:v2_ecran_steuerung_1218 ou
//      concept:v2_steuerung_echt_1219, puis concept:v2_zwilling_suite_1218 et concept:v2_ergebnis_1218, les siennes) ;
//   ② « Nutzen für Josan » = nutzenDazu (v2/ansicht/nutzen/V2Nutzen.jsx, le relais de l'écran Pilot ; sa clé
//      concept:v2_ecran_nutzen_1219, Geschäftsführung / Administrator).
//  Un écran dont la clé est aus : une ligne le dit (quel Schalter), rien d'autre — jamais un écran inventé à sa place.
// ============================================================
import InnenAnsicht from "../lesen/innen/ansicht/InnenAnsicht.jsx";
import { V2Steuerung } from "../../v2/ansicht/zwilling/V2Zwilling.jsx";   // l'hôte UNIQUE de l'Ergebniskontrolle (banc ergebnis-1218 : « le lien est posé par la Steuerung »)
import { v2SteuerungAn, V2_ECRAN_STEUERUNG } from "../../v2/ansicht/zwilling/schalter.js";
import { steuerungEchtAn } from "../../v2/ansicht/zwilling/steuerungEcht.jsx";
import { nutzenDazu } from "../../v2/ansicht/nutzen/V2Nutzen.jsx";
import { V2_ECRAN_NUTZEN } from "../../v2/ansicht/nutzen/schalter.js";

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
export function GedaechtnisV2({ profil = null, ergebnisAn = steuerungDa, nutzen = nutzenDazu, Ergebnis = V2Steuerung } = {}) {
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
        {eAn ? <Ergebnis /> : <p className="pg-v2-aus" role="note" data-aus={V2_ECRAN_STEUERUNG}>{TEXT.aus(V2_ECRAN_STEUERUNG)}</p>}
      </div>
      <div className="pg-v2-teil" data-teil="nutzen">
        <h3>{TEXT.nutzen}</h3>
        <p>{TEXT.nutzenWas}</p>
        {n === LEER ? <p className="pg-v2-aus" role="note" data-aus={V2_ECRAN_NUTZEN}>{TEXT.nutzenNicht(V2_ECRAN_NUTZEN)}</p> : n}
      </div>
    </section>
  );
}

export const SPRUNG = "V2: Ergebnis · Nutzen ↓";
export const BLOCK_ID = "pg-v2-gedaechtnis";

/** La vue montée par la couche : `Basis` = la vue d'hier du lieu (ansichtFuer("zwilling") : le dessin ou la liste, telle quelle),
 *  puis le bloc V2 dessous ; dans la barre du haut (le même emplacement que « Einstellen »), un bouton qui y mène. Sans Basis :
 *  la vue générique des intérieurs. Une enveloppe par Basis (React ne remonte pas la vue). */
const HUELLEN = new WeakMap();
export function mitBasis(Basis) {
  const B = typeof Basis === "function" ? Basis : InnenAnsicht;
  if (HUELLEN.has(B)) return HUELLEN.get(B);
  function GedaechtnisOrtAnsicht(p) {
    const v = p && p.innen && p.innen.v2Gedaechtnis && typeof p.innen.v2Gedaechtnis === "object" ? p.innen.v2Gedaechtnis : {};
    const springen = () => { try { const el = typeof document !== "undefined" ? document.getElementById(BLOCK_ID) : null; if (el && typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start" }); } catch { /* rien */ } };
    const aktionen = <>{p && p.aktionen}<button type="button" className="pli-kn" data-geste="planspiel-gedaechtnis-v2" onClick={springen}>{SPRUNG}</button></>;
    return <><B {...p} aktionen={aktionen} /><div id={BLOCK_ID}><GedaechtnisV2 profil={v.profil || null} /></div></>;
  }
  HUELLEN.set(B, GedaechtnisOrtAnsicht);
  return GedaechtnisOrtAnsicht;
}
export default mitBasis(null);
