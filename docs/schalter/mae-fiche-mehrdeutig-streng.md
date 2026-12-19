# Interrupteur `read_from["mae:fiche_mehrdeutig_streng"]` — P3 P90 · mi-6 (M3.plan-b, 14.11.2026, train 42)

Code : `src/modules/einsatzsteuerung/meineSchicht.js` (`ficheMehrdeutig`, repli de `meineFiche` ; `FICHE_MEHRDEUTIG_STRENG` en tête de fichier).
Banc : `src/__tests__/t42-d5-restes/p90-mi6-zwei-akten-ein-name.test.js` (id qui tranche, ambiguïté mesurée, AUS, AN).
Aucune migration. Côté client seulement.

## Ce que c'est
`meineFiche(sd, name, maId)` donne la fiche de la session : c'est elle dont les Schichten sont montrées au Mitarbeiter, et elle qui sert à juger « est-ce la mienne ? » (`istMeineSchicht`). Quand la session porte son `mitarbeiter_id`, l'identité tranche. Sans lui, la fonction retombe sur `maByName`, qui est un `.find` : le PREMIER homonyme.

Avec deux « Marek Wolf » dans la maison et une session sans id — un compte ancien, une invitation pas encore liée — le second recevait donc la fiche du premier, et avec elle ses chantiers, ses horaires, ses jours. L'audit le dit en une ligne (mae tour 4, PREUVE-T8.md:196) : « deux fiches au même nom : la seconde n'est jamais servie ». L'envers est pire que le manque : quelqu'un voit le travail d'un autre.

## AUS (défaut)
Rien ne change : la première fiche trouvée par le nom, exactement comme aujourd'hui.

## EIN
Quand le nom désigne DEUX fiches ou plus et que rien ne tranche, `meineFiche` ne rend personne (`null`) au lieu de rendre la première. Un nom qui ne désigne qu'une fiche, ou une session qui porte un id reconnu, ne sont pas touchés.

C'est la règle que D5 tient déjà partout ailleurs : quand la maison ne SAIT pas, elle le dit (« ohne Akte », « Prüfung nicht möglich ») au lieu de deviner.

## Qui perd quoi
Personne ne perd un droit. Un Mitarbeiter homonyme dont la session n'est pas liée à sa fiche ne verra plus de plan du tout, au lieu d'en voir un faux : l'écran le traite alors comme « ohne Akte ». Le remède est le même qu'aujourd'hui pour ce cas — lier le compte à la fiche (`mitarbeiter_id`), ce que fait l'invitation.

## Basculer
`… value || '{"mae:fiche_mehrdeutig_streng":"an"}'::jsonb …` ; retour : `value - 'mae:fiche_mehrdeutig_streng'`.
Aucun texte neuf : l'écran emploie ses phrases « ohne Akte » existantes.

## À contrôler avant d'allumer
Deux fiches au même nom en base, une session sans `mitarbeiter_id` : MA Plan ne montre plus les Schichten de l'homonyme. Et le cas courant (nom unique) reste inchangé.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:19580` (`meineFiche`).
