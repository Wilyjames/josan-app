// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 — la VUE du lieu « Gedächtnis » (clé planspiel:v2_gedaechtnis_ort_1221 AN seulement ;
//  AUS : ce morceau n'est jamais chargé). Elle ne dessine rien de neuf : la vue d'hier du lieu (ansichtFuer("zwilling"), la même
//  qu'hier pour ce lieu, dessin compris) puis, dessous, le bloc « Was die V2 sich merkt » et ses deux parties.
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS) : ce fichier n'est PAS un hôte inscrit de la V2 et la liste V2_HOSTS ne
//  change pas (COORD2 n°146). Aucun hôte inscrit n'expose la Zwilling-Steuerung (V2Steuerung) ni le relais nutzenDazu : les cinq
//  imports de src/modules/v2 sont retirés. Les deux parties disent « nicht verfügbar » (BLOQUÉ, cause : pas de voie sans nouvel
//  hôte V2). Un hôte peut toujours les fournir par les props (Ergebnis, nutzen) ; sans elles, rien n'est inventé.
//  HÔTES (21.12, autorisation du Chef, LISTE-BLOQUE-HOTES-1221) : ce fichier est inscrit dans V2_HOSTS avec ses cibles exactes.
//  Clé fix:planspiel_l6_ecrans_v2_1221 (livrée AUS, pas de ligne dans plan.js) : AUS = la vue ci-dessus à l'octet, aucun module V2
//  chargé (import() dynamique, jamais exécuté) ; AN = ① la Zwilling-Steuerung (V2Steuerung, seul hôte de l'Ergebniskontrolle),
//  ② nutzenDazu (V2Nutzen.jsx) — chacun avec SES clés ; une clé aus : la ligne dit quel Schalter, jamais un écran inventé.
// ============================================================
import { useEffect, useState } from "react";
import InnenAnsicht from "../lesen/innen/ansicht/InnenAnsicht.jsx";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { GelerntHost } from "../../gedaechtnisEins1224/GelerntHost.jsx";   // ZWILLING-SMART-4 24.12 : « Das habe ich gelernt » dans la maison de la mémoire (clé zwilling:ein_gedaechtnis_1224)

export const TEXT = Object.freeze({
  titel: "Was die V2 sich merkt",
  satz: "Hier liest du, was eine Entscheidung bewirkt hat, wie sicher das belegt ist, welche Lektion daraus wird und was die V2 Josan bringt. Nur Lesen: hier wird nichts übernommen.",
  ergebnis: "Ergebnis, Beweise, Lektion",
  ergebnisWas: "Der Abend-Rückblick: was besser wurde, was offen bleibt, die sechs Beweisstufen und die Lektion.",
  nutzen: "Nutzen für Josan",
  nutzenWas: "Was die V2 bringt: zehn Messgrößen, jede gemessen oder „nicht gemessen“.",
  nichtVerfuegbar: "Hier nicht verfügbar.",
  ergebnisWo: "Die Ergebniskontrolle bleibt in der Zwilling-Steuerung erreichbar (Schaltfläche „Ergebniskontrolle“).",
  nutzenWo: "Der Nutzen bleibt im Pilot-Bildschirm erreichbar.",
  ergebnisTipp: "Tippe unten in der Zwilling-Steuerung auf „Ergebniskontrolle“.",
  aus: (k) => `Ausgeschaltet: der Schalter „${k}“ ist nicht an.`,
  nutzenNicht: (k) => `Nicht sichtbar: der Schalter „${k}“ ist nicht an, oder dein Profil ist nicht Geschäftsführung.`,
  laedt: "wird geladen …",
});

