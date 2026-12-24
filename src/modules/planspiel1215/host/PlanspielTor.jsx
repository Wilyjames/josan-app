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
import { planspielAn, PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG, pupitreAn } from "./schalter.js"; import { pulsStarten } from "./puls.js";   /* JUMEAU LIVE 1218 (planspiel:jumeau_live_1218 ; AUS : rien) */ import { ohneFakezahlenAn } from "./schalter.js";   /* HOTFIX 19.12. fix:planspiel_keine_fakezahlen_1219 (AUS : rien) */ import { FassungKnopf, fassungZeigen } from "./fassungKnopf1223.jsx";   /* FASSUNG 1223 (planspiel:fassung_1223 ; AUS : null, rien) */ import { zwillingModulAn, STADT, UEBERBLICK, seiteHalten, teilHoeren, teilLesen, teilSetzen } from "../../../lib/zwillingModul1224.js";   /* nav:zwilling_modul_1224 : les onglets sont sur la ligne du Ressort (AUS : ici, comme hier) */
// La ville (planspiel.gen.js, ≈ 4 Mo) n'est PAS importée ici : chargée à la première ouverture de l'onglet seulement
// (O12 · finition : avant, elle entrait dans le morceau « tagesbericht » et pesait sur chaque « Mein Tagesbericht », clé AUS
// comprise). Un seul import() par session ; une erreur de chargement laisse une phrase, jamais une page blanche.
let GEN = null;
const genLaden = () => (GEN = GEN || import("./planspiel.gen.js").catch((e) => { GEN = null; throw e; }));
import { neuMalen } from "./neuMalen.js"; import { planZielDa } from "./plan1222/profile/planZiel.js"; import { heuteLaden } from "./plan1222/heute/platz.js"; import { V2StadtTor } from "../../v2/ansicht/stadt/stadtHost.jsx";   /* V2 (concept:v2_ecran_stadt_1217 ; AUS : rien, rien chargé) */
// PUPITRE 1217 · purge des Modelle v1 (K8, « les anciens Abläufe complètement effacés ») : la liste générée
// (src/lib/altWeg1217.gen.json, déjà dans l'app par netzVorschlaege.js) posée sur app.ohneAlt SEULEMENT clé pupitre AN ;
// la ville (adapter.js) filtre alors ablaeufe, starter, rattachement, registre et moteur. Clé AUS : rien n'est chargé ni posé.
export const altLaden = (an) => (an() ? import("../../../lib/altWeg1217.gen.json").then((m) => new Set(((m.default || m).alt) || []), () => null) : Promise.resolve(null));
// Les données de la ville (quellen.js, lecteurs, pont des gestes, O5) : chargées PAR import() à l'ouverture de l'onglet seulement
// (clé AUS : rien de tout cela dans les morceaux de l'app). Un seul import() ; une erreur laisse la ville sans données (« nicht gelesen »).
let DATEN = null;
const datenLaden = () => (DATEN = DATEN || import("./spaet.js").catch((e) => { DATEN = null; throw e; }));
/** Tout ce que la ville reçoit, depuis les lectures existantes. `laden` : la porte des bancs (sinon quellenLesen). */
export async function appDatenLaden(app, profil, laden = null) {
  const M = await datenLaden();
  return M.appDatenLaden(app, profil, laden || M.quellenLesen);
}

let HALTER = null;
function stilSetzen(css) {
  if (!css || typeof document === "undefined" || document.getElementById("ps1215-stil")) return;
  const s = document.createElement("style"); s.id = "ps1215-stil"; s.textContent = css; document.head.appendChild(s);
}

