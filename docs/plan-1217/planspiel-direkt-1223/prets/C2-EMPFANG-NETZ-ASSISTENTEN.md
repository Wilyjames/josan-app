# C2-PREMIUM-TELEFON : qui reçoit quoi, le Netz, les anciens chemins, les trois assistants

Points 9.4, 9.7, 11.2 et 8.6 de `compte2/ABNAHME-PLAN-VERDICT-1223.md`. Fichiers : `seite/empfang.js`, `seite/stil-zz8-empfang.css`, une ligne dans `teile/b1-kopf.js` (Ebenen) et dans `menues.js` (groupes de la recherche).

| Point | Chemin (deux clics) | Ce qu'on lit |
|---|---|---|
| 9.4 | Loupe → la ligne ; ou Ebenen → « Wer bekommt was? » | Signaux, Abläufe et tâches : qui reçoit, porteur, remplaçant, règle, quand, où |
| 9.7 | Loupe → « Kompass », « Josan denkt mit », « Meine Schritte », « Motor der Abläufe » | Marqués « alt » : ce qu'il fait, ce qui le remplace, où on en est |
| 11.2 | Ebenen → « Netz, wer hängt an wem » | Flèches entre bâtiments, rouge si le fournisseur a une chose arrêtée ; toucher un bâtiment ne garde que ses liens |
| 8.6 | Un clic sur le pupitre violet dans la ville | Les sept réponses ; pour la paie, 18 types d'anomalie, sans nombre, montant ni personne |

## Décidé
- La règle n'est pas envoyée par l'app : elle est déduite du destinataire et du bâtiment, et la page le dit.
- Les tâches ne sont lisibles que pour Geschäftsführung et Administrator ; les autres profils le lisent en toutes lettres.
- Quand le Netz est allumé, les chemins du cas s'éteignent, puis reviennent.
- Les phrases « Warum » et « Ohne Handeln » des assistants, et ce que chaque bâtiment livre (`LIEF`), sont écrites à la main : à relire par qui connaît le métier.
- L'état des anciens chemins vient de `docs/schalter/zwilling-eine-verteilung-1213.md`, pas d'une mesure du jour.

## Données qui manquent dans le direct (pour C2-STUFE4)
1. Règle par ligne : `supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql`, ligne 225, `zwilling_verteilung()` ne la rend pas.
2. « Unbekanntes Profil » : 284 lignes du catalogue mêlent Mitarbeiter, Sakra et tous les bureaux. `src/modules/planspielFassung/direkt/bauer/einst.js`, ligne 101 (`kat`) et 108 (`prof`). Avec les noms « Mitarbeiter », « Sakra », « Alle Büroprofile », la page affiche tout de suite la règle 9 ou 10.
3. Assistants : `src/modules/planspielFassung/direkt/bauer/kom.js`, ligne 26 (`REGEL`), sans nom pour `planung_sakra_fehlt`, `planung_funktion_offen`, `ln_pruefscore`. Noms à donner : commencer par « Planungsassistent » ou « LN-Prüfscore ». En l'absence de ligne, la page dit « keine Meldung gelesen ».
4. Paie : `lohnPruefKonstate` (`src/modules/zwillingZustand/assistenten.js`) n'est pas branché, selon son en-tête. La page montre donc la liste des types, pas ceux trouvés ce mois-ci.

## Épreuves
- Neuve : `test-36-empfang` 23/23 à 1440 et à 390 (chaque ligne ouverte, nombre par règle = liste, droits, Netz, Lohn sans montant ni personne), aussi sur le bus fusionné.
- Vertes, avant la dernière fusion du bus : à 1440 03 15/15, 07 78/78, 08 95/95, 15 54/54, 24 33/33, 28-menues 64/64, 35-dingkarte 11/11 ; à 390 08 95/95, 17 24/24, 28-menues 71/71, 31 156/156.
- Rouges avec et sans ce travail, à 1440 : `test-23` 23/27 (A2, A3, A3b, A6) et `test-30` (s'arrête sur `focus`).
- Pas lancé : la suite entière, `pruefen-direkt.mjs`.
Images (données inventées) : `captures/premium/empfang-netz-assistenten-1440.jpg` et `-390.jpg`.

## Suite, 16:50 : les données de C2-STUFE4 (`c2/stufe4-1223` @ 040daefcb7c)
- La page lit la règle dans `ZUSATZ.einst.kat`, colonne 12, quand elle est là ; sinon elle la déduit comme avant.
- « Mitarbeiter », « Sakra », « Alle Büroprofile » et les noms des deux assistants sont reconnus sans autre changement.
- Essayé avec des données inventées de cette forme : `test-36` 23/23 à 390 ; pas encore avec le vrai kern reconstruit.
- `test-11` à 390 : 129/129.
