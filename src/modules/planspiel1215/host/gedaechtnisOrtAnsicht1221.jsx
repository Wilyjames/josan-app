// ============================================================
//  L6 P-V2-GEDAECHTNIS-ORT · 21.12.2026 — la VUE du lieu « Gedächtnis » (clé planspiel:v2_gedaechtnis_ort_1221 AN seulement ;
//  AUS : ce morceau n'est jamais chargé). Elle ne dessine rien de neuf : la vue d'hier du lieu (ansichtFuer("zwilling"), la même
//  qu'hier pour ce lieu, dessin compris) puis, dessous, le bloc « Was die V2 sich merkt » et ses deux parties.
//  CORRECTIF K-PS-QUART2 (21.12, garde zeit V2_HOSTS) : ce fichier n'est PAS un hôte inscrit de la V2 et la liste V2_HOSTS ne
//  change pas (COORD2 n°146). Aucun hôte inscrit n'expose la Zwilling-Steuerung (V2Steuerung) ni le relais nutzenDazu : les cinq
//  imports de src/modules/v2 sont retirés. Les deux parties disent « nicht verfügbar » (BLOQUÉ, cause : pas de voie sans nouvel
//  hôte V2). Un hôte peut toujours les fournir par les props (Ergebnis, nutzen) ; sans elles, rien n'est inventé.
//  K-PS-HOTES L6 (21.12, accord du Chef : ce fichier inscrit dans V2_HOSTS) : clé fix:l6_ecrans_v2_1221, livrée AUS.
//   AUS : le rendu ci-dessous, identique à l'octet ; aucun import() exécuté, rien de la V2 chargé.
//   AN : le bloc reçoit les écrans V2 réels (import() à la demande, version 7ccafc453d) : la Zwilling-Steuerung (V2Steuerung,
//   l'hôte unique de l'Ergebniskontrolle) et le relais nutzenDazu ; clé d'un écran AUS → une ligne dit quel Schalter.
// ============================================================
import React, { Suspense } from "react";
import InnenAnsicht from "../lesen/innen/ansicht/InnenAnsicht.jsx";
import { schalterAn } from "../../../lib/schalterKarte.js";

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
  ergebnisTippen: "Tippe unten in der Zwilling-Steuerung auf „Ergebniskontrolle“.",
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

/** Le bloc V2 (rendu seul : banc) ; `profil` = le profil de la ville (drole). `Ergebnis` / `nutzen` : fournis par un hôte
 *  seulement (aucun par défaut : ce fichier n'importe pas la V2) ; absents → la partie dit « nicht verfügbar ». */
const nie = () => false;
export function GedaechtnisV2({ profil = null, ergebnisAn = nie, nutzen = null, Ergebnis = null, aus = null } = {}) {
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
        {aus ? <p data-pg-v2-tippen="">{TEXT.ergebnisTippen}</p> : null}
        {eAn ? <Ergebnis /> : aus ? <p className="pg-v2-aus" role="note" data-aus={aus.ergebnis}>{TEXT.aus(aus.ergebnis)}</p> : <p className="pg-v2-aus" role="note" data-nicht-verfuegbar="ergebnis">{TEXT.nichtVerfuegbar} {TEXT.ergebnisWo}</p>}
      </div>
      <div className="pg-v2-teil" data-teil="nutzen">
        <h3>{TEXT.nutzen}</h3>
        <p>{TEXT.nutzenWas}</p>
        {n === LEER ? (aus ? <p className="pg-v2-aus" role="note" data-aus={aus.nutzen}>{TEXT.nutzenNicht(aus.nutzen)}</p> : <p className="pg-v2-aus" role="note" data-nicht-verfuegbar="nutzen">{TEXT.nichtVerfuegbar} {TEXT.nutzenWo}</p>) : n}
      </div>
    </section>
  );
}

/** K-PS-HOTES L6 : la clé des écrans V2 réels (exactement « an » ; illisible = AUS). */
export const ECRANS_V2_SCHALTER = "fix:l6_ecrans_v2_1221";
export function ecransV2An(lies = schalterAn) {
  try { return lies(ECRANS_V2_SCHALTER) === true; } catch { return false; }
}
let laden = null;
export function ecransV2Laden() {
  if (!laden) {
    laden = Promise.all([
      import("../../v2/ansicht/zwilling/V2Zwilling.jsx"),
      import("../../v2/ansicht/zwilling/schalter.js"),
      import("../../v2/ansicht/zwilling/steuerungEcht.jsx"),
      import("../../v2/ansicht/nutzen/V2Nutzen.jsx"),
      import("../../v2/ansicht/nutzen/schalter.js"),
    ]).then(([z, zs, ze, n, ns]) => ({ V2Steuerung: z.V2Steuerung, v2SteuerungAn: zs.v2SteuerungAn, V2_ECRAN_STEUERUNG: zs.V2_ECRAN_STEUERUNG, steuerungEchtAn: ze.steuerungEchtAn, nutzenDazu: n.nutzenDazu, V2_ECRAN_NUTZEN: ns.V2_ECRAN_NUTZEN }));
    laden.catch(() => { laden = null; });
  }
  return laden;
}
/** Le bloc avec les écrans réels (AN) : l'Ergebnis par la Zwilling-Steuerung (sa clé ou celle des données réelles), le Nutzen par son relais. */
export const GedaechtnisEcht = React.lazy(() => ecransV2Laden().then((m) => ({ default: function GedaechtnisEchtBlock({ profil = null }) {
  return <GedaechtnisV2 profil={profil} Ergebnis={m.V2Steuerung} ergebnisAn={() => m.v2SteuerungAn() || m.steuerungEchtAn()} nutzen={m.nutzenDazu} aus={{ ergebnis: m.V2_ECRAN_STEUERUNG, nutzen: m.V2_ECRAN_NUTZEN }} />;
} })));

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
    return <><B {...p} aktionen={aktionen} /><div id={BLOCK_ID}>{ecransV2An() ? <Suspense fallback={null}><GedaechtnisEcht profil={v.profil || null} /></Suspense> : <GedaechtnisV2 profil={v.profil || null} />}</div></>;
  }
  HUELLEN.set(B, GedaechtnisOrtAnsicht);
  return GedaechtnisOrtAnsicht;
}
export default mitBasis(null);
