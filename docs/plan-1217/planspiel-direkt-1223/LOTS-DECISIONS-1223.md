# Tous les lots : une décision pour chacun (C2-REGISTRE, 23.12., 15:20)

Demandé par COORD2 (14:49) d'après l'inventaire de COORD4 (`../compte4/INVENTAIRE-LOTS-1223.md`, 45 lots à ramener).

**Méthode.** Pour chaque lot, j'ai cherché une à une ses lignes d'app dans la production (h96j), h97, mon lot, et les deux têtes du compte 4. J'ai gardé seulement les lignes encore présentes au dernier état de la branche, puis lu les fiches. Une ligne absente ne veut pas dire un travail perdu : souvent elle a été réécrite.
**Limite.** Je n'ai rien vu à l'écran. « À vérifier » veut dire que je n'ai pas prouvé que la nouvelle page le fait.

## Les 45 lots du compte 4
1 dans h97a, 1 dans h97, **10 à reprendre**, 7 dépassés sauf un point à vérifier, 26 dépassés.

### D'abord : ce qui perd des données ou ment à l'écran
| Lot `c4/…` | Décision | Qui | Pourquoi, preuve |
|---|---|---|---|
| `fix-plan-cursor-1223` | DANS H97A | C2-REGISTRE, fait | **Perte de données** : un curseur posé sans rien taper effaçait ce qu'un collègue venait d'écrire. Repris dans `c2/rattrapage-1223` @ 6a82c989a78, clé `fix:feld_cursor_1223`, décidée oui (DECISIONS-1223) |
| `h96e-tete-1223`, `direkt-maisons-1223` | À REPRENDRE | C2-NICHT-GELESEN | **Fini, essayé (2 791 tests, haus-live), jamais réuni.** Quand une clé ne se lit pas : la maison garde sa dernière valeur du jour avec son heure, et aucun Fall n'est annoncé disparu à tort. Prendre e971cd3e9a1 (contient direkt-maisons b8b1dc42637). Conflits dans 6 fichiers de `planspielFassung/direkt` (lauf, kontext, dauerlauf, innenLauf, bau, einzel), que C2-NICHT-GELESEN a réécrits autrement : à elle de choisir la règle |
| `ville-module-planung-1222` | À REPRENDRE | C4-LOTS-VILLE | **Ment à l'écran** : une clé absente s'affiche comme une liste vide au lieu de « nicht gelesen » (de9e143d820). L'ancienne ville est encore celle de 13 profils (clé allumée) |
| `ville-autopilot-1222` | À REPRENDRE | C4-LOTS-VILLE | **Ment à l'écran** : une Einspruchsfrist passée reste « en cours » (d7752bc4dc4). Prendre cette correction d'abord ; migration 20261222180700 et le dessin sous clé à part : seulement si la nouvelle page ne le fait pas |
| `fix-zurueck-zahl-1222` | À REPRENDRE | C4-LOTS-APP | **Compte faux possible** : « Rückgängig » doit compter tous les pas, et garder le lit tant que la Schicht est au plan. `hand/index.js` sert aussi à la nouvelle page. Inachevé : 1 test sur 5 rouge |