// `blick` (O6, vues Leitstand / Regler) : "ausnahmen" | "einstellen" | undefined — posé sur app.blick avant le démarrage.
// `starten` : la porte des bancs (sans elle, la ville générée, chargée à la demande).
export function PlanspielBuehne({ profil, starten = null, laden = null, zuMeinZwilling = null, blick = undefined, altAn = pupitreAn }) {
  const ref = useRef(null); useEffect(() => pulsStarten(), []);   // JUMEAU LIVE 1218 : le pouls, démarré au montage, arrêté au démontage (AUS : aucun abonnement, aucune minuterie)
  useEffect(() => {
    if (!HALTER) { HALTER = document.createElement("div"); HALTER.className = "ps1215"; }
    if (ref.current) ref.current.appendChild(HALTER);
    const app = (typeof window !== "undefined" && window.PL_APP) || { profil, leitung: PLANSPIEL_LEITUNG.includes(profil) };   if (ohneFakezahlenAn()) app.ohneFakezahlen = true; else if (app.ohneFakezahlen) delete app.ohneFakezahlen;   // HOTFIX 19.12. fix:planspiel_keine_fakezahlen_1219 : la marque AVANT planspielStarten (AUS : rien)
    app.zuMeinZwilling = zuMeinZwilling;
    app.blick = blick === "ausnahmen" || blick === "einstellen" ? blick : undefined;
    let lebt = true;
    if (!HALTER.firstChild) HALTER.textContent = tt("Die Stadt wird geladen …");
    Promise.all([starten ? { planspielStarten: starten, PS_CSS: "" } : genLaden(), altLaden(altAn), heuteLaden(datenLaden)]).then(([gen, alt, heute]) => {
      if (!lebt) return;
      if (alt) app.ohneAlt = alt; else if (app.ohneAlt) delete app.ohneAlt; if (heute && !app.heute) app.heute = heute;   // PLAN 1222 (fix:planspiel_stand_heute_1222 ; AUS : null, rien)
      stilSetzen(gen.PS_CSS);
      try { gen.planspielStarten(HALTER, app); } catch (e) { console.error(e); }
      try { window.dispatchEvent(new Event("resize")); } catch { /* sans fenêtre */ }
      // O6 : la vue Leitstand ouvre la ville sur « Überblick » (signaux, Regelkreis), la vue Regler sur « Einstellen »
      if (app.blick) setTimeout(() => { try { if (lebt && window.PL_SEITE) window.PL_SEITE.frage(app.blick === "ausnahmen" ? "ueberblick" : "stellen", true); } catch { /* ville pas prête */ } }, 0);
      // les lectures existantes, relues à CHAQUE ouverture de l'onglet : un réglage fait ailleurs se voit ici
      return appDatenLaden(app, profil, laden).then(() => { if (lebt) neuMalen(); }, () => {});
    }, () => { if (lebt && HALTER && !window.PL_LAEUFT) HALTER.textContent = tt("Die Stadt lädt gerade nicht. Prüfe die Verbindung und öffne den Reiter noch einmal."); });
    return () => { lebt = false; if (HALTER && HALTER.parentNode) HALTER.parentNode.removeChild(HALTER); };
  }, [profil, starten, laden, zuMeinZwilling, blick, altAn]);
  return <div ref={ref} className="ps1215-platz" data-anker="planspiel-1215" />;
}

// HOTFIX 16.12 (Chefin) : la barre d'onglets horizontale de chaque module (.seg2, boutons .on), plus du texte nu.
const REIHE = { marginBottom: "1rem" }, WEG = { display: "none" };

