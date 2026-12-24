# Interrupteur `baustelle:karte_1223` — la Baustelle ganz : où elle en est, ce qui manque, qui le fait

23.12.2026, A1 (compte 4). Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
- Pour savoir si une Baustelle est prête, il faut aujourd'hui ouvrir cinq endroits : le Kasten, « Plan senden », les Leistungsnachweise, le projet, la Projektierung.
- Une adresse, un budget, un prix ou une facture qui manque ne se voit qu'après coup, dans un calcul vide.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur, lecture en erreur) : l'écran d'aujourd'hui, rien n'est lu en plus.
- AN : tout en bas du Kasten ouvert dans le Wochenplan, une carte fermée sur une ligne (Chef, 23.12, 23:05 : « ganz unten ») ; un clic l'ouvre :
  1. une phrase : quand, combien de Schichten, combien de personnes, combien de points à régler ;
  2. trois lignes, la plus urgente d'abord, « Alle zeigen (n) » pour le reste ; ouverte, chaque ligne donne les sept réponses, sa liste et le bouton qui mène au bon champ ;
  3. une phrase verte pour ce qui va bien ; ce qui n'a pas pu être lu est nommé.
- Lignes possibles : équipe incomplète, plan pas envoyé, Zusage manquante, Absage encore au plan, champs vides, adresse, Leistungsnachweis, Rechnung, projet, budget, prix, Sicherungsplan absent, non valable, non lu, en Entwurf, en attente de contrôle, équipe différente du plan.

## Limites
- Lecture seule : rien n'est écrit, rien n'est envoyé, rien n'est bloqué. Aucun montant n'est affiché.
- Projet, budget et prix : seulement pour qui voit les projets. Plans de sécurité : seulement pour qui a la Projektierung.
- Le Budget ne vient que du projet : sans projet, une seule ligne le dit.

## Allumer
```sql
update public.app_config set value = value || '{"baustelle:karte_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée : l'écran d'hier revient au prochain chargement.

Banc : `src/modules/einsatzsteuerung/__tests__/baustelle-karte-1223.test.js`.
