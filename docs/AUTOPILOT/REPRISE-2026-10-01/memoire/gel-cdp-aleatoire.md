---
name: gel-cdp-aleatoire
description: Sur cette machine à 0,5 Go de mémoire libre, une page Chrome se fige puis repart ; un appel CDP peut durer des minutes (observé 2 fois le 11.09 sans caméra) ; le propriétaire a porté protocolTimeout de schirm.mjs à 7 min (commit aa2cb4a5, 11:13) ; rejouer tel quel avant de bissecter
metadata:
  node_type: memory
  type: project
  originSessionId: cb0459ba-dfc1-4eec-87f6-68e971271034
  modified: 2026-09-11T10:48:25.857Z
---

Le 11.09.2026, deux laufs sur le profil material du staging (josan-app-staging.josan-cockpit.workers.dev) se sont figés sur un `page.evaluate` : à 09:33 sur la page de garde (184 s, protocolTimeout par défaut de Puppeteer), à 12:15 dans `naviZu` (150 s, le plafond de mon harnais de scratchpad). Dans les deux cas, le lauf suivant, quelques secondes plus tard, a traversé le même chemin en 2 à 6 s. La bissection caméra du matin (drapeaux seuls, polyfill seul, les deux, sans caméra : VT2609-KAMERA-BISSEKT-*.json) n'a rien reproduit, et le gel de 12:15 s'est produit sans aucun drapeau caméra.

**Why:** un gel isolé ressemble à un défaut du lauf qui l'a subi (caméra, polyfill, recette) et fait perdre des heures de bissection ; la cause est la mémoire de la machine (0,5 Go libre, mesurée par le propriétaire le 11.09 : « la page se fige puis repart, deux libérations Kraftstoff perdues en faux rouges à 150 s »), pas le lauf.

**How to apply:** devant un « unentschieden » ou un `Runtime.callFunctionOn timed out`, rejouer d'abord le même lauf tel quel ; ne bissecter que si le gel se répète au même endroit. Le plafond `protocolTimeout` de schirm.mjs vaut `Math.max(420, SITZUNG_SCHIRM_SEKUNDEN.mitJeton) * 1000`, soit 7 min depuis le commit aa2cb4a5 (11:13) : un geste lent vaut mieux qu'un faux rouge. Un harnais maison (scratchpad) doit reprendre le même plafond, sinon il revoit le gel à 150 s. Voir [[banc-nest-pas-navigateur]] et [[port-ouvert-navigateur-mort]].

**CONFIRMÉ LE 13.09.2026 AU SOIR, avec le chiffre** : deux campagnes sur la même machine (mes sondes + les 61 lancements de l autre fenêtre), **646 Mo libres sur 7 384**, quatorze processus Chrome. Deux laufs de la même sonde, deux rouges d INSTRUMENT différents : « Navigation timeout of 90000 ms » puis « Runtime.callFunctionOn timed out ». La sonde avait pourtant lu correctement le build servi avant de geler. Avant d accuser un paquet fraîchement déployé, lire la mémoire libre : `Get-CimInstance Win32_OperatingSystem`.
