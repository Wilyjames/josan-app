// ============================================================
//  PLANSPIEL 1215 — la porte dans « Mein Zwilling » (clé concept:planspiel_1215).
//  AUS : le composant d'hier, tel quel (mêmes props, même rendu).
//  AN  : deux onglets au-dessus, « Mein Zwilling » (l'écran d'hier) et « Planspiel » (la ville). Le profil vient de la
//        connexion (verlaufAkteur().drole), jamais d'un choix ; un compte sans profil du bureau voit l'écran d'hier.
//  La ville (planspiel.gen.js, généré depuis la maquette validée V23) ne démarre qu'à l'ouverture de l'onglet, une seule
//  fois par session ; ensuite son conteneur est rattaché ou détaché. Styles : préfixés sous .ps1215, posés une fois.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../i18n.js";
import { verlaufAkteur } from "../../lib/verlauf.js";
import { planspielAn, PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG } from "./schalter.js";
import { PS_CSS, planspielStarten } from "./planspiel.gen.js";

let HALTER = null;
function stilSetzen() {
  if (typeof document === "undefined" || document.getElementById("ps1215-stil")) return;
  const s = document.createElement("style"); s.id = "ps1215-stil"; s.textContent = PS_CSS; document.head.appendChild(s);
}

export function PlanspielBuehne({ profil, starten = planspielStarten }) {
  const ref = useRef(null);
  useEffect(() => {
    stilSetzen();
    if (!HALTER) { HALTER = document.createElement("div"); HALTER.className = "ps1215"; }
    if (ref.current) ref.current.appendChild(HALTER);
    try { starten(HALTER, { profil, leitung: PLANSPIEL_LEITUNG.includes(profil) }); } catch (e) { console.error(e); }
    try { window.dispatchEvent(new Event("resize")); } catch { /* sans fenêtre */ }
    return () => { if (HALTER && HALTER.parentNode) HALTER.parentNode.removeChild(HALTER); };
  }, [profil, starten]);
  return <div ref={ref} className="ps1215-platz" data-anker="planspiel-1215" />;
}

// Les onglets comme ceux de la Zwilling-Steuerung : du texte, l'actif souligné d'or (jetons de l'app, clair et sombre).
const REIHE = { display: "flex", gap: "1.75rem", borderBottom: "1px solid var(--linie)", marginBottom: "1rem", overflowX: "auto" };
const KNOPF = { background: "none", border: "none", borderBottomWidth: 2, borderBottomStyle: "solid", borderBottomColor: "transparent", marginBottom: "-1px", padding: "0 0 .625rem", font: "inherit", fontSize: "var(--fs-lg, 1.0625rem)", cursor: "pointer", whiteSpace: "nowrap" };
const AN = { ...KNOPF, color: "var(--tinte)", fontWeight: 700, borderBottomColor: "var(--akzent)" };
const AUS = { ...KNOPF, color: "var(--tx-muted)", fontWeight: 500 };

function PlanspielReiter({ Inner, props, akteur, starten }) {
  const [reiter, setReiter] = useState("zwilling");
  const profil = akteur && akteur.drole;
  if (!PLANSPIEL_PROFILE.includes(profil)) return <Inner {...props} />;
  return (
    <div className="ps1215-tor" data-anker="planspiel-1215.tor">
      <div role="tablist" aria-label={tt("Ansicht")} style={REIHE}>
        <button type="button" role="tab" aria-selected={reiter === "zwilling"} style={reiter === "zwilling" ? AN : AUS} data-geste="planspiel-reiter-zwilling" onClick={() => setReiter("zwilling")}>{tt("Mein Zwilling")}</button>
        <button type="button" role="tab" aria-selected={reiter === "planspiel"} style={reiter === "planspiel" ? AN : AUS} data-geste="planspiel-reiter-planspiel" onClick={() => setReiter("planspiel")}>{tt("Planspiel")}</button>
      </div>
      {reiter === "planspiel" ? <PlanspielBuehne profil={profil} {...(starten ? { starten } : {})} /> : <Inner {...props} />}
    </div>
  );
}

/** Enveloppe « Mein Zwilling ». `an`, `akteur`, `starten` : les portes des bancs. */
export function mitPlanspiel(Inner, { an = planspielAn, akteur = verlaufAkteur, starten = null } = {}) {
  function MeinZwillingMitPlanspiel(props) {
    if (!an() || (props && props.eingebettet)) return <Inner {...props} />;
    let a = null; try { a = akteur(); } catch { a = null; }
    return <PlanspielReiter Inner={Inner} props={props} akteur={a} starten={starten} />;
  }
  return MeinZwillingMitPlanspiel;
}
