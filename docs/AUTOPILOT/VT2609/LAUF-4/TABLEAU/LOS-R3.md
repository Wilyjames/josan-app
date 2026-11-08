# LOS-R3 · tableau d'état (Rechte und Server-Türen, QCM du 30.10.2026)

Un fichier à moi seul, sur la branche `feat/qcm-los-r3`. J'écris l'état le plus
récent en tête, un paragraphe daté par état, jamais une puce. Le lot porte cinq
identifiants de `docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md` : K05.4b, C16, C13,
C15 et C14. Aucun PR, aucun merge, aucun déploiement, aucun schalter posé,
aucune suppression, aucun passage de données : je ne pousse que sur ma branche.

**30.10.2026, le banc voisin rouge est repris, sur décision du Leitstand.**
ENTSCHIEDEN (R3) : qui met en œuvre un ⚠ retrait doit tirer avec lui les bancs
qui figent l'ancienne règle. J'ai donc touché une FICHE QUI N'EST PAS DE MON
LOT, et je le dis haut :
`src/__tests__/urgence-1410-mitarbeiter-liest-und-server-adressiert-pglite.test.js`,
lignes 162 et 165 (l'identité de l'essai) et lignes 170 et suivantes (un essai
nouveau, purement ajouté). L'essai « après : le planificateur lit la semaine
comme avant » agissait sous `einsatzplaner`, qui portait `plan.write` dans le
standard (`20260718990000_seed_config.sql:40`) ; il agit désormais sous
`einsatzleiter`, qui le porte APRÈS le retrait (même fichier, ligne 41, que
K05.4b ne touche pas). Les zusicherungen sont signe pour signe les mêmes : le
diff ne montre que les deux mots de rôle. Rien n'est affaibli, et c'est mesuré
et non affirmé : le nouvel essai montre que `einsatzplaner` a zéro ligne dans
`role_permissions`, que l'écriture lui est refusée par une exception
(« Keine Berechtigung, den Wochenplan zu schreiben » — mesuré, elle est LEVÉE,
pas rendue en `{ ok: false }`), que la lecture rend `kein_recht`, et que
`einsatzleiter` garde ses droits dont exactement une ligne `plan.write`. Le
retrait est ainsi tenu par un banc, au lieu d'être seulement la disparition
d'un essai rouge. Banc 9/9, code de sortie nu 0, contre 8 essais dont 1 rouge
avant. Une vingtième mutation : retirer le `delete` de K05.4b fait rougir le
nouvel essai.

**30.10.2026, un banc voisin rouge, cause épinglée à la machine (repris depuis, voir plus haut).**
`src/__tests__/urgence-1410-mitarbeiter-liest-und-server-adressiert-pglite.test.js`,
essai « après : le planificateur lit la semaine comme avant », tombe. Il agit
sous l'identité `einsatzplaner` et attend qu'elle écrive puis lise le plan de la
semaine. La cause est K05.4b, pas C14, et ce n'est pas deviné : sans
`20261031123700` le banc est 8/8 vert, avec lui 1 rouge sur 8 ; et sans
`20261031123730` il reste rouge. C'est exactement le ⚠ retrait que l'Inhaber
demande en K05.4b, et ce banc encode les anciens droits. Je ne le retouche pas,
il appartient à un autre lot. Les voisins de `rollen_von`, eux, sont verts : 102
fichiers, 1800 verts, 1 rouge (celui-là), 2 échecs attendus.

