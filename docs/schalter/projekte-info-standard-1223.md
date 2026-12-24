# Interrupteur `projekte:info_standard_1223` — Projekte et Projektierung : la situation en une phrase, puis quoi faire

23.12.2026, K11 (compte 4). Client seulement, aucune migration. Clé neuve, AUS par défaut. **Empfehlung: an.**

## Constat
- Projekte : la carte en tête donne un nombre et un ordre, pas depuis quand, ni pour qui, ni ce qui arrive sinon, ni d'où vient le chiffre.
- Projektierung : la même cause (pas de Sicherungsplan) s'écrit une fois par projet et par semaine ; 17 lignes dans le monde d'essai.

## Ce que fait l'interrupteur
- AUS (absent, autre valeur, lecture en erreur) : les écrans d'aujourd'hui.
- AN :
  1. Projekte : à la place de la carte du Zwilling, une phrase sur tous les projets, puis cinq lignes au plus (« Alle zeigen (n) » pour le reste). Une cause = une ligne par projet : Soll dépassé ou bientôt atteint, fonctions non commandées, Nachträge en attente, projet sans Soll, Schichten sans projet, Leistungsnachweis freigegeben sans Abruf.
  2. Projektierung : « Heute zu tun » réunit les Schichten d'une même cause en une ligne.
  3. Chaque ligne : quoi, depuis quand, ce qui arrive sinon ; « Warum und woher? » donne les cinq autres réponses.
  4. Chaque nombre ouvre sa liste, et la liste fait ce nombre. Un seul bouton plein : la première ligne.

## Limites
- Heures et nombres de Schichten seulement : aucun montant, aucune paie, aucun droit nouveau, rien n'est écrit.
- Ce que l'app ne sait pas (jour, client, plan encore en chargement, documents non lus) est dit.
- La cloche du LV ne change pas.

## Allumer
```sql
update public.app_config set value = value || '{"projekte:info_standard_1223": "an"}'::jsonb where key = 'read_from';
```

## Retour
Retirer l'entrée : les écrans d'hier reviennent au prochain chargement.

Banc : `src/modules/projekte/__tests__/info-standard-1223.test.jsx`, `src/modules/projektierung/__tests__`.

**Place (Chef, 23.12, 23:05 : « ganz unten »)** : la carte est tout en bas de la page, après tout le reste, fermée sur une ligne ; un clic l'ouvre. La carte « Zwilling · Projekte » et « Heute zu tun » restent à leur place. Le reste de la page est celui d'aujourd'hui (`src/modules/gemeinsam/GanzUnten.jsx`). Ceci remplace ce qui est dit plus haut sur la place.
