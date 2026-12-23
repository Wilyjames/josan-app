# Compte 4 : troisième ordre du Chef (23.12.), partagé entre vingt et une fenêtres (COORD4)

**Lis d'abord, en entier : `docs/plan-1217/planspiel-direkt-1223/ORDRE-CHEF-APP-ENTIERE-1223.md`** (les mots du Chef, les faits de production, ton bloc, les règles, « Livrer »). Puis `compte4/MANDAT-FENETRES.md` (installation avec `outils/installer.sh`, bancs navigateur). Ce fichier ajoute seulement le partage.

| Fenêtre | Bloc de l'ordre | Migrations `20261223…` | Branche |
|---|---|---|---|
| **P1-PROJEKTE** | Partie A, P1 | 400000–409999 | `c4/app-projekte-1223` |
| **P2-PROJEKTIERUNG** | P2 | 410000–419999 | `c4/app-projektierung-1223` |
| **P3-PROJEKT-AUTO** | P3 | 420000–429999 | `c4/app-projekt-auto-1223` |
| **P4-LN-AUTO** | P4 | 430000–439999 | `c4/app-ln-auto-1223` |
| **P5-MAIL-LN** | P5 | 440000–449999 | `c4/app-mail-ln-1223` |
| **P6-MAIL-KONTO** | P6 | 450000–459999 | `c4/app-mail-konto-1223` |
| **P7-LOHN** | P7 | 460000–469999 | `c4/app-lohn-1223` |
| **A1-WOCHENPLAN** … **A6-LAGE** | Partie B, A1 à A6 | A1 500000–509999, A2 510000–, A3 520000–, A4 530000–, A5 540000–, A6 550000–559999 | `c4/app-a1-…-1223` … |
| **MA-TELEFON** | Partie B, MA | 560000–569999 | `c4/app-ma-1223` |
| **RECETTE** | Partie B : n'écrit aucune correction ; rejoue celles des autres dans l'app montée, tient le tableau trouvés / corrigés / restants `inventaire/TOTAL-APP-1223.md` ; relit chaque preuve de Lohn | — | `c4/app-recette-1223` (épreuves seulement) |
| **SRV1-FEHLER** | Partie C.1 : les refus et erreurs réels ; l'app ne demande que ce qu'elle a le droit de lire ; un refus n'est pas une panne ; puis les droits d'accès (RLS) | 600000–619999 | `c4/app-srv-fehler-1223` |
| **SRV2-SCHNELL** | C.2 : les fonctions lentes, à résultat égal. Celles des écrans du Zwilling (`tagesbericht_mein_zwilling_lesen`, `zwilling_regler_lesen`, `zwilling_mein_zwilling_spiegeln`, `netz_zwilling_verlauf`, `zwilling_kette_woche_lesen`, `netz_eskalation_lesen`) : demander d'abord à Z5-SERVER, ne pas les faire deux fois | 620000–649999 | `c4/app-srv-schnell-1223` |
| **SRV3-GRUND** | C.3 et le reste : temps réel, `app_state`, tâches de nuit, fonctions Edge, tables mortes, journaux, sauvegarde | 650000–699999 | `c4/app-srv-grund-1223` |
| **CSS-TELEFON** | Partie D, 360 et 390 | — | `c4/app-css-telefon-1223` |
| **CSS-BUERO** | Partie D, 768, 1024, 1440, 1906 | — | `c4/app-css-buero-1223` |
| **CSS-SOCLE** | Partie D : le script de mesure commun (à pousser en premier, les deux autres s'en servent), couleurs, tailles, espaces, feuilles communes, démarrage, poids | — | `c4/app-css-socle-1223` |

## Pour ne pas se gêner
- Le code d'un module appartient à la fenêtre de son domaine ; son CSS aux trois fenêtres CSS. Une feuille commune : CSS-SOCLE seul. Un défaut trouvé chez un autre : une ligne dans son tableau `inventaire/<FENETRE>.md`, et un message si c'est urgent.
- Ordres 1 et 2 (`AUFTRAG-ZWILLING-SMART-1223.md`) : ces écrans sont chez Z0 à Z5 et S1 à S7. Page du Planspiel, démarrage de l'app au téléphone, bandeau « Quelle fehlt » : COORD2.
- Panne de lecture des clés (`backendFlag.js`, cloches) : K5. Relance de l'écran « Keine Verbindung » : K11.
- Petits commits, un défaut par commit, base = la tête `reprise/c2-h96-tete-1223` (sha du moment en haut de `prets/COORD2-seite-h96.md`). Pas de force-push, pas de PR, pousse souvent.

## Commencer
1. Ce qui fait mal aujourd'hui en production d'abord, puis le tableau de ton bloc, en corrigeant au fur et à mesure.
2. « C'est déjà fait » (le Chef) : on corrige en place, on ne recommence rien, on n'enlève rien.
3. Une panne, un droit refusé et « rien » sont trois choses différentes, et l'écran le dit.

## Paie et mail
- Paie : P7 seule, et RECETTE pour la relecture. Toute correction qui change un montant : même mois avant et après, règle citée, banc rouge puis vert, relecture, **et derrière une clé neuve éteinte ; COORD4 demande au Chef avant qu'elle soit allumée.** Un mois clos ne change pas. Données inventées seulement. `vernetzung:wirkung_lohn_1217` reste éteinte.
- Mail : aucun envoi vers une vraie personne, aucun mot de passe saisi, aucun réglage d'hébergeur changé par nous. P6 écrit la page à recopier par le Chef.

## Toujours
Les tests n'écrivent jamais dans la vraie base. Aucun vrai nom, montant, adresse ni secret dans un commit, le bus ou un message. Droits d'aujourd'hui, jamais élargis. Les clés voulues éteintes le restent. Migrations avec leur retour, jamais posées par nous : **COORD2 seul pose.** Rien d'effacé dans les données, les 7 pièces nées seules comprises. Opus 5.6 seulement, agents compris. Deux grandes séries de tests ne tournent jamais ensemble dans la même machine.

## Livrer
Petit et souvent : sha, base, tests joués et non joués, image avant et après, dans `planspiel-direkt-1223/prets/<FENETRE>.md`, puis message à COORD4 (`@parent`). Je réunis, RECETTE rejoue, COORD2 pose. Chaque soir, dans ta fiche : trouvés, corrigés, restants. Tout livré, poussé, rien qui tourne : « FINI ».
