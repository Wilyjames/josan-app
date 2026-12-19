# RECETTE-N2 — recette visuelle rejouée sur la pose n e1a1bffb40 (lot interne I82, COORDINATION 2)

19.12.2026. Fenêtre C2-RECETTE-N-PLUS, suite. Branche `reprise/c2-recette-n-plus-1219`, à la suite de RECETTE-N-PLUS.md.
Aucun fichier de paie ouvert. Aucun épinglé touché. Ni prod ni staging : la scène est le build du banc, le réseau est coupé, et
aucune clé read_from n'est posée.

## ① R1 retiré de `BEKANNT`

- Branche `reprise/c2-recette-pose-n-1219` @ `4985ee2517` (ls-remote = local).
- Fichier : `src/modules/v2/ansicht/__tests__/c2-recette-pose-n-1219-chromium.test.jsx`. Il est hors de `v2/recette`, donc hors
  zone interdite : pas besoin de patch.
- Sur `c2-essai-n-plus-1219` @ `d0fb2150d5` :
  - avant le retrait : 25/26, le seul rouge étant « constat R1 encore présent » ;
  - après : **25/25**, en UTC et en Europe/Berlin (un test de moins, celui du constat retiré).
- Seul, sur sa base d'origine (`pose-1218-n-essai` sans `c2-recette-an-1219`), Wochenplan redevient rouge, puisque le
  correctif de R1 vient de recette-an. Ce banc se lit après la fusion de recette-an, comme dans les essais.

## ② Base rejouée

| | |
|---|---|
| Arbre | pose n `e1a1bffb40` + fusion **locale, non poussée** de `c2-a17-geld-1219` @ `6aa6923afe` et de `c2-corrige-delta-n-1219` @ `a463b2d3c3` (⊃ `7db8f52805`) |
| Pourquoi ces deux fusions | `concept:v2_auftrag_ein_fakt_1219` (A17) et `concept:v2_alarm_vorrang_1219` ne sont **ni dans e1a1bffb40, ni dans `c2-essai-n-plus-2-1219`** @ `617eacbd16` (`git grep` = 0) : il fallait leur code pour les allumer |
| Conflits | 7 de corrige-delta-n, tous hors écran : bancs, docs, `scan.mjs` → leur version. `fichenIndex.json` et `schalterManifest.json` régénérés par leurs scripts. Commit local `83f3b47712`, jamais poussé |
| **Correction (§④)** | `c2-corrige-delta-n-1219` contient `c2-essai-n-plus-1219` @ `d0fb2150d5` (et `c2-integration` `3fe2e0148c`) : cette passe était donc, en fait, « pose n + tout l'essai n-plus + A17 + corrige-delta-n », pas la pose n seule. La tête nue est recettée en §④ |
| Ordre | les 47 clés d'ALLUMAGE-POSE-N-C2 (`4131c4860a`), puis l'étape 48 `concept:v2_auftrag_ein_fakt_1219` et l'étape 49 `concept:v2_alarm_vorrang_1219`. `zwilling:chat_ereignis_1219` (F55) y est déjà, en n° 43 |

`c2-essai-n-plus-2-1219` (617eacbd16, puis 5efb4134d7) n'avait pas annoncé son PRÊT pendant ce lot : la recette sera rejouée
dessus quand il arrivera, avec le même banc.

## Défaut trouvé avant la recette : la scène Chromium ne se charge plus sur la pose n

Sur `e1a1bffb40`, la scène (rolldown, script d'un seul morceau, `src/__tests__/mod-gemeinsam-1111/_chromium.js#buendeln`) lève
`pageerror : init_logic$17 is not a function` : du code eager appelle `init_plausibilitaet()` → `init_logic$17()`
(`kraftstoff/logic.js`) avant sa définition. Aucun écran ne se monte et tout le banc est rouge.

- **Bisect** `--first-parent d740a110be..e1a1bffb40` (script : charger la scène, chercher `pageerror`) : d740a110be OK,
  d0fb2150d5 OK, e9cf5fbf46 OK, **8d6415a2ad KO**. Le premier commit fautif est la « pose n essai : fusion 27 (17df74ae46) ».
- **Cause** : `17df74ae46` « ROUGES 403 » ajoute `src/lib/fix403.js`, qui importe `schalterKarte.js`, `verlauf.js`, `rechte.js`,
  `roles.js` et `fix403-gardes.json`. Il est importé « en bas » par `src/data/repositories/stammdatenTabellen.js`,
  `src/lib/backup.js` et `src/modules/fuhrpark/repository.js`. Le nouveau graphe change l'ordre d'exécution dans le script d'un
  seul morceau.
- **Portée** :
  - **tout banc Chromium V2 qui passe par `buendeln`** et monte ces hôtes est rouge sur la pose n, donc sur `essai-n-plus-2`.
    Cela vaut pour `c2-recette-pose-n-1219-chromium` (le ① ci-dessus a été prouvé sur d0fb2150d5, avant la fusion 27) ;
  - **l'app réelle : non prouvé**. Le `dist/` factice de e1a1bffb40 s'arrête sur la garde d'hôte (« nur von josan-cockpit.de
    aus erreichbar ») avant de charger ces modules. Le build Vite découpe en morceaux et l'ordre peut y être différent.
