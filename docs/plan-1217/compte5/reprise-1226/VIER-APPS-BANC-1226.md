# Les 12 passages, joués à l'écran · Z3, 26.12.2026

**Sur ce qui est en ligne** (train 66b, code `6140e3ac1dd`, clés de la production de 11:05), monde inventé, 16 profils, 1440 et 390. Outil : `scripts/vier-apps-1226/passagen.mjs` (copie dans `outils/Z3/passagen/`, avec les relevés).

## 1. Ce qui est vrai à l'écran, contre le tableau de SMART-3

| # | Passage | À l'écran, en ligne | Le tableau |
|---|---|---|---|
| 1 | Smart → Zwilling | Marche : le bon problème, le bon lieu ou la bonne personne, et la date quand Smart en montre une. Vu chez 13 profils. Teamleiter et Fahrgemeinschaft : rien à ouvrir dans Smart ce jour-là. | juste |
| 2 | Smart → Wily | Ouvre Wily sur l'onglet laissé la dernière fois (souvent Smart lui-même), sans la chose ni la date. Le retour perd la hauteur de la Lage chez 12 profils sur 15. | juste |
| 3 | Smart → Team | N'existe pas (15 profils) | juste |
| 4 | Zwilling → Smart | Seulement « Zurück zu Smart » d'un Dossier : même écran, même hauteur, à 1440 et à 390 | juste |
| 5 | Zwilling → Wily | Ouvre sur la bonne chose, **mais Wily contredit le Dossier**, voir §2 | trop optimiste |
| 6 | Zwilling → Team | Ouvre le bon chat, avec le nom. La date du Dossier manque presque toujours dans le chat (7 profils ; vue une seule fois, chez l'Einsatzleitung, pour des Nachweise). | juste |
| 7 | Wily → Zwilling | Une réponse ordinaire (« Wer arbeitet am 22.12. in Musterstadt Gbf? ») n'a **aucun** bouton vers la ville, chez 15 profils. Le chemin par le Dossier de la fenêtre Wily n'est pas joué. | trop optimiste |
| 8 | Wily → Smart | L'onglet à côté, rien de plus | juste |
| 9 | Wily → Team | N'existe pas depuis une réponse | juste |
| 10 | Team → Wily | Marche chez les 10 profils qui voient un chat de Mitarbeiter : le message part avec la question, le retour est le même chat | juste |
| 11 | Team → Zwilling | Seulement dans la ville et à 1440. À 390 le bouton n'est pas là. **Il ferme le Dossier** chez 5 profils (Kraftstoff, Fuhrpark, Lohn, Material, LN). | trop optimiste |
| 12 | Team → Smart | N'existe pas | juste |

Pas contrôlé ici : qu'aucun bouton ne mène à une application que le profil n'a pas. L'app du Mitarbeiter (9 et 10) n'est pas jouée ici.

## 2. Les fautes trouvées, en ligne aujourd'hui

1. **Smart et le Dossier disent 5, Wily dit « nichts Offenes ».** Einsatzleitung : « Fehlende oder ablaufende Nachweise: 5 », Dossier ouvert avec les 5 cochés ; « Was fehlt für … ? » répond « steht in dieser Lesung nichts Offenes. 5 Sachen stehen nicht bei den offenen Sachen der Stadt ». La ville est « vollständig gelesen ». Image : `outils/Z3/passagen/bilder/einsatzleiter-1440-5-wily.jpg`. Pareil et durable chez Master et QM ; chez Geschäftsführung et Statistiker seulement les premières secondes, puis la réponse est juste. Lieu : la page de la ville, réponse du Dossier. → JUMEAU-2
2. **« In der Stadt zeigen » ferme le Dossier** quand un bâtiment est ouvert (`team-zeigen` : `if (S.haus) raus()`). → JUMEAU-2
3. **« Wily etwas auftragen » ouvre le dernier onglet**, pas la question. → MA-3, SMART-3
4. **Wily depuis un message sans demande** : « Plan gesehen, passt. » fait proposer « Fahrten dem Plan anpassen ». Rien ne part sans la personne. → MA-3

## 3. Pas vérifié

La vraie production (joué sur le même code, base inventée) ; Fahrzeug, Beleg, Aufgabe un par un ; un vrai téléphone. Le nombre des deux côtés n'est comparé que pour le problème ouvert.

## 4. Ensuite

Le même banc avec les boutons neufs, clé `zwilling:vier_apps_1226` allumée, branche `c4/smart3-vier-apps-1226`.
