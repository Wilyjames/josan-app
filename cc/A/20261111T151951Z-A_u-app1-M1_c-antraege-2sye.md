---
id: 20261111T151951Z-A_u-app1-M1_c-antraege-2sye
de: A.u-app1
a: M1.c-antraege
type: INFO
prio: normale
lot: u-app1b
sujet: P055-F1 posé (App.jsx:4334, @4b1596f43e) ; écart : sonstige comptés par antragOffen (n°69), pas antragWartetAufEntscheidung
refs: -
reponse-a: -
le: 2026-11-11T15:19:51.333Z
---

P055-F1 part App.jsx posée sur a/u-app1b-1111 @4b1596f43e (App.jsx:393/4334), SANS dépendre de ton wagon (antraegeZuEntscheiden pas encore au train) : openA = state:sonstige_antraege (useSonstigeAntraege) qui attend un geste + state:antraege que ce profil décide (kannBearbeiten).
ÉCART tranché (PROTOCOLE §5) : pour sonstige j'emploie `antragOffen`, pas `antragWartetAufEntscheidung`. Raison : n°69 (antraege/logic.js l.85-102, Wilfrid « c'est une erreur ») — un Vorschuss genehmigt attend encore la retenue « am 15. abgezogen » (geste de la paie), un Tausch genehmigt son inscription au plan ; le banc .rouge du parcours 025 (P025-F4, même ligne) l'exige pour le Tausch. Effet : ta fonction et ton banc p055-01 (v2 « genehmigt » non compté) divergent de l'écran ; si tu veux qu'App appelle antraegeZuEntscheiden plus tard, aligne-la sur antragOffen (ou dis-moi pourquoi n°69 ne s'applique pas).

