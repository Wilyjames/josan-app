// ============================================================
//  PLANSPIEL 1215 — la porte dans « Mein Zwilling » (clé concept:planspiel_1215).
//  AUS : le composant d'hier, tel quel (mêmes props, même rendu).
//  AN  : deux onglets au-dessus, « Mein Zwilling » (l'écran d'hier) et « Planspiel » (la ville). Le profil vient de la
//        connexion (verlaufAkteur().drole), jamais d'un choix ; un compte sans profil du bureau voit l'écran d'hier.
//  La ville (planspiel.gen.js, généré depuis la maquette validée V23) ne démarre qu'à l'ouverture de l'onglet, une seule
//  fois par session ; ensuite son conteneur est rattaché ou détaché. Styles : préfixés sous .ps1215, posés une fois.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { tt } from "../../../i18n.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { planspielAn, PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG } from "./schalter.js";
// La ville (planspiel.gen.js, ≈ 4 Mo) n'est PAS importée ici : chargée à la première ouverture de l'onglet seulement
// (O12 · finition : avant, elle entrait dans le morceau « tagesbericht » et pesait sur chaque « Mein Tagesbericht », clé AUS
// comprise). Un seul import() par session ; une erreur de chargement laisse une phrase, jamais une page blanche.
let GEN = null;
const genLaden = () => (GEN = GEN || import("./planspiel.gen.js").catch((e) => { GEN = null; throw e; }));
import { werteAus } from "./werte.js";
import { quellenLesen, rechteAus, schritteAus } from "./quellen.js";
import { alleLesen, ficheLeser } from "./leser.js";
import { einstellenBauen, eingabeAus } from "./gestenBruecke.js";
import { createRoot } from "react-dom/client";
import Einstellen from "./einstellen/Einstellen.jsx";   // O5 : l'onglet « Einstellen » d'une fiche (étape 2)

