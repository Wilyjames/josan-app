# concept:v2_ecran_nutzen_1219 — V2 · écran « Nutzen für Josan » (18.6) et « Stufe 4 je Familie » (14.5) (compte 2, C2-ECRAN-NUTZEN, lot 27)

**Profil** : nur Geschäftsführung (chefin) und Administrator (master) sehen den Bildschirm; alle anderen Profile sehen das Gastgeber-Element unverändert.

**Clé** : `read_from["concept:v2_ecran_nutzen_1219"] = "an"` — AUS par défaut, client seulement. Lue par `src/modules/v2/ansicht/nutzen/schalter.js` (`ecranNutzenAn`).

**Empfehlung: an** (ordre du Chef du 18.12 « tout eingestellt ») — lecture seule : rien n'est écrit, envoyé ni affecté ; aucune migration.
À allumer avec `concept:v2_pilot_1219` (l'écran hôte), `concept:v2_messen_1219` et `concept:v2_niveau4_1219` (les deux moteurs) : sans eux, chaque carte dit que son moteur est éteint (« nicht gemessen » / « nicht gelesen »).

**Rückweg** : clé absente, illisible ou ≠ "an", ou profil autre que chefin/master → `nutzenDazu(el)` rend `el` LUI-MÊME (V2Pilot identique) ; aucun calcul,
aucune lecture. App identique à l'octet (banc `src/modules/v2/ansicht/nutzen/__tests__/ecran-nutzen-1219.test.jsx`).
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant de paie n'est lu ni montré ; Lohn reste Stufe 1, Projekte reste manuel (moteur `autonomie/niveau4.js`).

## Ce que montre l'écran
- **Nutzen für Josan (concept 18.6)** : les dix indicateurs de `messen/nutzenVoll.js`, chacun « gemessen », « teilweise » ou
  « nicht gemessen » avec la donnée qui manque (jamais 0) ; les cinq conditions de sortie de `messen/ausgang.js`, lues sur la recette.
- **Stufe 4 je Familie (concept 14.5)** : `autonomie/niveau4.js` — neuf familles avec leur lecture, ce que l'Einstellung permet par
  famille, ce qui reste « bei dir » (Projekte, eigene Regel, Lohn) ; l'activité du jour seulement si elle est lue, sinon « nicht gelesen ».

## Valeurs par défaut posées (§2bis)
| Valeur | Défaut | Source |
|---|---|---|
| Profils qui voient | chefin, master | VAGUE2.md lot 27 « Visible chefin + master seulement » ; même liste que `inverse/schalter.js` (c2-inverse, 8.5) |
| Seuils des indicateurs | ceux de `messen/indikatoren.js` VORGABEN | fiche `concept-v2-messen-1219.md` |
| Seuil du niveau 4 | Stufe ≥ 4 | fiche `concept-v2-niveau4-1219.md` (concept 14.6) |

## Montage
Hôte : `src/modules/v2/ansicht/pilot/V2Pilot.jsx` (écran « Pilot » de la Geschäftsführung, branche C2 c2-pilot, onglet Übersicht de la
Zwilling-Steuerung via `pilotHost.jsx`), ligne de signature existante complétée (`nutzenDazu(<V2PilotKern …/>)`), import sur une ligne
existante. L'écran demande donc aussi la clé `concept:v2_pilot_1219`. Aucun fichier épinglé ni du compte 1 touché (V2Selbst.jsx et
ReglerSeite.jsx inchangés par ce lot).

## Signaux
Aucun signal nouveau : `v2_falsch_bereit` est déjà demandé par la fiche `concept-v2-messen-1219.md` (BESOIN COMPTE 1).

## Pas encore
Aucun lecteur réel ne fournit aujourd'hui les faits du §18.6 ni le catalogue par entrée : l'écran les montre « nicht gemessen » /
« nicht gelesen ». Les props `eingaben`, `katalog`, `heute` de `NutzenAnsicht` les recevront quand un lecteur existera.