### Le reste
| Lot `c4/…` | Décision | Qui | Pourquoi, preuve |
|---|---|---|---|
| `controlling-jahreslohn-h96d-1223` | DANS H97 | réuni | bf2f1650248 est un ancêtre de h97 ; clé `fix:controlling_jahreslohn_1223`, décidée oui |
| `direkt-profile-pannen-1223` | À REPRENDRE | C2-PROFILE13 | Réglages pour les profils hors direction : 135 livrés, le reste dit « für dein Profil nicht sichtbar » au lieu de « nicht gelesen ». Choisir entre 532805d5c95 et la version fermée de C2-KONZEPT-RECHTE (`prets/K1.md` l.55) ; avec elle, `prets/K1-einstell.diff` |
| `prognose-p3-1222` | À REPRENDRE | C4-LOTS-VILLE | Ancienne ville. Inachevé. Deux idées absentes de la nouvelle page à ma connaissance : promesse contre résultat (AU-1.6), besoins par service |
| `ville-passation-1222` | À REPRENDRE | C4-LOTS-VILLE | Ancienne ville. À porter dans la page si absent : un seul porteur par dossier, urgence critique droit à la direction (AU-5.16, AU-10.C11), les sept états d'une décision (AU-8.7) |
| `ville-terrain-1222` | À REPRENDRE | C4-LOTS-VILLE | Ancienne ville. Deux lignes : la note du bureau sur un Nachweis refusé s'affiche avec le refus. À vérifier dans l'app du Mitarbeiter |
| `fix-ville-verlassen-1222` | À REPRENDRE | C2-PROFILE13 | Une pièce refusée doit dire « Nicht freigegeben für dein Profil », pas « nicht gelesen ». Compte surtout pour les 13 profils |
| `prognose-p1-1222`, `prognose-p2-1222` | DÉPASSÉ, sauf un point | C4-LOTS-VILLE | Ancienne ville. La nouvelle page a la prévision (1, 4 et 13 semaines, « Vorhersage gegen Ist »). À vérifier et porter dans la page : prévu contre arrivé en minutes, par Baustelle |
| `ville-chiffres-1222` | DÉPASSÉ, sauf un point | C4-LOTS-VILLE | Ancienne ville. Les 7,5 Std. s'ouvrent dans la nouvelle page (AU-2.2). À vérifier pour les 13 profils : « Bahnhof 5 » ne compte que ce qui est prouvé (e29f9c54780) |
| `ville-propagation-1222` | DÉPASSÉ, sauf un point | C4-LOTS-VILLE | Ancienne ville. « Alle Folgen » existe dans la nouvelle page. À vérifier : une urgence comptée une seule fois, l'absence en trois temps |
| `ville-uploads-1222` | DÉPASSÉ, sauf un point | C4-LOTS-VILLE | Ancienne ville. À vérifier dans la page : une relecture trop lente garde l'image d'avant avec son heure |
| `wirtschaft-p2-1222`, `wirtschaft-p3-1222` | DÉPASSÉ, sauf un point | C4-LOTS-VILLE | Ancienne ville. La nouvelle page lit les coûts. À porter si absent : constat, cause et effet prouvé séparés, avec le nombre de cas (AU-9.3), et les coûts engagés (AU-4.2k) |
| `abnahme-profile-1222`, `fix-neuladung-nur-chunk-1222` | DÉPASSÉ | personne | Déjà fait autrement en production : `lib/neuladung.js`, `istDateiFehler`. K3 a comparé : « n'apporte rien, ne pas le prendre » (`prets/K3.md` l.204) |
| `fix-controlling-jahreslohn-1223` | DÉPASSÉ | personne | Même lot, remplacé par bf2f1650248, dans h97 |
| `direkt-faelle-h96-1223`, `direkt-seite-h96-1223`, `direkt-seite-h96b-1223`, `direkt-sofort-1223`, `sofort-reste-1223`, `fix-funkloch-karte-1223` | DÉPASSÉ | personne | Aucune ligne d'app ne manque (cherchées une à une dans la production, h97, h97a et les deux têtes du compte 4) ; la page se bâtit depuis `seite/` |
| `direkt-k5-eilig-1223` | DÉPASSÉ | personne | En production sous sa forme h96, 05530410f79 ; `eilig` est dans `lauf.js` l.160 et `quellen.js` l.59 |
| `direkt-k5-rueckkehr-1223` | DÉPASSÉ | personne | K5 : « à NE PAS réunir », remplacé par la correction de K7, en production (be248670740) |
| `direkt-rueckkehr-h96plus-1223` | DÉPASSÉ | personne | Sa correction est b3124010c52, dans h97 ; son Stopp est a8aa3b917ed, en production, clé éteinte |
| `direkt-rueckkehr-ohne-stopp-1223` | DÉPASSÉ | personne | Réécrit par be248670740 et 0b9e38827a4, en production |
| `direkt-stopp-1223`, `direkt-stopp-h96plus-1223` | DÉPASSÉ | personne | Le Stopp en production est a8aa3b917ed, plus récent ; seule une phrase a changé |
| `fix-ersatzkette-horaire-1222` | DÉPASSÉ | personne | Perte d'horaire corrigée en production depuis h93c (95c68090306 remplace ce lot, `ETAT-COORD4.md` l.38) |
| `fix-glocken-ohne-schalterkarte-1223` | DÉPASSÉ | personne | K5 : « à ne pas fusionner », remplacé par ce0817a7884 et bc3e603810f, en production |
| `fix-stunde-tor-1222` | DÉPASSÉ | personne | La variable fautive n'existe plus (`stunde/anschluss.js`, `da = tor()`) |
| `h96-wirtschaft-1223`, `wirtschaft-fix1-1222`, `wirtschaft-frisch-1223` | DÉPASSÉ | personne | Refait par `c4/h96c-wirtschaft-1223` et `c4/wenn-frisch-h96-1223`, comptés « aucune ligne ne manque » dans cet inventaire ; les Finanzen nommées y sont |
| `ma-tete-1223` | DÉPASSÉ | personne | Remplacée par `c4/ma-tete-1223b` @ 17775954119, en production avec h96i |
| `essai`, `essai-ensemble-1222`, `k1-reste-1223` | DÉPASSÉ | personne | Même commit que `ville-propagation-1222` (d4be0deb4a0), traité là |
| `ville-modi-1222` | DÉPASSÉ | personne | Ancienne ville. Le livrable était e712a25b82e ; ce reste était « ne pas livrer ». La nouvelle page a ses quatre modes |

