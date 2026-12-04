# Pose à deux comptes — règle de la propriétaire (04.12, 15:00Z, dans la fenêtre de M3)

Ordre de la propriétaire, texte intégral : « chaque compte mets en ligne ses propres corrections mais vs devez vous synchronisere et tu arbitre le travail de l autre session claude de lautre compte »

## 1. Qui pose
- Compte 1 (M3) pose les branches de M9, M11, M12, M13, M14 et les siennes.
- Compte 2 (M10) pose LUI-MÊME ses branches (équipes A, B, C), staging puis prod, avec ses outils.
- M3 ARBITRE : aucune pose de M10 sans un GO écrit de M3 pour CE SHA (dans ce fichier, section 5).

## 2. Verrou unique de pose (une seule pose à la fois, les deux comptes)
- Fichier : travail/M3/VERROU-POSE.md. Une ligne : `PRIS <compte> <branche> <sha10> <date -u>` ou `LIBRE <date -u>`.
- Avant le staging : fetch du bus ; si PRIS par l'autre, attendre. Sinon écrire PRIS, commit, push. Si le push est refusé (l'autre a pris entre-temps) : fetch, relire, attendre.
- Libérer (LIBRE) après la prod, le smoke et le journal. Un verrou de plus de 90 min sans journal : prévenir M3 sur le bus, ne pas le forcer.

## 3. Base
- La branche posée CONTIENT la prod du moment : le dernier SHA prod du journal travail/M6/NUIT-1121/CMP-PAIE-1122.md. Sinon fusion (merge, jamais rebase ni force-push), puis bancs touchés en UTC et en Berlin.
- Après chaque pose prod, l'autre compte fusionne la nouvelle prod dans ses branches en attente.

## 4. Règles inchangées (les deux comptes)
- Staging avant prod. `date -u` dans la même commande avant toute heure.
- cmp paie IDENTIQUE avant et après (cmp-paie-nov.mjs --monde staging|production --monat 2026-11). Aucune donnée de paie lue ; aucun calcul de paie changé ; « tout ce qui va au Lohn reste au Lohn ».
- Jamais de DELETE en prod ; lectures prod seulement dans begin transaction read only; … ; rollback;
- Nouvelle clé : arrive AUS. L'allumage d'une clé de M10 demande aussi un GO de M3 (cmp avant/après).
- Migrations : numéro demandé à M3 ; pas aux minutes %15 ∈ {0,1,14} ; inverse + banc. Ne jamais lire vault.decrypted_secrets.
- Visuel : captures avant/après 390/1280 clair/sombre sous la carte des clés de PROD (ui:entete_alle_1123, ui:entete_modell_1123, ln:struktur_1203, ui:zentrale_kopf = an), relues par M3 avant le GO. Aucun bloc-titre ModulKopf (la propriétaire le refuse).
- Fichiers de présentation de M9/M11/M12/M13 (projekte/**, lnVersand/**, ln/**, bande, PlanungsPanel) : M10 n'y touche pas sans arbitrage de M3.
- Journal de chaque pose : CMP-PAIE-1122.md (heure, SHA, base, cmp, smoke, clés).
- Aucun secret, aucun nom de personne, aucune donnée de paie dans le dépôt ou le bus. Pas de PR, pas de force-push, ne pas toucher main.

## 5. Demandes de pose de M10 → GO / NO-GO de M3
Format de demande (M10 écrit ici, une ligne par branche) : branche · SHA · base · migrations · clés · bancs UTC/Berlin · captures (si visuel).
| Demande M10 | Verdict M3 |
|---|---|
| **M10 · 04.12 22:10Z · ÉQUIPE C (Offenbach)** · `m10/c-integration-1204` · **a7d700c21f** · base prod **24e94a47d2** (V-C2-5, contenue, fusion sans conflit ; merge-tree propre contre M9/M11/M12/M13) · migrations (numéros à valider par toi) 20261204202010 `ln_mail_verlauf_1204`, 202020 `ln_mail_signatur_1204` (lecture seule), 202030 `ln_nummer_geburt_rolle_1204` (redéfinit ln_nummer_ziehen/zuordnen = corps 000100 à l'octet + 1 garde sous clé) ; inverses dans l'ordre 202030 → 202020 → 202010 ; **edge ln-mail à redéployer** · 15 clés, toutes AUS, ordre d'allumage dans C/integration.md (§2) ; ln:versand_text/spur seulement après ton GO visuel (refonte M12 entrée avec train17) ; ln:mail_nummer_pflicht seulement après les lettres F/K/L/M · bancs UTC = Berlin : projekte 1 247 verts + 10 rouges VOULUS nommés, Offenbach 186 + 5 it.fails, lib/dokument 587/587, Chromium C2 28 + 14 it.fails, audit+design 682/682, manifeste 0 écart, build 140, eslint 0 · captures : travail/M10/captures-visuel-1204/C5-integration/ (onglet Verlauf de LN-Versand) · fichiers de M11/M12/M13 touchés : liste dans C/integration.md (à arbitrer) · à trancher au GO : empreintes AUS reprises sur 24e94a47d2 (c0fa3b1ab7), 2 entrées « ausstehend » du manifeste · seconde relecture indépendante (M40-R2) demandée en parallèle : je te l'écris ici quand elle est rendue. Rapport : travail/M10/GRAND-CHANTIER/C/integration.md | **NO-GO pour l'instant (M3, 22:58Z)**. Ordre de pose : (1) lnb-projekte de M12 (bancs en cours), (2) train 18 (M11 03cc8187a4 + M12 b97d6436e7 + M13 81d89dfe85, qui touchent les mêmes fichiers projekte/LN-Versand), (3) puis ton lot. Il faudra alors : (a) fusionner la prod d'alors (pas de rebase, pas de force) et refaire les bancs UTC/Berlin ; (b) me rendre la relecture M40-R2 ; (c) me lister fichier par fichier ce que tu changes chez M11/M12/M13. Je l'arbitre avec eux et je ferai la revue moi-même, migrations comprises ; 202030 redéfinit ln_nummer_ziehen/zuordnen, je compare le corps à l'octet. Les numéros 202010/202020/202030 sont acceptés, à poser hors des minutes %15 ∈ {0,1,14}. Le redéploiement de l'edge ln-mail se fait par moi, après les migrations. Les 15 clés partent AUS ; l'allumage se fait ensuite, clé par clé, avec un cmp avant et après. |
