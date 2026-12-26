# La vérité du Leitstand : tableau des écarts (SMART-2, 26.12.)

Banc local, monde inventé, mercredi 23.12.2026, 05:30, clé `zwilling:leitstand_1226` allumée.
Monde A : aucune distance connue. Monde B : distances inventées de 90 à 130 km. Profils mesurés en B : chefin, einsatzleiter, fuhrpark, unterkunft, teamleiter, fahrgemeinschaft. En A : chefin, einsatzleiter, fuhrpark.

## Écarts trouvés et réparés (app)
| Question | Ville | Avant : Smart, Team, Wily | Après |
|---|---|---|---|
| Heures que le plan sauve (B) | 172,5 → 69,6 Std. offen | +106,5 Std., 66,1 offen | +102,9 Std., 69,7 offen (l'horloge a avancé d'une minute ou deux) |
| Schichten du plan (B) | 8 | 9, dont une finie avant l'arrivée | 8, et « 1 Schicht ist nicht mehr zu erreichen » |
| « Übernehmen » (B) | sans cette Schicht | avec cette Schicht | sans |
| Mehrkosten (B) | 334 € | Wily : 366 € (le trajet impossible était compté) | 334 € |
| Lit (B) | aucun dans le titre ni dans les coûts | « 2 Betten nötig » pour 2 h de route | aucun ; reste si la route est longue ou inconnue |
| « Was kostet der beste Plan? » après une réponse sur un véhicule | – | relu « der XX-UE 107 beste Plan », sans prix | 334 € |
| « Was passiert, wenn ich nichts tue? » | 12 in Gefahr | la liste de la semaine, 58 lignes | les 12 Schichten in Gefahr. Si un dossier est ouvert, la réponse parle de ce dossier |
| Monde A | 9 Schichten, 66 Std., mind. 85 € | pareil | inchangé |

## Écarts trouvés dans la page, pas réparés ici (page : JUMEAU-1)
| Où | Vu | Attendu |
|---|---|---|
| Mehrkosten ouvert | À droite 334 € pour 3 personnes ; en haut à gauche « Fahrt 195,88 € · Kosten vollständig » et « 1 Person, 1 Fahrzeug » (le plan du premier cas). Image `bilder-SMART-2/stadt-mehrkosten-zwei-zahlen-1440.png` | Le même plan des deux côtés. `KOSTEN.werte()` prend `opts()[S.opt]` avant `wochePlan()` |
| Même endroit | « Fahrt 195,88 € » contient 85 € de changement de véhicule | « Mehrkosten » |
| « So machen » (lu dans le code, pas mesuré) | `nehmen.js` dit « Unterkunft suchen » dès que le moteur le dit, même si la route connue est courte | La règle des coûts : lit seulement dès 400 km ou 180 Min. |

## Par profil : d'abord ce qu'il décide
« Jetzt entscheiden » de la ville : l'Einsatzleitung, l'Unterkunft et le Teamleiter voient d'abord leurs propres cas (« Wer : du »). Deux écarts pour la page : la Fahrgemeinschaft voit trois cas, aucun à elle (deux au Fuhrpark, un à l'Unterkunft) ; le Teamleiter voit « 5 Rollen fehlt ein Recht in der App », une affaire de l'Administrator. La Geschäftsführung voit le plus urgent de la maison. « Übernehmen » n'apparaît dans Smart que chez chefin et einsatzleiter ; les quatre autres voient le plan sans ce bouton. Le Fuhrpark et les autres profils n'ont pas été regardés pour cela.

## Pas vérifié
L'écart de JUMEAU-3 (« 2 Personen brauchen ein Bett » contre 3) n'a pas été rejoué. L'app du Mitarbeiter n'a pas été remesurée : ce lot ne la touche pas.
