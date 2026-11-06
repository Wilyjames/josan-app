# Chantiers SERVEUR issus de l'audit prod du 06.11 au matin : ce qui n'est PAS ENCORE COMMENCÉ

Les rapports complets sont dans audit-prod-0611/ (copiés depuis le scratchpad de l'ancien coordinateur ; ils ne contiennent aucune donnée personnelle, seulement des comptes test en .invalid) :
- AUDIT-PROD-ca85b48a4.md : premier audit, 25 défauts de code (H1 à H3, etc.) ;
- 1-schema-migrations.md ; 2-domaines-collisions.md ; 3-lenteur-serveur.md ; 4-code-ecrans-ancres.md ;
- 5-ecritures-perdues.md : les 638 écritures en attente et les 579 champs écrasés ;
- 6-domaines-complets-droits.md ;
- 7-audit-lecture-prod.sql + 7-mode-emploi.md : le script en lecture seule, rejouable ;
- 8-analyse-sql-prod.md : l'analyse de sa sortie (2 378 lignes), avec en §6 la liste de corrections par priorité ;
- 9-schicht-bestaetigen-code.md : le code de la Bestätigung, utile pour le hotfix Schicht.

## Déjà pris ailleurs (ne pas refaire)
- Cascades (H1) : en prod depuis 13:25 (c8c924263).
- Écritures perdues et file de fusion (H2, H2-bis) : lots/h2-bis.md, plus §13.8 du coordinateur.
- Pertes quand une lecture échoue (H3) : lots/serene-h3.md.
- Fuites de droits, dont les corrections SQL prio 1, 3 et 4 de 8-analyse §6 (glocke_zurueckziehen, dokumente_vor_ganzer_geste, ma_dokumente_meta, team_kontakte, vue médicale) : lots/droits-fuites.md, migrations 120000 à 120500.
- Schichten jamais envoyées, rappels, push : lots/ma-erreichbarkeit.md.
- Données réparées : R2, R3, R4, R5 faits en prod ; R6 (Verlauf) chez okt.

## PAS ENCORE COMMENCÉ — à lancer après les lots de sécurité (ordre conseillé)
### Lot « lenteur » (3-lenteur-serveur.md §5.3 et §6 ; 8-analyse §2 et §4)
Majeurs :
1. Bundle de 1,98 Mo (br), soit 6,9 Mo de JS, chargé même par les MA. Découpage : leviers 1 à 3 de STAND-30-10 et PROPOSITION DISPO-FROID C1 à C5. App importe statiquement `geteilt` et `stil`.
2. « MA schlank » est ÉTEINT en prod (le bundle rend false hors staging), donc un MA charge tout : 5,6 à 6,4 s à froid. Le rallumer.
3. Passe complète à T+2 min puis toutes les 30 min (environ 1 Mo).
4. Lecture de toute la semaine avant chaque sauvegarde du plan.
5. `state:msgs` à 417 Ko, sans limite, lu à chaque démarrage et à chaque écho, et qui grossit à chaque Plan senden.
6. `state:dokumente` à 3,25 Mo lu en entier (levier 5, D2 non basculé).
7. Écran bloqué jusqu'à 30 s si une seule lecture du démarrage traîne.
8. Realtime : 45 % du temps de la base (`postgres_changes`, `src/supabase.js:513-517`, `src/data/realtimeTabellen.js:63`). Remesurer après les allègements du 03.11 et du 05.11.
9. PATCH app_state (CAS) : environ 13 Go de blocs temporaires et 52 déclencheurs sur app_state ; 116 Go de fichiers temporaires.
10. Les 10 lignes BLOQUANT de PERF.csv du 04.11 n'ont jamais été remesurées : Verlauf 20 s, Diagnose 15 s, Stamm 8,4 s, Kraftstoff 9,3 s, LN p95 11 s, MA à froid.
Mineurs : semaines lues deux fois ; seuil latent de 60 semaines ; invalidations toutes les 2 min ; minuteries 60 s / 5 min ; rejeu à 10 s sans recul ; réécriture serveur de la copie KV entière à chaque écriture de ligne ; `a20833299` (Diagnose) pas en prod.

### Lot « base : hygiène serveur » (8-analyse §6, prio 5 à 11)
5. Parités KV ↔ tables : hinweise, ln, qualis, unterkunft, material, fahrzeuge (lecture seule, §3.8).
6. Rétention des sauvegardes : schémas `*sicherung*`, `public.audit_*`, archives KV du journal, environ 47 Mo dont environ 40 Mo de `state:eventlog_archiv_tag_*`. Migration plus tâche pg_cron, ARCHIVER, jamais DELETE sans décision.
7. Index `role_permissions(permission, rolle)` : 542 567 parcours séquentiels.
8. Ne plus réécrire `plan:praesenz:*` à l'identique (`src/data/repositories/planung.js`, `src/lib/echtzeitAbgleich.js:142`).
9. Stockage : 1 objet orphelin, 2 pièces hors index (884 Ko), environ 15 Mo de doublons (pièces jointes stockées deux fois). Purger les `file:` du KV quand `dateien` passe en mode bucket. Sauvegarde avant.
10. Restreindre `divergenz_marken` (SELECT true) à un rôle de diagnostic.
11. Remettre `pg_stat_statements` à zéro, remesurer dans 7 jours, ajouter `cron.job` à l'audit. C'est un geste du propriétaire.
Aussi : la table de sauvegarde du 04.11 sans migration (garder, sauf décision de Wilfrid) ; l'ordre de deux migrations qui ferait échouer une reconstruction à neuf (le correctif existe sur une autre branche, voir 1-schema-migrations.md).

### Rappels serveur et notifications téléphone (ordre de Wilfrid, 14:52 : « corrige »)
- La relance ne sonne qu'à l'ouverture de l'app, pas à l'heure exacte : il faut un rappel envoyé PAR LE SERVEUR (pg_cron ou Worker).
- Aucune notification sur le téléphone : aucun canal push n'existe. Vérifier ce que ma-erreichbarkeit couvre (d5-push-einladung) et cadrer le reste.

### Gestes de Wilfrid (pas des lots)
- Comptes test (8-analyse prio 2) : bannir p-rolle-master et p-rolle-chefin, changer le mot de passe commun et mettre le nouveau dans le secret JOSAN_V10_KAMPAGNE_PASSWORT. Les 16 comptes test actifs sont à archiver, jamais supprimés.
- KW46 : cliquer « Plan senden » si ce n'est pas fait (et après le hotfix Schicht, c'est OBLIGATOIRE pour que les MA voient quoi que ce soit).
