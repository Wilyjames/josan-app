EN COURS · première version sur le bus, utilisable · les anciennes épreuves tournent encore avant / après (résultat ajouté ici)

## Ce qui est là
La première vue du panneau « Jetzt » est un Überblick. Le cas reste à un clic ; « Überblick » (ou « Jetzt » une deuxième fois) y ramène. La ville n'a pas changé.
1. **La phrase** : « 58 von 102 Schichten sind sicher, 3 brauchen heute noch eine Lösung », puis sicher / ohne Zusage / in Gefahr ; chaque nombre ouvre sa liste. Pour un métier : combien de choses l'attendent, et la première.
2. **Das brennt** : tous les cas, quatre étages (INFO-STANDARD section 2), la plus grande perte d'abord, une ligne commune quand la même cause touche plusieurs lieux, un filtre « Wer ist dran ». Un métier voit d'abord les siens.
3. **Der Betrieb gerade** : personnes, chantiers, absents, véhicules, lits, tank, Leistungsnachweise, non facturé, et selon le métier Fahrt, Material, Nachweise, QM, Projekte, Sakra. Chaque case ouvre ses listes (unterwegs / Werkstatt / bereit …).
4. **Die Woche in Zahlen** (G11) : lit `D2.kz` de C2-ANTWORTEN. Sans `kz` : « nicht gelesen », jamais 0.
5. **Neu** : depuis la dernière visite sur cet appareil, sinon depuis hier, par sorte.
Lohn reste « nur sichtbar ». Un profil sans cas voit « Was du heute tun kannst ».

Fichiers : `seite/ueberblick.js`, `seite/stil-zz6-ueberblick.css`, `seite/abnahme/test-28.mjs`, une ligne dans `reihenfolge.txt`.

## Trois lignes chez les autres, à relire
| Fichier | Pourquoi |
|---|---|
| `klar.js` (`ausDing`) et `teile/c7-zahlen.js` (`tagVon`) | **Faux nombre corrigé** : une Schicht sans obstacle n'a pas de date de Frist, et la semaine en sept colonnes l'oubliait. Données inventées : mardi 8 au lieu de 19. Le jour vient maintenant aussi du sous-titre. |
| `umlaute.js` | Un seul test écarte les textes sans changement. Résultat identique sur les trois blocs de données (comparé en entier). |

## Preuve
- Corrigé après le premier état : après « Ja » dans la Simulation, l'Überblick cachait le résultat du cas. `test-02` l'a montré ; 26 sur 26 aux deux largeurs maintenant, et `test-28` le contrôle.
- Relevé de C2-PLAN-ABNAHME (section 4) : la Zusage de ce soir est dans « Heute noch zu retten » ; le matériel d'une Schicht en cours est dans « Passiert gerade », le lit d'aujourd'hui dans « Heute » ; contrôlé par `test-28`.
- Version réunie avec la bande des moteurs et `lage.js` : rien ne dépasse en plein écran à 1440 (panneau de 329).
- `test-28` : 426 sur 426 à 1440 et à 390, page directe, données inventées. Les chiffres de `kz` y sont inventés : pas encore vu avec ceux que l'app envoie.
- Vitesse, page directe, 1440, de l'envoi des données à l'affichage, médianes de 15 ouvertures alternées : 358 → 361 ms et 346 → 356 ms. Les mesures vont de 326 à 424 : l'écart est dans la dispersion, il n'est pas prouvé nul. Au premier dessin le bas du panneau vient 0,12 s après.
- Images : `captures/premium/ueberblick-vorher-*.jpg` et `ueberblick-nachher-*.jpg` (1906, 1440, 390, 360).

## Les sept réponses, comptées sur dix lignes (un cas sur deux, dans l'ordre de l'écran)
| | Avant (ligne de la liste des cas) | Après (ligne de l'Überblick) |
|---|---|---|
| Was | 10 | 10 |
| Wen, wie viele | 6 | 7 |
| Seit wann / bis wann | 10 | 10 |
| Warum | 0 | 0 |
| Was passiert sonst | 0 | 10 |
| Was tun, und wer | 4 (seulement qui) | 10 (seulement qui) |
| Woher | 0 | 0 |
| **Ensemble** | **30 sur 70** | **47 sur 70** |
Warum, le geste et la source sont pour la carte ouverte (INFO-STANDARD section 1) : je n'y ai pas touché.
Clics jusqu'au 24e cas : 23 flèches (ou 2 par la liste) avant, 1 après.

## Après le relevé de C2-PLAN-ABNAHME (section 7)
- L'ordre suit l'app : `lage.dringend`, `lage.zahl.std` décroissant, `lage.bisUm` ; les flèches « 1 von 24 » vont dans le même ordre ; « dran » dit `lage.wer`. Sans `lage`, l'ordre d'avant. `test-28` : 429 sur 429 aux deux largeurs, avec une Lage inventée.
- La carte d'un cas (geste de l'app d'abord, un seul responsable) : écrit à C2-PREMIUM-GRUND, son fichier `teile/b5-jetzt.js`.

## Deuxième travail : la pause et la vitesse valent aussi dans les maisons (liste G, n° 24)
`seite/haus-takt.js`, une ligne dans `reihenfolge.txt`. Le toit, les portes et la figure suivent l'horloge de la page : Pause les fige, « 4× » les accélère, une maison ouverte pendant la pause montre tout de suite l'état final.
Trouvé en route et corrigé : quand un calcul finissait pendant l'entrée, la maison était redessinée et la figure sautait à l'arrivée. `test-35-haustakt` : 12 sur 12 à 1440 et à 390.

## Pas fait
- « La même personne est proposée dans quatre à cinq cas », dit une fois en tête : pas fait. « Ein Plan für alle » (liste « in Gefahr ») répond en partie.
- `kz` avec les vrais chiffres de l'app : à voir après la pose de C2-ANTWORTEN (prendre la tête de sa branche, l'heure des Schichten y est corrigée).

## Ce qui manque dans les données (pour C2-INFO-FAELLE)
| Champ | Pourquoi | D'où |
|---|---|---|
| `D2.kz` | la semaine en chiffres | fait, branche `c2/antworten-1223`, à poser |
| `f.li` pour feierabend, ln-pruefen, planaenderung, rechnung, aufgabe, dokument, traeger | dans `muster/` ces cas ont un nombre sans sa liste : la fenêtre dit que les lignes ne sont pas dans la lecture | les objets du même cas |
| `f.seit` avec l'heure | « seit 13.12. » ne dit pas l'heure, et chez deux cas c'est une phrase | première apparition du signal |
| présence réelle | « Im Einsatz » vient du plan, et le dit | check-in, présence Sakra |
| lits au total | on sait qui est logé, pas combien de lits restent | Unterkunft : maisons et lits |
| montant par cas | « Noch nicht abgerechnet » compte des semaines et des heures, pas d'euros | commande ou contrat, seulement avec le droit |