/** HÔTES (autorisation du Chef 21.12, LISTE-BLOQUE-HOTES-1221) : la clé des écrans V2 du bloc. AUS = rien chargé. */
export const ECRANS_V2_SCHALTER = "fix:planspiel_l6_ecrans_v2_1221";
export function ecransV2An(an = schalterAn) {
  try { return an(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let ecransV2 = null, ecransV2P = null;
/** Charge les écrans V2 (import() dynamique : appelé seulement sous la clé AN). */
export function ecransV2Laden() {
  if (!ecransV2P) {
    ecransV2P = Promise.all([
      import("../../v2/ansicht/zwilling/V2Zwilling.jsx"), import("../../v2/ansicht/zwilling/schalter.js"), import("../../v2/ansicht/zwilling/steuerungEcht.jsx"),
      import("../../v2/ansicht/nutzen/V2Nutzen.jsx"), import("../../v2/ansicht/nutzen/schalter.js"),
    ]).then(([z, zs, se, n, ns]) => (ecransV2 = { V2Steuerung: z.V2Steuerung, v2SteuerungAn: zs.v2SteuerungAn, V2_ECRAN_STEUERUNG: zs.V2_ECRAN_STEUERUNG,
      steuerungEchtAn: se.steuerungEchtAn, nutzenDazu: n.nutzenDazu, V2_ECRAN_NUTZEN: ns.V2_ECRAN_NUTZEN }));
    ecransV2P.catch(() => { ecransV2P = null; });
  }
  return ecransV2P;
}
/** Les écrans déjà chargés (null tant que rien n'est chargé — clé AUS : toujours null). */
export const ecransV2Stand = () => ecransV2;
function useEcransV2(an) {
  const [m, setM] = useState(null);
  useEffect(() => {
    if (!an || ecransV2) return undefined;
    let lebt = true;
    ecransV2Laden().then((x) => { if (lebt) setM(x); }, () => {});
    return () => { lebt = false; };
  }, [an]);
  return an ? (m || ecransV2) : null;
}

export const GEDAECHTNIS_ORT_CSS = `
.ps1215 .pg-v2{display:flex;flex-direction:column;gap:.75rem;margin:.75rem 0;padding:.75rem;border:1px solid var(--ps-rand2,#2A4A61);border-radius:.875rem;background:var(--flaeche-hoch,#fff);color:var(--tinte,#14212B)}
.ps1215 .pg-v2 h2{margin:0;font-size:var(--fs-lg);line-height:1.25}
.ps1215 .pg-v2 h3{margin:0;font-size:var(--fs-md);line-height:1.3}
.ps1215 .pg-v2 p{margin:0;font-size:var(--fs-sm);line-height:1.4}
.ps1215 .pg-v2-teil{display:flex;flex-direction:column;gap:.5rem;min-width:0}
.ps1215 .pg-v2-aus{padding:.5rem .75rem;border:1px dashed var(--linie,#9AAAB6);border-radius:.625rem;color:var(--tx-muted,#5B6B78)}
`;

/** Le bloc V2 (rendu seul : banc) ; `profil` = le profil de la ville (drole). `Ergebnis` / `nutzen` : fournis par un hôte
 *  seulement (aucun par défaut : ce fichier n'importe pas la V2) ; absents → la partie dit « nicht verfügbar ». */
const nie = () => false;
export function GedaechtnisV2({ profil = null, ergebnisAn = nie, nutzen = null, Ergebnis = null } = {}) {
  const LEER = <span data-pg-v2-leer="" hidden />;
  let n = LEER; try { n = typeof nutzen === "function" ? nutzen(LEER, profil ? { drole: profil } : null) : LEER; } catch { n = LEER; }
  let eAn = false; try { eAn = typeof Ergebnis === "function" && ergebnisAn() === true; } catch { eAn = false; }
  return (
    <section className="pg-v2" data-pg-v2="" aria-label={TEXT.titel}>
      <style>{GEDAECHTNIS_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pg-v2-teil" data-teil="ergebnis">
        <h3>{TEXT.ergebnis}</h3>
        <p>{TEXT.ergebnisWas}</p>
        {eAn ? <Ergebnis /> : <p className="pg-v2-aus" role="note" data-nicht-verfuegbar="ergebnis">{TEXT.nichtVerfuegbar} {TEXT.ergebnisWo}</p>}
      </div>
      <div className="pg-v2-teil" data-teil="nutzen">
        <h3>{TEXT.nutzen}</h3>
        <p>{TEXT.nutzenWas}</p>
        {n === LEER ? <p className="pg-v2-aus" role="note" data-nicht-verfuegbar="nutzen">{TEXT.nichtVerfuegbar} {TEXT.nutzenWo}</p> : n}
      </div>
    </section>
  );
}

/** Clé AN : le bloc avec les écrans V2 réels (`m` = ecransV2Laden()). */
export function GedaechtnisV2Echt({ profil = null, m }) {
  const LEER = <span data-pg-v2-leer="" hidden />;
  let n = LEER; try { n = m.nutzenDazu(LEER, profil ? { drole: profil } : null); } catch { n = LEER; }
  let eAn = false; try { eAn = m.v2SteuerungAn() === true || m.steuerungEchtAn() === true; } catch { eAn = false; }
  return (
    <section className="pg-v2" data-pg-v2="" data-pg-v2-echt="" aria-label={TEXT.titel}>
      <style>{GEDAECHTNIS_ORT_CSS}</style>
      <h2>{TEXT.titel}</h2>
      <p>{TEXT.satz}</p>
      <div className="pg-v2-teil" data-teil="ergebnis">
        <h3>{TEXT.ergebnis}</h3>
        <p>{TEXT.ergebnisWas} {TEXT.ergebnisTipp}</p>
        {eAn ? <m.V2Steuerung /> : <p className="pg-v2-aus" role="note" data-aus={m.V2_ECRAN_STEUERUNG}>{TEXT.aus(m.V2_ECRAN_STEUERUNG)}</p>}
      </div>
      <div className="pg-v2-teil" data-teil="nutzen">
        <h3>{TEXT.nutzen}</h3>
        <p>{TEXT.nutzenWas}</p>
        {n === LEER ? <p className="pg-v2-aus" role="note" data-aus={m.V2_ECRAN_NUTZEN}>{TEXT.nutzenNicht(m.V2_ECRAN_NUTZEN)}</p> : n}
      </div>
    </section>
  );
}

/** Le bloc sous la vue : clé AUS → GedaechtnisV2 (la reprise, à l'octet) ; AN → les écrans réels. */
function Block({ profil }) {
  const an = ecransV2An();
  const m = useEcransV2(an);
  if (!an) return <GedaechtnisV2 profil={profil} />;
  if (!m) return <section className="pg-v2" data-pg-v2="" aria-label={TEXT.titel}><style>{GEDAECHTNIS_ORT_CSS}</style><h2>{TEXT.titel}</h2><p data-v2-laedt="">{TEXT.laedt}</p></section>;
  return <GedaechtnisV2Echt profil={profil} m={m} />;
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
    return <><B {...p} aktionen={aktionen} /><div id={BLOCK_ID}><GelerntHost profil={v.profil || null} drole={v.profil || null} wo="stadt" /><Block profil={v.profil || null} /></div></>;
  }
  HUELLEN.set(B, GedaechtnisOrtAnsicht);
  return GedaechtnisOrtAnsicht;
}
export default mitBasis(null);