- **Contournement, dans le banc de la recette seulement** (`recette-n-plus/banc-c2-recette-n-plus-1219.jsx.txt`) : même
  assemblage que `buendeln`, mais `generate({ …, strictExecutionOrder: true })`. La scène se charge sur e1a1bffb40. Aucun fichier
  de l'app ni `_chromium.js` (fichier partagé) n'a été modifié.

## ③ Résultats et comparaison avec la passe d0fb2150d5

Les deux passes jouées : AUS (carte vide) et ORDRE (socle + 49 étapes), sur 7 hôtes, 4 profils (chefin, einsatzleiter,
verwaltung, mitarbeiter) et 2 largeurs (390, 1440). Chaque lot dure moins de 30 minutes.

| Lancement | Durée | Résultat |
|---|---|---|
| TZ=UTC | 13 min 20 s | **55/55** |
| TZ=Europe/Berlin, avec captures | 14 min 30 s | **56/56** ; constats identiques à UTC (mêmes clés de constats) |

| Constat | Passe d0fb2150d5 (RECETTE-N-PLUS) | Pose n e1a1bffb40 (N2) | Lecture |
|---|---|---|---|
| R2 « Nachweise 0 Std. » (Lage) | présent dès le socle | **absent** | corrigé : `lagekopf/modell.js` rend « Nachweise … von <Ausführung> » ou « nicht gelesen » (patch c2 pour le compte 1, `da0351a8bd`, fusion 56 `111d5b34f9`) |
| R3 tableaux de tranche (Vergleich, 390) | présent dans le banc d'origine (toutes clés AN, données fictives) | **absent** | corrigé dans le source : `TrancheVergleich.jsx` ajoute `data-label` et `tranchevgl/stil.js` (même patch). De plus, avec `concept:v2_echte_daten_1217` allumée, le Vergleich passe par `EchtVergleich` et la tranche (fictive) ne se monte plus |
| N1 « Stand: 2026-12-19 » (Lage, Terrain · Leitung) | présent dès le socle | **présent**, dès le socle, 4 profils × 2 largeurs | **compte 1**, inchangé : `src/modules/v2/ansicht/lage/V2LageVoll.jsx:56`, `q.stand` = `l.kopf.datum` brut (`:153`) |
| montant de paie | 0 | 0 | — |
| motif d'absence | 0 | 0 | — |
| ville | 0 | 0 | — |
| un MA voit une autre personne / zone de direction pour un MA | 0 | 0 | — |
| « h » au lieu de « Std. » | 0 | 0 | — |
| texte coupé | 0 | 0 | — |
| débordement à 390 | 0 | 0 | — |
| bouton mort | 0 (« Erneut prüfen » = `refresh()`) | 0 (idem, `V2TerrainMa.jsx:117`) | — |
| erreur console / réseau / undefined / NaN / FR / EN | 0 | 0 | — |
| passe AUS | 0/56 | **0/56** | — |
| ancres c2 montées à la dernière étape | — | **identiques** à d0fb2150d5, pour chaque hôte × profil × largeur | — |

**Aucun défaut nouveau.** Les étapes 48 (A17) et 49 (alarm_vorrang) n'ajoutent ni constat ni ancre sur ces 7 hôtes : A17 est un
moteur (`propagation/geldAuftrag.js`) et alarm_vorrang agit sur les signaux (`propagation/audit12.js`, `pilot/plan.js`). Ils
n'ont aucun écran parmi les hôtes recettés.