**30.10.2026, C14 livré, le cinquième et dernier identifiant.**
`20261031123730_c14_nur_aktives_profil.sql`. Le trou mesuré : `rollen_von`
(20261028030000, ligne 90 et suivantes) fait l'UNION de `profiles.rolle` et des
rôles tirés de `array[drole] || droles`, donc un compte à deux profils est les
DEUX rôles au serveur en même temps, quel que soit l'écran ouvert. La réponse de
l'Inhaber est « le profil actif », avec un retrait voulu des droits des autres
profils pendant ce temps. Comme la règle touche chaque contrôle de droits
(`aktuelle_rollen()` délègue à `rollen_von`, et c'est le chemin des policies),
elle arrive derrière un schalter `app_config.rechte_nur_aktives_profil`, STANDARD
AUS, et le fichier ne pose AUCUNE ligne dans `app_config` : poser la clé est le
geste du Deploy, pas le mien. Une seule fonction est retouchée, vérifié par
lecture et non supposé : `rollen_von` n'est défini qu'une fois dans tout
`supabase/migrations`, et `aktuelle_rollen()` n'a pas de copie de l'union. Banc
`src/__tests__/rechte/c14-nur-aktives-profil-pglite.test.js`, onze essais, onze
verts, code de sortie nu 0. Cinq mutations, cinq tuées. La cinquième avait
SURVÉCU au premier tour et je la nomme : retirer le court-circuit du salarié
(`role = 'mitarbeiter'`) ne changeait rien, parce que `rolle_aus_drole` court-
circuite déjà sur le même mot et qu'aucun de mes comptes ne portait une `rolle`
dérivée. Elle meurt depuis que le banc tient un salarié dont la `rolle` a dérivé,
exactement le cas que C13 répare et qui existe en base le temps que le nettoyage
passe : sans le court-circuit, l'UNION lui rendait son ancien rôle à côté de
« mitarbeiter ». `db-manifest vergleich` 0 écart, 2117 acceptés, avec la ligne
`20261031123730` ajoutée au bloc `ausstehend`.

**30.10.2026, C15 livré, et une mutation qui avait survécu.**
`20261031123720_c15_anon_tuer_zu.sql`. Mesuré sur r363 : `anon` n'a aucun droit
de table ni de fonction, mais `pg_namespace.nspacl` de `public` porte encore
`anon=U/pg_database_owner`. La porte annoncée fermée depuis le 07.08 par
`docs/CONTROLE-AUTORISATION.md` l'a été À LA MAIN dans le dashboard : aucune
migration ne la porte, et un projet reconstruit la rouvrirait. Le fichier retire
l'usage du schéma, les droits déjà posés et les droits par défaut. La liste
autoritaire des « neuf points » de C15 n'a pas été retrouvée et ma question au
Koordinator (#43, 6532411779 point 2) est restée sans réponse : la liste ouverte
part au RENDU plutôt que dans le fichier. Un point mesuré y figure : une table
créée après coup naît avec `rowsecurity = false`, et l'imposer demanderait un
déclencheur d'événement sur le DDL, trop large pour ce lot. La mutation « retirer
`alter default privileges` » avait survécu, parce que PGlite part avec
`pg_default_acl` vide ; le banc simule désormais les droits par défaut de
Supabase et mesure qu'une table neuve donnait quelque chose à `anon` avant le
verrou. Elle est tuée depuis (`7ea7c6a23`).

**30.10.2026, C13 livré.** `20261031123710_c13_rolle_folgt_profilwechsel.sql`.
Le déclencheur de n°389 dit lui-même qu'il « ne remplit que le vide » : au
changement de profil, `rolle` porte l'ancien profil et sort intacte, et le chemin
qui change un profil (`functions/admin-accounts/index.ts:475`) ne la pose pas.
Ce sont de vrais droits, à deux endroits : l'UNION de `rollen_von`, et le claim
`user_role` que des policies testent directement. Le banc mesure le trou avant
la migration : après un passage de Teamleiter à Lohn, `rollen_von` rend DEUX
rôles pour un seul profil. Le comptage et le nettoyage de la dérive déjà en base
ne sont pas ici, et le compteur n'est pas rebâti : il existe comme
`KONTEN_ROLLE_OHNE_PROFIL_SQL` sur `fix/rechte-schirm` @ `34a87e5a2`, et deux
lots n'écrivent pas le même fichier.

**30.10.2026, C16 livré.** `scripts/production-factory-reset.mjs` exige
désormais `--bestaetigung="données réelles"`, au caractère près, avant tout geste
destructeur, et ne refuse ni deux fois la option ni un texte approchant. Le
« seul droit commun » que l'Inhaber demande était DÉJÀ en place : le banc le
prouve mécaniquement plutôt que de le rebâtir, en montrant que les trois chemins
(`saat.js:694`, `demo/global.js:58`, `backup.js:1043`) passent tous par
`sonder.werksreset`, standard `["master"]`.

**30.10.2026, K05.4b livré.** `20261031123700_k05_4b_einsatzplaner_standard_weg.sql`
retire les 34 droits de `einsatzplaner` (dont douze droits d'écriture), valeur
d'enum conservée, rollback complet des 34 dans l'en-tête. Je n'ai PAS retouché
`rechte_setzen`, `rollen_von` ni `drole_aus_rolle` : c'est exactement la classe
de collision que j'avais diagnostiquée comme Prüfer (deux branches qui
`create or replace` la même fonction, le plus grand horodatage gagne en
silence), et le verrou `110600`/`136600` est pris par un autre lot.
