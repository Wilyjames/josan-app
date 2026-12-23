# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 23** · `c4/zwilling-neu-entscheidung-1223` @ ac8d196a718, réunie avec la tête `c4/zwilling-smart-tete-1223` au lot 21. Clé `zwilling:nach_planspiel_1223`, éteinte. **À poser avant** : les migrations de Z5.

**Lot 23 (ac8d196a718), à avoir AVANT d'allumer `zwilling:entscheidungen_einsatzleitung_1223`**
- **Défaut trouvé** : jusqu'au lot 22, l'Einsatzleitung lisait le nom d'un examen médical (« …: Bahnarzt-Untersuchung fehlt »). Le cas vient d'un fait du serveur, que la règle de la Verwaltung ne voit pas. Corrigé dans le calcul partagé, donc aussi pour la Lage et « Mein digitaler Zwilling » : « Pflichtnachweis fehlt », la date et le geste restent. En clair seulement : Administrator, Geschäftsführung, Verwaltung.
- Dossiers écrits au bureau (texte libre) : santé, famille, salaire ou montant deviennent « geschützt ». Filtré dans la page : le serveur les envoie encore à tout profil du bureau, comme aujourd'hui.
- La page recevait l'état entier de l'app (avec demandes et dossiers) pour sa première liste ; elle ne reçoit plus que les semaines, les noms et les véhicules.
- **Contrôle rejouable** : `scripts/planspiel-abnahme-1222/entscheidungen-geheim.mjs`. Marques inventées dans la paie, l'IBAN, les motifs, les messages, les pièces médicales et les dossiers ; cherchées dans l'écran et dans tout ce que le calcul envoie. Einsatzleitung 0 et 0, Qualitätsmanagement 0 et 0 ; la direction en montre, donc le contrôle voit. Avec le SQL de Z5. Les autres données que l'app charge pour ce profil hors de cette page ne sont pas jugées ici.
- À froid, rien ne saute : aucun cas ne s'ouvre seul avant la liste entière. Direction, 360, ×4 : liste à 1,4 s sans cas ouvert, puis le TÜV en retard ouvert avec son Vorschlag à 6,3 s (le Vorschlag seul venait avant vers 4,5 à 6,2 s). Liste gardée : 1,3 s.
- « Mo 28.12. » : ce jour-là seul le véhicule change ; la ligne Fahrzeug le dit (« nur das Fahrzeug wechselt, keine neue Person »).
- Sans Worker (repli rare) : le nom de l'examen est retiré sur cette page seulement.

**Lots 19 à 22 (23.12.)**
- Lot 19 (8b44c18ffe2), points d'ABNAHME-3 : le cas en retard est premier et ouvert ; deux Wege qui ne diffèrent que par les jours n'en font qu'un, avec le jour par personne. « Entscheidung anlegen » se voit pour Administrator, Geschäftsführung, Qualitätsmanagement (écran neuf seulement). Une étape qui attend un Ja est sous « Hängt ».
- Lot 20 (ebc4ad2b6d6), INFO-STANDARD pour Entscheidungen : la ligne dit depuis quand et les heures en danger ; la carte ouverte dit Warum, Betrifft, Sonst, Woher.
- Lot 21 (1349002976f), INFO-STANDARD pour Abläufe : la carte qui hängt dit la cause ET la Frist (avant une seule des deux) et ce qui attend derrière ; Woher au détail. Une étape de la paie est comptée, jamais nommée.
- Lot 22 (614a7f90585), « Fahrt nicht gelesen » : les distances des Mehrkosten servent aussi à la Fahrt (« 38 km, etwa 46 Min. », « geschätzt nach den Kollegen », « Entfernung nicht bekannt »). Direction : 25 Wege sur 25 disaient « nicht gelesen », il en reste 3, sans personne à amener. Un profil sans droit aux montants ne reçoit pas ces distances : il lit toujours « nicht gelesen » (Qualitätsmanagement 22 sur 22). Lui ouvrir les distances serait un droit de plus : pas fait.

