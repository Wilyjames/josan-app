# Preuves C2-KONZEPT-RESTE : AU-6.18, AU-4.2b, AU-4.2e (22.12.2026)

Base inventée du banc (`scripts/planspiel-abnahme-1222`), semaine du 21.12 au 27.12.2026, profil Geschäftsführung, vrais clics à 1440 et 390.
Clés : la carte de la prod (h93), plus celles nommées à chaque ligne. « Fait » reste à prononcer par ABNAHME.

## AU-4.2b, seulement « alertes LV de même cause regroupées » : vu marcher
- Version : c2/konzept-reste-p13-1222 @ e116b21f29e (h94 50f7da4be46 fusionnée). Clés en plus : `planspiel:plan_konzept_1222`, `planspiel:reste_orte_1222`, `concept:v2_lv_ursache_reichweite_1222`.
- Départ : Los P-9001 facturé et payé à 90 % ; Los P-9002 presque consommé, pas payé.
- Clics : « Alles finden », « Projektmanager », puis la maison sur la carte. À 390 : fermer d'abord la fiche et faire glisser la carte.
- Attendu : P-9001 = 2 alertes (Abrechnung, Verbrauch), 1 cause ; 18 Schichten de 3 personnes à 7,5 Std. = 405 Std.
- Obtenu : « 3 Alarme, 2 Ursachen » ; P-9001 « 2 Alarme · 1 Ursache · 18 Schichten, 405 Std. », vom 22.12.2026 bis 01.01.2027. Aucune écriture métier, aucune requête étrangère.
- Pas essayé ici : lot et position LV → besoin → plan → heures constatées → écart, postes manquants, Nachtrag (INNEN-W1).

## AU-4.2e, seulement « le conducteur occupe une place » : corrigé dans le calcul, vu marcher
- Version : c2/konzept-reste-p13-1222 @ d6b25b78a10 (h94 405f0ba69ec). Clé : `fix:v2_fahrzeug_plaetze_1222`.
- Départ : véhicules à 2 places passagers (3 avec le conducteur), équipes de 3, permis valables.
- Clics : « Quartiere », « Bett, Material, Fahrzeug je Schicht ».
- Clé AUS : sur les 14 premières Schichten, 9 « nicht möglich ». Clé AN, mêmes données : les 14 « bereit ». Même résultat à 1440 et 390.
- L'intérieur Fahrgemeinschaft dessinait déjà la place du conducteur à part ; il ne montre pas l'état de son permis (INNEN-W2).

## AU-6.18 : en partie
- Cas à la main (banc `plaetze-1222.test.js`) : une radio pour deux chantiers à la même heure ; lit pris cette nuit-là ; permis manquant ; voiture donnée à un autre le lendemain d'une nuit ; source non lue.
- Dans la ville (`planspiel:ressource_grund_1222`) : chaque « nicht möglich » ou « zu bestätigen » dit ce qui manque.
- Reste ouvert : `plan1222/optimum/kombination.js` cherche un seul véhicule par équipe ; une voiture privée est inconnue du contrôle ; véhicule attribué ailleurs entre aperçu et accord : pas essayé dans la ville.