// O12 · finition (docs/planspiel-1215/finition/RAPPORT.md) : quelques règles posées APRÈS la feuille générée et plus
// précises qu'elle (.ps1215-tor devant), pour qu'une nouvelle génération de planspiel.gen.js ne les efface pas.
//  · (16.12 : le cadre est nuit) les étiquettes en cyan de l'Entwurf (--akzent-tx), l'or (--ps-gold) pour la Stunde, « wartet » en orange ;
//  · « Der Weg der Stunde » sur la nuit : 4,1 → 4,9 : 1 ;
//  · 390 : le titre entier, la carte d'accueil sur deux boutons côte à côte, les onglets de la fiche visibles, la fiche plus haute.
//  · la couche « téléphone premium » (html[data-tel-premium]) ne touche pas le Planspiel : sa marge de défilement sur [id] est remise à 0.
//  · HOTFIX 16.12 (Chefin, « tout en NOIR comme sur l'Entwurf, premium ») : le cadre de la ville était repeint aux jetons de
//    l'app (--flaeche, --tinte, --akzent …, clairs en thème clair). Ici, SOUS .ps1215 seulement, ces jetons prennent la nuit de
//    l'Entwurf (plan/plan.css V23) : en-tête, fiche, onglets, barre des questions, cartes et boutons redeviennent ceux de la maquette,
//    en clair comme en sombre. Hors de .ps1215 (onglets .seg2, reste de l'app) : rien ne change.
const NACHT = `--ps-nacht:#08121B;--ps-nacht2:#0B1722;--ps-glas:rgba(9,19,28,.95);--ps-kn:#13283A;--ps-kn2:#1A3549;--ps-rand:#1D3549;--ps-rand2:#2A4A61;
--ps-hell:#E9FBFF;--ps-cyan:#9FEAFF;--ps-hell-tx:#06141D;--ps-gold:#FFD27A;--ps-schatten:0 1rem 2.5rem rgba(2,6,10,.55);--ps-schatten2:0 1.5rem 4rem rgba(2,6,10,.6);
--grund:var(--ps-nacht);--flaeche:var(--ps-glas);--flaeche-hoch:var(--ps-kn);--linie:var(--ps-rand);
--tinte:#F2F7FA;--tx-body:#B9CEDC;--tx-muted:#8FA6B8;
--akzent:var(--ps-gold);--akzent-tx:var(--ps-cyan);--akzent-tinte:var(--ps-hell-tx);--akzent-weich:rgba(255,210,122,.12);--akzent-weich-2:var(--ps-gold);--akzent-fl:rgba(255,210,122,.14);
--st-ok:#3DDC97;--st-ok-fl:rgba(61,220,151,.14);--st-warn:#FFB547;--st-warn-fl:rgba(255,181,71,.14);
--st-gefahr:#FF6B5E;--st-gefahr-fl:rgba(255,107,94,.14);--st-info:#7CC0FF;--st-info-fl:rgba(124,192,255,.14);color-scheme:dark`;
const P = ".ps1215-tor .ps1215 .pl-in-app";
const NACHT_CSS = `.ps1215-tor[data-ps-tor="planspiel"]{${NACHT};background:var(--ps-nacht);border:1px solid #16293A;border-radius:1.25rem;padding:.375rem;box-shadow:var(--ps-schatten)}
.ps1215-tor[data-ps-tor="planspiel"] .seg2{background:var(--ps-kn);box-shadow:inset 0 0 0 1px #25435A}
.ps1215-tor[data-ps-tor="planspiel"] .seg2 button{color:var(--tx-body)}
.ps1215-tor[data-ps-tor="planspiel"] .seg2 button:hover{color:var(--tinte)}
.ps1215-tor[data-ps-tor="planspiel"] .seg2 button.on{background:var(--ps-hell);color:var(--ps-hell-tx);box-shadow:none}
.ps1215-tor .ps1215{${NACHT};display:block;background:var(--ps-nacht)}
${P} .pl-kopf{background:linear-gradient(180deg,var(--ps-nacht2),var(--ps-nacht));border:1px solid #16293A;box-shadow:none}
${P} .pl-titel span{color:var(--tx-body)}
${P} .pl-buehne{border-color:#16293A}
${P} .pl-wk,${P} .pl-wk.finden,${P} .pl-wk-g{background:var(--ps-kn);border-color:#25435A;color:#E8F0F6;box-shadow:none}
${P} .pl-wk.finden{color:var(--tx-body)}
${P} .pl-wk-g .pl-wk{background:transparent}
${P} .pl-wk:hover,${P} .pl-wk-g .pl-wk:hover,${P} .pl-wk.finden:hover{background:var(--ps-kn2);border-color:#3A6280;color:var(--tinte)}
${P} .pl-wk-g .pl-wk+.pl-wk{border-left-color:#25435A}
${P} .pl-wk.voll{background:var(--ps-kn);border:1px solid #25435A;color:#E8F0F6;opacity:1}
${P} .pl-wk.voll:hover{background:var(--ps-kn2);border-color:#3A6280;opacity:1}
${P} .pl-wk.voll svg{color:var(--ps-cyan)}
${P} .pl-kn{background:var(--ps-kn);border:1px solid #25435A;color:#E8F0F6}
${P} .pl-kn:hover{background:var(--ps-kn2);border-color:#3A6280}
${P} .pl-kn.haupt,${P} .pl-start .pl-kn.haupt{background:var(--ps-hell);border-color:var(--ps-hell);color:var(--ps-hell-tx);box-shadow:0 .375rem 1rem rgba(233,251,255,.12)}
${P} .pl-kn.haupt svg{color:var(--ps-hell-tx)}
${P} .pl-start .pl-kn:not(.haupt){background:var(--ps-kn);border-color:#25435A;color:#E8F0F6;box-shadow:none}
${P} .pl-start,${P} .pl-zeichen{background:var(--ps-glas);border-color:var(--ps-rand2);box-shadow:var(--ps-schatten);backdrop-filter:blur(.5rem);-webkit-backdrop-filter:blur(.5rem)}
${P} .pl-start{background:var(--ps-glas)}
${P} .pl-start::before{content:none}
${P} .pl-start-k i{color:var(--ps-cyan);box-shadow:inset 0 0 0 1px rgba(159,234,255,.35)}
${P} .pl-start .pl-kn:not(.haupt) svg{color:var(--tx-body)}
${P} .pl-start .pl-zu{background:var(--ps-kn);border-color:#25435A;color:var(--tx-body)}
${P} .pl-start-k i{background:var(--ps-kn)}
${P} .pl-fragen{background:rgba(9,19,28,.94);border-color:var(--ps-rand);box-shadow:var(--ps-schatten);backdrop-filter:blur(.5rem);-webkit-backdrop-filter:blur(.5rem)}
${P} .pl-fragen button{color:var(--tx-body)}
${P} .pl-fragen button svg{color:var(--tx-muted)}
${P} .pl-fragen button:hover{background:var(--ps-kn);color:var(--tinte)}
${P} .pl-fragen button.an,${P} .pl-fragen button[aria-pressed="true"]{background:var(--ps-hell);color:var(--ps-hell-tx);box-shadow:none}
${P} .pl-fragen button.an svg{color:var(--ps-hell-tx)}
${P} .pl-seite{background:rgba(9,19,28,.97);border-color:var(--ps-rand);box-shadow:var(--ps-schatten2);backdrop-filter:blur(.75rem);-webkit-backdrop-filter:blur(.75rem)}
${P} .pl-blatt-f{background:var(--ps-nacht2);border-top-color:var(--ps-rand)}
${P} .pl-reiter{border-bottom-color:var(--ps-rand)}
${P} .pl-reiter button.an{color:var(--tinte);border-bottom-color:var(--ps-cyan)}
${P} .pl-reiter em{background:rgba(159,234,255,.12);color:var(--ps-cyan)}
${P} .pl-blatt .pl-dz,${P} .pl-frage .pl-dz{background:#101F2B;border-color:#1C3345}
${P} .pl-blatt .pl-dz:hover,${P} .pl-frage .pl-dz:hover{background:var(--ps-kn);border-color:#3A6280}
.ps1215-tor .ps1215 .pl.pl-in-app.pl-voll{background:var(--ps-nacht)}
@media (min-width:47.5rem){.ps1215-tor .ps1215 .pl-in-app:has(.pl-seite:not([hidden])) .pl-zeichen{bottom:4.75rem}}
@media (min-width:30.0625rem){${P} .pl-start{width:min(22rem,calc(100% - 1.5rem))}${P} .pl-start div{flex-wrap:nowrap}${P} .pl-start .pl-kn{padding:0 .875rem;white-space:nowrap}}
@media (max-width:30rem){.ps1215-tor[data-ps-tor="planspiel"]{padding:.1875rem;border-radius:1rem}
${P} .pl-titel b{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.15}
${P} .pl-start{bottom:4.5rem;max-height:calc(100% - 6rem)}
${P} .pl-fragen button{font-size:var(--fs-xs);gap:.125rem}}`;
export const FINITION_CSS = NACHT_CSS + `
.ps1215-platz{display:block;min-width:0}
.ps1215-tor .ps1215 [id]{scroll-margin-top:0}
.ps1215-tor .ps1215 .pl-in-app .pl-dran h4 em{color:var(--ps-gold)}
.ps1215-tor .ps1215 .pl-in-app .pl-pille.wartet{color:var(--st-warn)}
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

// PUPITRE 1217 (clé planspiel:pupitre_1217) : le Steuerpult sous la ville, dans SON morceau (Pupitre.jsx + son relevé),
// chargé par import() seulement clé AN : clé AUS, ce composant n'est pas rendu (null) et rien n'est téléchargé de plus.
let PULT = null;
const pultLaden = () => (PULT = PULT || import("./pupitre/Pupitre.jsx").catch((e) => { PULT = null; throw e; }));
function PultPlatz({ profil, pult = null }) {
  const [C, setC] = useState(() => pult);
  useEffect(() => { if (C) return undefined; let lebt = true; pultLaden().then((M) => { if (lebt && M.default) setC(() => M.default); }, () => {}); return () => { lebt = false; }; }, [C]);
  return C ? <C profil={profil} /> : null;
}

function PlanspielReiter({ Inner, props, akteur, starten, laden, pult, pultAn }) {
  const [reiter, setReiter] = useState(() => (planZielDa() ? "planspiel" : "zwilling"));   // PLAN 22.12 : « Im Planspiel zeigen » d'un écran ; AUS : toujours « zwilling »
  const [zurueck] = useState(() => () => { setReiter("zwilling"); if (zwillingModulAn()) teilSetzen(UEBERBLICK); });
  const profil = akteur && akteur.drole;
  const buero = PLANSPIEL_PROFILE.includes(profil);
  useEffect(() => { if (buero && reiter === "planspiel") finitionSetzen(); }, [buero, reiter]);
  // Les trois onglets sont sur la ligne du Ressort (gemeinsam/ZentraleBand.jsx) : cette page suit l'état commun. La nouvelle ville s'ouvre par einstieg/Direkt.jsx ; l'ancienne, ici.
  const modul = buero && zwillingModulAn(), neueStadt = modul && fassungZeigen(profil);
  useEffect(() => {
    if (!modul) return undefined;
    const folgen = () => { if (teilLesen() === UEBERBLICK) setReiter("zwilling"); else if (!neueStadt) setReiter("planspiel"); };
    if (planZielDa()) teilSetzen(STADT);
    const los = seiteHalten(); folgen(); const ab = teilHoeren(folgen);
    return () => { ab(); los(); };
  }, [modul, neueStadt]);
  const waehlen = (r) => { setReiter(r); if (modul) teilSetzen(r === "planspiel" ? STADT : UEBERBLICK); };
  if (!buero) return <Inner {...props} />;
  return (
    <div className="ps1215-tor" data-anker="planspiel-1215.tor" data-ps-tor={reiter}>
      <div role="tablist" aria-label={tt("Ansicht")} className="seg2" style={modul ? WEG : REIHE}>
        <button type="button" role="tab" aria-selected={reiter === "zwilling"} className={reiter === "zwilling" ? "on" : ""} data-geste="planspiel-reiter-zwilling" onClick={() => waehlen("zwilling")}>{tt("Mein Überblick")}</button>
        <button type="button" role="tab" aria-selected={reiter === "planspiel"} className={reiter === "planspiel" ? "on" : ""} data-geste="planspiel-reiter-planspiel" onClick={() => waehlen("planspiel")}>{tt("Digitaler Zwilling")}</button>
      </div>{modul ? null : <FassungKnopf profil={profil} />}{/* FASSUNG 1223 */}
      {reiter === "planspiel" ? <PlanspielBuehne profil={profil} zuMeinZwilling={zurueck} {...(starten ? { starten } : {})} {...(laden ? { laden } : {})} /> : <Inner {...props} />}
      {reiter === "planspiel" && pultAn() ? <PultPlatz profil={profil} pult={pult} /> : null}{reiter === "planspiel" ? <V2StadtTor /> : null}
      {modul ? <FassungKnopf profil={profil} /> : null}{/* avec la ligne aux trois onglets : tout en bas, une petite porte vers l'ancienne ville */}
    </div>
  );
}

/** Enveloppe « Mein Zwilling ». `an`, `akteur`, `starten`, `laden`, `pultAn`, `pult` (PUPITRE 1217) : les portes des bancs. */
export function mitPlanspiel(Inner, { an = planspielAn, akteur = verlaufAkteur, starten = null, laden = null, pultAn = pupitreAn, pult = null } = {}) {
  function MeinZwillingMitPlanspiel(props) {
    if (!an() || (props && props.eingebettet)) return <Inner {...props} />;
    let a = null; try { a = akteur(); } catch { a = null; }
    return <PlanspielReiter Inner={Inner} props={props} akteur={a} starten={starten} laden={laden} pult={pult} pultAn={pultAn} />;
  }
  return MeinZwillingMitPlanspiel;
}
