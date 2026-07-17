# Lacunes confirmées par l'audit de visibilité du 17.07.2026

> Audit multi-agents (5 domaines) sur v2-socle. Ce sont des exigences annoncées « faites » mais qui ne le sont PAS réellement, ou qui sont invisibles en démo. À corriger AVANT de continuer P5. Le Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) fait foi.

## A. Annoncé « fait » mais absent du code (vrais trous — priorité 1)

- **A1. Notification « Baustelle storniert »** (Wortlaut §3) — aucune génération. Manque : émettre la notif aux MA planifiés quand un Schicht passe storniert/ausfall_*. Côté KV/démo + code.
- **A2. Urlaub/absence → Schicht « pendeln » + documentation du Fall** (Wortlaut §19/§23) — aucune logique de conversion côté app réelle (le trigger SQL existe mais SQL inactif). Manque : quand une absence chevauche une Zuweisung verte, repasser en pendeln + créer planungs_fall + notifier Einsatzplaner.
- **A3. Notification « Material geplant »** — commit 4bef427 le prétend, code absent. Manque : émettre `an:"dispo:material", typ:"material_geplant", ziel:{view:"material"}` à la saisie de matériel dans le Kasten + seed démo.
- **A4. « Chaque profil a la vue Einsatzplanung (lecture) + les statistiques »** (Wortlaut §8/§21) — faux. roles.js DISPO_ALLOW : 'plan' absent pour statistiker/material/lnb ; pas de vues stats pour material/lnb/kraftstoff. Manque : ajouter accès lecture 'plan' + un pack stats de base à tous les profils.
- **A5. Clic notification = no-op pour certains profils** + routage non strict des notifs tronc-commun (finance/stamm diffusées à tous). Manque : router chaque notif au bon profil ; garantir que la cible du clic est toujours autorisée pour le destinataire.

## B. Fonctionnel mais vide en démo (à seeder — priorité 2)

- **B1. Ansprechpartner** (nom+tel+mail) — en cours (workflow P4-Korrektur).
- **B2. LN côté Sakra invisible** sur Daniel/Teddy (aucun n'est Sakra en démo). Donner une Schicht « 150 SA » à Daniel, ou indicateur clair.
- **B3. Onglet « Dateien » LN-Management vide** — aucun fileId seedé. Seeder au moins un LN avec fichier.
- **B4. Escalade 2 rejets** — aucun LN démo à anzahl_ablehnungen>=2. Seeder un cas.
- **B5. Aperçus Tag/Woche/Monat/Jahr** — pas de composant PeriodSwitch partagé ; « par an » quasi absent. Créer un composant unique et le généraliser (au moins Tag/Woche/Monat partout où promis, + Jahr).

## A bis — Profil Fuhrpark distinct (Wortlaut §2/§6, redemandé 17.07)

- **A6. Fuhrpark doit être un PROFIL à part entière**, séparé de Kraftstoff. Actuellement roles.js n'a pas de drole `fuhrpark` (DROLE_ORDER : chefin, einsatzleiter, statistiker, lohn, kraftstoff, material, lnb) → le Fuhrpark est accessible via le profil Kraftstoff. À faire : créer le drole `fuhrpark` distinct (label « Fuhrpark », icône 🚙, DISPO_ALLOW = fuhrpark + plan lecture + stats), déplacer les vues Fuhrpark hors du profil Kraftstoff, seed démo d'un compte Fuhrpark. À faire avec la création des rôles P5 (Verwaltung + Teamleiter) pour tout regrouper.

## C. Différé assumé (transparent, pas un mensonge)

- Backend Supabase/tables no-op tant que pas de staging.
- Profil Teamleiter = P5.
- Exports premium = P7 ; i18n 6 langues des nouveaux modules = au fil de l'eau (LN actuellement DE seul).
- Push serveur (opt-in affiché, poussée réelle plus tard).

## Ordre de correction
1. Finir P4-Korrektur (LN Leistungszeitraum + Ansprechpartner) — en cours.
2. Corriger A1-A5 (vrais trous) + seeds B2-B4.
3. B5 (PeriodSwitch transversal) — peut se combiner avec P5/P7.
4. Reprendre P5 (qui crée Teamleiter, donc résout une partie de A4/A5 routage).
