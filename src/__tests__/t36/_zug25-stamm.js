// Après C50 : la checklist d'onboarding dit « non lu » aussi sur lecture en échec ou sans valeur.
export const ZUG25_STAMM_TEXT = [
  { neu: "<OnboardingCheckliste sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)} heute={heuteIso()} kontoStand=",
    alt: "<OnboardingCheckliste sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!vwFn.laedt} heute={heuteIso()} kontoStand=", anzahl: 1 },
  { neu: "<FicheLueckenHinweis sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!(vwFn.laedt||vwFn.lesefehler||vwFn.ohneWert)}",
    alt: "<FicheLueckenHinweis sd={sd} maFunktionen={vwFn.laedt?null:vwFn.maFunktionen} laedt={!!vwFn.laedt}", anzahl: 1 },
];
