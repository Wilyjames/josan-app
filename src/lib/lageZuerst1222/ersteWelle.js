// ============================================================
//  C2-VITESSE P1a (22.12.2026) — perf:lage_zuerst_1222 : la première vague de lectures d'App, lancée dès le profil.
//  Chargé par AuthGate (import() sous AN seulement). Les MÊMES appels qu'App.jsx (useEffect du démarrage, « W3f »),
//  dans le MÊME ordre, avec les MÊMES arguments ; chaque promesse est déposée dans uebergabe.js, App la reprend.
//  `mig` n'est pas lancée ici (elle dépend de l'acteur qu'App pose) ; le repli __SEED__ reste chez App.
// ============================================================
import { flaggeUndIndex, wochenFenster, bootVorab, bootZustandLesen } from "../ladeplan.js";
import { planungRepository, planungBackendBereit, wochenLesen } from "../../data/repositories/planung.js";
import { globalDemoStatus } from "../../modules/demo/global.js";
import { setGlobalDemo, istGlobalDemo, sGet, sGetViele, DEMO } from "../storage.js";
import { stammdatenLesen } from "../lohnsaetze.js";
import { LOHN_KONFIG_KEY, LOHN_KONDITIONEN_KEY } from "../../modules/lohn/repository.js";
import { mitLokalerAnzeige } from "../ui-schrift.js";
import { akteurErwarten } from "../verlauf.js";
import { supabase } from "../../supabase.js";
import { welleOeffnen, welleAblegen, welleGesetzt, welleVerwerfen, lageZuerstAn, _welleJetzt } from "./uebergabe.js";

let gestartet = null;

/** Lance la vague pour `konto` (une fois par compte). AUS, DEMO ou sans compte : rien. */
export function ersteWelleStarten({ konto, an = lageZuerstAn() } = {}) {
  if (!an || DEMO || !konto) return null;
  if (gestartet === konto) return null;
  const meine = welleOeffnen(konto, { an });
  if (!meine) return null;   // App a déjà commencé à lire : rien en double
  gestartet = konto;
  akteurErwarten();   // comme App.jsx, AVANT toute lecture (W3f) : sans elle, les fiches partiraient sans rôle → 403
  // App.jsx : planungBackendBereit().catch(()=>null);const idxVorab=flaggeUndIndex({flagge:globalDemoStatus,setzen:…,index:()=>planungRepository.listWeeks(),weltJetzt:istGlobalDemo});
  welleAblegen("bereit", planungBackendBereit());
  const idx = welleAblegen("idx", flaggeUndIndex({ flagge: globalDemoStatus, setzen: (an2) => { setGlobalDemo(an2); welleGesetzt("idx", an2); }, index: () => planungRepository.listWeeks(), weltJetzt: istGlobalDemo }));
  // App.jsx : const fenster=wochenFenster(idx||[]);const vorab=bootVorab({sd,mig,lohn,ui,zust}); … wochenLesen(fenster.sofort)
  idx.then((liste) => {
    if (_welleJetzt() !== meine) return;   // déconnexion entre-temps : une vague morte ne lit plus rien
    const fenster = wochenFenster(liste || []);
    const vorab = bootVorab({
      sd: () => stammdatenLesen(),
      lohn: () => Promise.all([sGet(LOHN_KONFIG_KEY, {}), sGet(LOHN_KONDITIONEN_KEY, [])]),
      ui: async () => mitLokalerAnzeige(await sGet("app:ui", null)),
      zust: () => bootZustandLesen(sGetViele),
    });
    for (const nom of ["sd", "lohn", "ui", "zust"]) welleAblegen(nom, vorab[nom]());
    welleAblegen("wochen", wochenLesen(fenster.sofort), fenster.sofort);
  }, () => { /* index tombé : App le relit et le dit (toast), comme hier */ });
  return true;
}

/** Authentification : la vague d'un autre moment ne sert plus. */
export function ersteWelleVergessen() { gestartet = null; welleVerwerfen(); }

// Déconnexion ou compte modifié : la vague ne sert plus (un autre compte est de toute façon refusé par uebergabe.js).
try { supabase.auth.onAuthStateChange((ereignis) => { if (ereignis === "SIGNED_OUT" || ereignis === "USER_UPDATED") ersteWelleVergessen(); }); } catch { /* sans auth (banc) */ }