// « Du bist dran » : les entrées « dran » du lecteur des Abläufe ; null = pas lu (« nicht gelesen »), jamais une liste inventée.
// « Du bist dran » : d'abord le lecteur O1 (dossiers en cours, { art: "dran", name, nr, von, schritt, frist }) ; s'il n'a pas pu
// lire les dossiers, la lecture de « Mein Zwilling » (la même que l'écran) ; sinon null (« nicht gelesen »), jamais inventé.
const ungelesen = (r, id) => !r || (r.nichtGemessen || []).some((x) => x === id || (x && x.id === id));
export function schritteAusLesen(ablaeufe, meinZwilling = null) {
  if (!ungelesen(ablaeufe, "dran") && !ungelesen(ablaeufe, "verteilung")) {
    return (ablaeufe.eintraege || []).filter((e) => e && e.art === "dran").map((e) => ({ name: e.name || "", nr: e.nr || null, anzahl: e.von ?? e.anzahl ?? null, titel: e.schritt || e.titel || "", frist: e.frist || null }));
  }
  return schritteAus(meinZwilling);
}
// La ville a démarré : on repeint ce qui est ouvert (fiche, question) avec les données lues.
function neuMalen() {
  try { if (window.PL && window.PL.motor) window.PL.motor.liveSetzen(window.PL_APP && window.PL_APP.werte); } catch { /* ville pas prête */ }
  try { const st = window.PL_SEITE && window.PL_SEITE.stand(); if (st && st.frage) window.PL_SEITE.frage(st.frage, true); } catch { /* ville pas prête */ }
}
const heuteIso = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Tout ce que la ville reçoit, depuis les lectures existantes (pur sauf l'appel de `laden`). */
export async function appDatenLaden(app, profil, laden = quellenLesen) {
  const heute = heuteIso();
  let quellen = null; try { quellen = await laden({ profil, heute }); } catch { quellen = null; }
  const q = quellen || {};
  const lesen = alleLesen(q, { profil, heute });
  const rechte = rechteAus(q, profil);
  const w = werteAus({ soll: q.soll, regler: q.regler, selbst: q.selbst });
  app.werte = Object.keys(w).length ? w : null;
  app.meineSchritte = schritteAusLesen(lesen.ablaeufe, q.meinZwilling);
  app.lesen = lesen;
  let lesenFiche = null; try { ({ lesenFiche } = await import("../lesen/fiche.js")); } catch { lesenFiche = null; }   // O7 : un chunk à part (1,4 Mo)
  app.fiche = ficheLeser(lesenFiche, q, { profil, heute });
  app.rechte = rechte;
  const nachher = () => appDatenLaden(app, profil, laden).then(neuMalen);
  app.einstellen = einstellenBauen({ profil, quellen: q, rechte, nachher });
  // O5 : la ville pose un conteneur dans l'onglet « Einstellen » d'une fiche ; l'hôte y monte <Einstellen/> (un seul à la fois)
  const d = q.leitstand || null;
  const porten = {
    quellen: { soll: { soll: q.soll && Array.isArray(q.soll.soll) ? q.soll.soll : [], historie: d && d.historie && Array.isArray(d.historie.zeilen) ? d.historie.zeilen : [], gemessen: null },
      selbst: { lesen: q.selbst || null }, fristen: { fristen: q.regler && Array.isArray(q.regler.fristen) ? q.regler.fristen : [] },
      vertretung: { matrix: q.regler && Array.isArray(q.regler.matrix) ? q.regler.matrix : [] }, netz: { verlauf: q.netzVerlauf || null } },
    eingabeAus: (k, v) => eingabeAus(k, v, q),
    wert: (k) => (app.werte && Object.prototype.hasOwnProperty.call(app.werte, k) ? app.werte[k] : undefined),
    nachher,
  };
  app.einstellenMontieren = (el, element) => {
    try { if (app._o5) { app._o5.unmount(); app._o5 = null; } } catch { app._o5 = null; }
    if (!el) return;
    try { app._o5 = createRoot(el); app._o5.render(<Einstellen element={element} profil={profil} rechte={rechte} porten={porten} />); } catch (e) { console.error(e); }
  };
  return app;
}

let HALTER = null;
function stilSetzen(css) {
  if (!css || typeof document === "undefined" || document.getElementById("ps1215-stil")) return;
  const s = document.createElement("style"); s.id = "ps1215-stil"; s.textContent = css; document.head.appendChild(s);
}

// `blick` (O6, vues Leitstand / Regler) : "ausnahmen" | "einstellen" | undefined — posé sur app.blick avant le démarrage.
// `starten` : la porte des bancs (sans elle, la ville générée, chargée à la demande).
export function PlanspielBuehne({ profil, starten = null, laden = quellenLesen, zuMeinZwilling = null, blick = undefined }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!HALTER) { HALTER = document.createElement("div"); HALTER.className = "ps1215"; }
    if (ref.current) ref.current.appendChild(HALTER);
    const app = (typeof window !== "undefined" && window.PL_APP) || { profil, leitung: PLANSPIEL_LEITUNG.includes(profil) };
    app.zuMeinZwilling = zuMeinZwilling;
    app.blick = blick === "ausnahmen" || blick === "einstellen" ? blick : undefined;
    let lebt = true;
    if (!HALTER.firstChild) HALTER.textContent = tt("Die Stadt wird geladen …");
    Promise.resolve(starten ? { planspielStarten: starten, PS_CSS: "" } : genLaden()).then((gen) => {
      if (!lebt) return;
      stilSetzen(gen.PS_CSS);
      try { gen.planspielStarten(HALTER, app); } catch (e) { console.error(e); }
      try { window.dispatchEvent(new Event("resize")); } catch { /* sans fenêtre */ }
      // O6 : la vue Leitstand ouvre la ville sur « Überblick » (signaux, Regelkreis), la vue Regler sur « Einstellen »
      if (app.blick) setTimeout(() => { try { if (lebt && window.PL_SEITE) window.PL_SEITE.frage(app.blick === "ausnahmen" ? "ueberblick" : "stellen", true); } catch { /* ville pas prête */ } }, 0);
      // les lectures existantes, relues à CHAQUE ouverture de l'onglet : un réglage fait ailleurs se voit ici
      return appDatenLaden(app, profil, laden).then(() => { if (lebt) neuMalen(); }, () => {});
    }, () => { if (lebt && HALTER && !window.PL_LAEUFT) HALTER.textContent = tt("Die Stadt lädt gerade nicht. Prüfe die Verbindung und öffne den Reiter noch einmal."); });
    return () => { lebt = false; if (HALTER && HALTER.parentNode) HALTER.parentNode.removeChild(HALTER); };
  }, [profil, starten, laden, zuMeinZwilling, blick]);
  return <div ref={ref} className="ps1215-platz" data-anker="planspiel-1215" />;
}