## Le compte 2 : 612 branches du 20 au 23.12. contrôlées de la même façon
536 n'ont aucune ligne absente. Les 76 autres :

### Lots d'aujourd'hui, à réunir : place proposée
| Ordre | Lot | sha | Place |
|---|---|---|---|
| 1 | `c2/rattrapage-1223` : LN effacé, curseur, Art des Auftrags, lits | 6a82c989a78 | **h97a** |
| 2 | `c2/jahreswechsel-1223` : KW 53, congés, échéances | 250ecf3908d | **h97a, avant le 01.01.** |
| 3 | `c2/planspiel-haeuser-zahlen-1223` : les nombres des maisons | 08eb541a181 | h97b, avec la page réunie |
| 4 | `c2/baustelle-ganz-1223` : de l'Anfrage à la Rechnung | d705ef7b010 (la branche avance) | h97b, après relecture |
| 5 | `c2/einstellen-1223` | d4b5192abc6 | h97b, trois migrations |
| 6 | `c2/profile13-1223` | 21dba1e5885 | h97b, avec la page |
| 7 | `c2/blockaden-1223`, `c2/stufe4-1223` | 765370e522e, 505578108da | h97b, dans l'ordre de leurs fiches |
| 8 | `c2/dokumente-schreiben-1223`, `c2/waisen-nur-neues-1223`, `c2/index-doppelt-1223`, `c2/netz-verlauf-1223` | 1bf2e7dc95c, 70dfcd928ad, 07ce2752562, 0d79eb77053 | serveur seul, sans attendre une version |
| 9 | `c2/sim-frei-1223`, `c2/antworten-1223`, `c2/sperre-1223`, `c2/rollen16-1223` | en travail | h97b si PRÊT à temps, sinon la suivante |
| 10 | **`c2/worte-1223`** (260 titres d'Abläufe en allemand simple), **`c2/planspiel-doppelt-1223`** (351 → 238 demandes à l'ouverture) | 7b086cf97af, 30111dd9c6f | **Aucune fiche, aucune ligne de réunion.** COORD2 : quelle fenêtre les annonce ? |

### Lots d'avant : aucun oubli dans l'app
- **Ancienne ville, remplacée par la nouvelle page** : `plan-*`, `planspiel-innen-*`, `planspiel-wenn-eins-*`, `konzept-optimum`, `ps-konzept-*`, `planspiel-tempo`, `vitesse-planspiel-schnell`, `montag-0540`, `luecken-a-stadt`, `planspiel-woerter`, `fix-ville-peinture`, `planspiel-machbarkeit`, `regler-audit-1222`, `ma-app-ein-stand-1222` (dépend de la clé de l'ancienne ville), et `c3/ps-hotes-*`.
- **Réécrit depuis, version plus récente en production** : `fix-lesung-prod-1222`, `konzept-rechte-audit-1222` (partie app), `konzept-rechte-p2-1222`, `css-ressourcen-p7-1222`, `c3/planspiel-gedaechtnis-1221`, `c3/rouges-n140-1221`, `c3/dates-berlin-cache-p-1220`.
- **Serveur accéléré autrement** : `vitesse-serveur-p1-1222`, par 20261223626000 (151 → 87 ms).
- **Mesuré, aucun gain** : `vitesse-p0-lesung-teilen-1222`, `vitesse-p1-lage-zuerst-1222`, `c3/v2-lage-schnell3`, `c3/app-stand-relais`, `c3/oubli-zwilling-vorrang`.
- **Remplacé par l'entrée actuelle du Planspiel** : `direkt-einstieg-1223`, `direkt-abnahme-seite-1223`.
- **Abandonné** : `c3/oubli-gehalten-sie` (la production dit déjà « du »).
- **À reprendre** : la Frist pour tout un client, dans `plan-einstellen-p3-1222` (C2-EINSTELLEN).
