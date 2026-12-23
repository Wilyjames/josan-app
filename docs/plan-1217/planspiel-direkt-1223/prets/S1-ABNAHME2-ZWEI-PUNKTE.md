# S1 : deux points d'ABNAHME-2 (semaine en danger, Abweichungen chez Lohn)

- Branche `c4/smart-josan-fragen-1223` @ fd8f613109a, sur `c4/app-gesamt-1223` @ 897d6e0751c. Aucune clé, aucune migration, App.jsx pas touché.
- Tests : `lib/assistent`, `modules/assistent`, `planspielFassung/josan`, `smart/profil`, `josan-handeln-1223` : 2533 verts en UTC et à Berlin. Un fichier ne démarre pas ici (navigateur du test absent) : `integration-josan-reiter-1213-browser`. Pas rejoué dans l'app montée ni sur les données d'ABNAHME-2.

| Avant | Maintenant |
|---|---|
| « Stunden in Gefahr » allait jusqu'au lundi 28.12. (180 Std.) | du moment présent à dimanche. Une nuit qui commence dimanche compte. Le lundi est dit à part : « Nicht mitgezählt, weil erst nächste Woche: 1 Schicht mit 22,5 Std. » |
| « Fällt X aus … bleiben ab jetzt bis Sonntag 112,5 Std. offen » : le reste de toute la semaine, un troisième nombre | seulement la part de cette absence : « Davon bleibt nichts offen » ou « Davon bleiben 7,5 Std. offen » |
| Lohn : « Es ist keine Abweichung offen », la Lage en montrait une | « Im ganzen Haus: 1 Abweichung ist noch nicht bewertet. Dich betrifft davon keine. » Même règle et même source que la Lage. Ni titre ni contenu. Pareil pour les délais dépassés et la Wirksamkeit |

**D'où venait 112,5** (lu dans le code, pas rejoué sur les données d'ABNAHME-2). Ce n'est pas la même grandeur : le moteur de la ville compte les heures sans personne après le meilleur remplacement ; « in Gefahr » compte aussi les Schichten bloquées par un cas (Nachweis, TÜV). Les deux se lisaient comme le même total.

**Pour COORD2.** `S1-klar-woche.patch` (`seite/klar.js#gefahr`) : la même coupe au dimanche dans la ville. Sans lui, la tuile de la ville compte encore le lundi suivant quand un cas le nomme. `git apply --check` passe ; la page n'a pas été reconstruite avec.