**Preuve INFO-STANDARD § 6** (compté par mon script sur les mots, donc plutôt généreux ; RECETTE peut refaire le tableau)

| | Avant | Après |
|---|---|---|
| Entscheidungen, ligne (15 cas) | 2,1 sur 7 | 3,1 sur 7 |
| Entscheidungen, carte ouverte (15 cas) | 3,4 sur 7 | 6,8 sur 7 |
| Abläufe, liste (8 en cours, dont 2 qui hängen) | 3,4 sur 7 | 3,8 sur 7 |
| Abläufe, hauteur à 390 et 1440 | 2 234 et 1 080 | 2 280 et 1 063 |

Pour les Abläufe qui tournent bien, la carte ne dit pas de « Sonst » exprès. Clics : inchangés. Nombre affiché = liste : 15 sur 15 après « Alle ansehen ». Images : `captures/zwilling-1223/z3-info-vor-nach-390.png`, `-1440.png`, `z3-abl-vor-nach-390.png`, `-1440.png`. Vitesse, lot 20, 3 passages : liste 0,6 à 1,4 s, Vorschlag 0,6 à 4,5 s, aucun blocage au-dessus de 200 ms après l'ouverture ; pas remesurée en alternance.

**Sens inverse, joué avec deux sessions** (monde inventé, clé du geste allumée au banc) : la page du Planspiel est ouverte dans l'une, la décision est prise dans Entscheidungen dans l'autre ; elle est dans la page 27 s après le Ja. **Aucun patch de `seite/` n'est nécessaire.** Le banc n'a pas les sonnettes de la vraie base, le délai en ligne n'est donc pas connu.

**Les demandes à la première ouverture** (100 au banc, 50 à la seconde ; 4 avec la clé éteinte) viennent du calcul commun, pas de cet écran. Doublons exacts : la liste des comptes 4 fois (`innenBauLesen1220`, `innenW1Lesen1222`, `innenW3Lesen1222`, `innenQuellen1220` la demandent chacun), le catalogue 2, l'index des semaines 2, `state:fuhrpark` 2, les Regler 2. S'y ajoutent 6 lectures `lohnkosten_je_baustelle` (une par mois) et une vingtaine de clés lues une par une. À Z0.

**Ce qui marche** (app montée, monde inventé, clés de production)
- `/entscheidungen` (Administrator, Geschäftsführung, Qualitätsmanagement) montre les décisions du Planspiel : mêmes données ; ce qui coûte une Schicht d'abord (la plus proche en tête), puis le reste par délai. La page d'hier est sous « Bisherige Ansicht ».
- Lot 8, les mots de la page (`seite/klar.js`) : où, quand, ce qui manque (« Beispielhausen Bf: Helfer fällt morgen aus »), « überfällig seit 07:00 Uhr », aucun code (« für 200 » devient « für Helfer »). Ils sont repris dans `entscheidung/worte.js`, à la main : si la page change, ce fichier est à suivre.
- **Lots 16 et 18, plus de blocage** (direction, 360, processeur ×4, en alternance avec la version d'avant, 3 passages chacune). La cause était à moi : les Mehrkosten relisaient tout le plan dans la page, et la première liste relisait la semaine. Les deux passent maintenant dans le Worker que la liste a déjà ouvert ; s'il ne démarre pas, la page calcule comme avant. Après l'ouverture, le plus long blocage est de 196 ms (avant : 583 à 812 ms). Première liste 1,3 à 1,9 s (avant : 2,4 à 2,6 s), premier Vorschlag 4,3 à 5,2 s. Textes et montants identiques avant et après sur 15 cas (direction, 21 montants en €) et 12 cas (Qualitätsmanagement, aucun €), au lot 16. **Prix** : à la réouverture, plus de lectures du serveur en arrière-plan (51 au lieu de 34). **Reste** : le Leistungsnachweis de la Schicht n'est pas dans le Fall, donc pas montré ; suite complète du dépôt ; ouverture de la coque (Z4 la prend).
