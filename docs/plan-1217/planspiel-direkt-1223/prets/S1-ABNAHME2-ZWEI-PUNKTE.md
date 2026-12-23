# S1 : deux points d'ABNAHME-2 (semaine en danger, Abweichungen chez Lohn)

- Branche `c4/smart-josan-fragen-1223` @ 69becb7c880, sur `c4/app-gesamt-1223` @ 2a344601f4a. Aucune clé, aucune migration, App.jsx pas touché.
- Tests : `lib/assistent`, `modules/assistent`, `planspielFassung/josan`, `smart/profil`, `zwillingZustand`, `josan-handeln-1223` : 2593 verts en UTC et à Berlin. Un fichier ne démarre pas ici (navigateur du test absent) : `integration-josan-reiter-1213-browser`.
- Vu dans l'app montée (clés de la production plus `josan:zwilling_eins_1223`, monde inventé) : la semaine à 360, chez la Geschäftsführung ; l'Abweichung à 1440, chez Lohn, avec QM ouvert avant. Images `S1-gefahr-woche-360.jpg`, `S1-lohn-abweichung.png`.

| Avant | Maintenant |
|---|---|
| « Stunden in Gefahr » allait jusqu'au lundi 28.12. (180 Std.) | du moment présent à dimanche. Une nuit qui commence dimanche compte. Le lundi est dit à part : « Nicht mitgezählt, weil erst nächste Woche: 1 Schicht mit 22,5 Std. » |
| « Fällt X aus … bleiben ab jetzt bis Sonntag 112,5 Std. offen » : le reste de toute la semaine, un troisième nombre | seulement la part de cette absence : « Davon bleibt nichts offen » ou « Davon bleiben 7,5 Std. offen » |
| Lohn : « Es ist keine Abweichung offen », la Lage en montrait une | « Im ganzen Haus: 1 Abweichung ist noch nicht bewertet. Dich betrifft davon keine. » Même règle et même source que la Lage. Ni titre ni contenu. Pareil pour les délais dépassés et la Wirksamkeit |

**D'où venait 112,5** (lu dans le code, pas rejoué sur les données d'ABNAHME-2). Ce n'est pas la même grandeur : le moteur de la ville compte les heures sans personne après le meilleur remplacement ; « in Gefahr » compte aussi les Schichten bloquées par un cas (Nachweis, TÜV). Les deux se lisaient comme le même total.

**Pour COORD2.** `S1-klar-woche.patch` (`seite/klar.js#gefahr`) : la même coupe au dimanche dans la ville. Sans lui, la tuile de la ville compte encore le lundi suivant quand un cas le nomme. `git apply --check` passe ; la page n'a pas été reconstruite avec.

**Pourquoi fd8f613109a ne suffisait pas.** Sur l'appareil de Lohn, l'app ne compte que les Abweichungen qu'il peut voir. Celle de sa Lage arrive par le serveur, publiée par un autre poste (`zwilling:ein_zustand_1213`). Josan lit maintenant la même file que la Lage. Reproduit dans l'app montée : QM ouvert 80 secondes, puis Lohn.

**Aussi corrigé.** À 360, une pastille longue était coupée dans le mot (« EINSATZLEITUN / G »).

**À trancher.** La Lage de Lohn montre le titre de l'Abweichung, alors que le registre ne la lui montre pas. Josan ne dit que le nombre. Je n'ai pas touché à la Lage.