**Limite de couverture** : avec `concept:v2_echte_daten_1217` dans le socle, comme B la posera, les écrans « echt » du banc n'ont
pas de serveur. Ils montrent donc les états « nicht gelesen ». Le chemin fictif (données d'exemple) reste couvert par le banc
d'origine `c2-recette-pose-n-1219` (toutes clés AN, sans echte_daten), qui doit d'abord retrouver sa scène (voir le défaut
ci-dessus).

## Correctifs

Aucun constat écran ne vient du compte 2 : aucun correctif c2.

## BESOIN COMPTE 1

- **N1**, toujours présent : `src/modules/v2/ansicht/lage/V2LageVoll.jsx:56` (`{tt("Stand")}: {q.stand}`), avec `q.stand` =
  `l.kopf.datum` (`:153`). À formater en TT.MM.JJJJ. Clé `concept:v2_ecran_lage_voll_1218`.
- **`init_logic$17`** : pas de BESOIN en double, voir **I87 GARDE-CYCLES**. Ce défaut était déjà connu au bus (ALERTE puis
  LEVÉE) : l'app construite est saine, avec 0 pageerror et 143 morceaux importés ; seule la scène des bancs Chromium casse.
  Le levier est l'import paresseux de `stammdatenTabellen.js`. Le contournement `strictExecutionOrder` du banc de cette
  recette est accepté par la COORDINATION 2.
- Pour information, hors écran : keine-paie est rouge sur la pose n essai `e19e77461b` (`zweiterStand.js` → `rechte.js` → paie).
  C'est préexistant et relève du lot I100.

## Captures (`recette-n2/`, 31 PNG, 64 couleurs, deviceScaleFactor 1, 2,6 Mo)

Même plan que RECETTE-N-PLUS :
- `aus-lage-chefin-390` ;
- puis, à l'étape 49 : chefin à 390 et 1440, et mitarbeiter à 390, pour les 7 hôtes ;
- verwaltung à 390 pour Lage, Wochenplan, Vergleich et Krise ;
- einsatzleiter à 390 pour Vergleich et Pilot ;
- sombre à 390 pour Lage, Vergleich et Krise.

Aucune capture ne montre de montant de paie, de motif d'absence ou de ville (contrôle automatique à 0, plus relecture du
Vergleich à 390).

## ④ Recette sur la tête nue de `reprise/pose-1218-n-essai` (consigne de 02:15 : l'essai « n plus » est arrêté)

| | |
|---|---|
| Tête nue | `reprise/pose-1218-n-essai` @ **`436faa2846`** (⊃ e1a1bffb40). Elle a avancé à `d471bc343b` pendant la passe : non rejouée |
| Tête + correctifs seuls | 436faa2846 + `c2-audit12-gf-1219` @ `9430a45e28` (accepté par C1, n°114) + `c2-zugang-cle-n-1219` @ `c269a4e2a3`, fusion **locale** `ce31cdb9af`. Un seul conflit, `fichenIndex.json`, régénéré par son script |
| Banc | même banc. Un ajout était nécessaire : la tête importe `pdf.worker.min.mjs?worker&url` (`src/lib/pdfjsLaden.js:54`), que le filtre `?(url\|raw\|worker\|inline)$` laissait passer (UNLOADABLE_DEPENDENCY, fichier entier sauté). Le filtre accepte désormais `?…&url` (module vide, comme les autres actifs Vite) |
| Ordre | 49 étapes. Dans la tête, A17 est présente. `v2_alarm_vorrang_1219` est absente, donc l'étape 49 est sans effet |

| Lancement | Tête nue | Tête + correctifs |
|---|---|---|
| TZ=UTC | **55/55** | **55/55** |
| TZ=Europe/Berlin | **55/55** | **56/56**, avec captures |
| UTC = Berlin (clés de constats) | oui | oui |
| passe AUS | 0/56 | 0/56 |

**Constats, étape par étape** : aucune étape n'est rouge au sens « défaut nouveau ».

| Constat | Tête nue | Tête + correctifs | Verdict |
|---|---|---|---|
| N1 « Stand: 2026-12-19 » (Lage, Terrain · Leitung ; 4 profils × 2 largeurs) | dès l'étape 0 | dès l'étape 0 | **préexistant sur la tête nue** (compte 1), pas causé |
| « Erneut prüfen » sans effet visible (Terrain · MA) | oui | oui | préexistant ; pas mort (`refresh()`) |
| paie, motif, ville, autre personne vue par un MA, « h », texte coupé, débordement, console, réseau | 0 | 0 | — |
| ancres c2 à l'étape 49 | — | **identiques** à la tête nue (hôte × profil × largeur) | les deux correctifs ne changent aucun écran recetté : audit12-gf agit sur le moteur, zugang-cle-n sur la clé d'accès |

**Ce que la tête nue n'a pas encore**, par rapport à la passe ② (qui portait tout l'essai n-plus) : les zones `v2.inverse.echt`
(Vergleich) et `v2.fristen` (Krise) ne se montent pas, et la marque « Arbeitsstand » manque sur Terrain · MA. Le code de 8 clés
de l'ordre est absent de la tête (`git grep` = 0) : `v2_inverse_reel_1219`, `v2_fristen_fragil_1219`, `v2_audit_reste_1219`,
`v2_abwaegung_rang_1219`, `v2_ziel_haus_1219`, `v2_zwei_tabs_c2_1219`, `v2_zugang_c1_1219`, `v2_kontinuitaet_experte_1219`.
Leurs étapes sont donc sans effet sur la tête nue. C'est attendu : elles arrivent avec les lots c2 qui ne sont pas encore
dans la pose. Ce n'est pas un défaut.

Captures : `recette-n2-tete/`, tête + correctifs, 31 PNG, même plan, deviceScaleFactor 1, 2,5 Mo. Aucune ne montre de montant
de paie, de motif d'absence ou de ville.