// Les onglets comme ceux de la Zwilling-Steuerung : du texte, l'actif souligné d'or (jetons de l'app, clair et sombre).
const REIHE = { display: "flex", gap: "1.75rem", borderBottom: "1px solid var(--linie)", marginBottom: "1rem", overflowX: "auto" };
const KNOPF = { background: "none", border: "none", borderBottomWidth: ".125rem", borderBottomStyle: "solid", borderBottomColor: "transparent", marginBottom: "-.0625rem", padding: "0 0 .625rem", font: "inherit", fontSize: "var(--fs-lg, 1.0625rem)", cursor: "pointer", whiteSpace: "nowrap" };
const AN = { ...KNOPF, color: "var(--tinte)", fontWeight: 700, borderBottomColor: "var(--akzent)" };
const AUS = { ...KNOPF, color: "var(--tx-muted)", fontWeight: 500 };

// O12 · finition (docs/planspiel-1215/finition/RAPPORT.md) : quelques règles posées APRÈS la feuille générée et plus
// précises qu'elle (.ps1215-tor devant), pour qu'une nouvelle génération de planspiel.gen.js ne les efface pas.
//  · l'or en TEXTE sur fond clair : --akzent-tx (l'or des fonds, --akzent, ne fait que 2,4 : 1 sur blanc) ;
//  · « Der Weg der Stunde » sur la nuit : 4,1 → 4,9 : 1 ;
//  · 390 : le titre entier, la carte d'accueil sur deux boutons côte à côte, les onglets de la fiche visibles, la fiche plus haute.
export const FINITION_CSS = `.ps1215-platz{display:block;min-width:0}
.ps1215-tor .ps1215 .pl-in-app .pl-dran h4 em,.ps1215-tor .ps1215 .pl-in-app .pl-pille.wartet{color:var(--akzent-tx)}
.ps1215-tor .ps1215 .pl-svg .t-boden{fill-opacity:.62}
@media (max-width:30rem){.ps1215-tor .ps1215 .pl-in-app .pl-titel b{font-size:var(--fs-2xl)}
.ps1215-tor .ps1215 .pl-in-app .pl-start{padding-right:1.25rem}
.ps1215-tor .ps1215 .pl-in-app .pl-start>b{padding-right:1.75rem}
.ps1215-tor .ps1215 .pl-in-app .pl-start .pl-kn{padding:0 .875rem}
.ps1215-tor .ps1215 .pl-in-app .pl-reiter{flex-wrap:wrap;row-gap:0;column-gap:1rem;justify-content:flex-start}
.ps1215-tor .ps1215 .pl-in-app .pl-seite{height:min(70%,32rem)}}`;
function finitionSetzen() {
  if (typeof document === "undefined" || document.getElementById("ps1215-finition")) return;
  const s = document.createElement("style"); s.id = "ps1215-finition"; s.textContent = FINITION_CSS; document.head.appendChild(s);
}

function PlanspielReiter({ Inner, props, akteur, starten, laden }) {
  const [reiter, setReiter] = useState("zwilling");
  const [zurueck] = useState(() => () => setReiter("zwilling"));
  const profil = akteur && akteur.drole;
  const buero = PLANSPIEL_PROFILE.includes(profil);
  useEffect(() => { if (buero && reiter === "planspiel") finitionSetzen(); }, [buero, reiter]);
  if (!buero) return <Inner {...props} />;
  return (
    <div className="ps1215-tor" data-anker="planspiel-1215.tor">
      <div role="tablist" aria-label={tt("Ansicht")} style={REIHE}>
        <button type="button" role="tab" aria-selected={reiter === "zwilling"} style={reiter === "zwilling" ? AN : AUS} data-geste="planspiel-reiter-zwilling" onClick={() => setReiter("zwilling")}>{tt("Mein Zwilling")}</button>
        <button type="button" role="tab" aria-selected={reiter === "planspiel"} style={reiter === "planspiel" ? AN : AUS} data-geste="planspiel-reiter-planspiel" onClick={() => setReiter("planspiel")}>{tt("Planspiel")}</button>
      </div>
      {reiter === "planspiel" ? <PlanspielBuehne profil={profil} zuMeinZwilling={zurueck} {...(starten ? { starten } : {})} {...(laden ? { laden } : {})} /> : <Inner {...props} />}
    </div>
  );
}

/** Enveloppe « Mein Zwilling ». `an`, `akteur`, `starten`, `laden` : les portes des bancs. */
export function mitPlanspiel(Inner, { an = planspielAn, akteur = verlaufAkteur, starten = null, laden = null } = {}) {
  function MeinZwillingMitPlanspiel(props) {
    if (!an() || (props && props.eingebettet)) return <Inner {...props} />;
    let a = null; try { a = akteur(); } catch { a = null; }
    return <PlanspielReiter Inner={Inner} props={props} akteur={a} starten={starten} laden={laden} />;
  }
  return MeinZwillingMitPlanspiel;
}
