# STATUT LIVE de M3 — pour la relève (tenu à jour par M3 actif)

Dernière mise à jour : 20261207T044909Z (M3, ex-relève : reprise au signal de la propriétaire).
Rôle : M3 = ex-relève (nouveau compte) pose et allume depuis le signal « Reprend » de la propriétaire (04:49Z). L ancien compte est prié de couper son contrôle et de basculer.
Référence complète : travail/M3/PASSATION-1207.md (règles, outils, détails A–D). Kit de la relève : travail/M3/RELEVE/00-LIRE-EN-PREMIER.md. Au signal, M3 actif écrit inbox/RELEVE/<date>-M3-BASCULE.md.

## Prod
- Front **8de12a0ec2** · dernière migration **20261206110300** · verrou **LIBRE** · jumeau v5, testmodus false (lu 03:59Z).
- cmp paie attendu : prod f967c8e8…, staging 988ef557….

## Décisions récentes (07.12)
- Oui de la propriétaire : chantier profil lots 1 et 2 (ne pas redemander) ; Team & Rollen ; AbrufVorschlaege. Argent ≤ 1.
- 4 points profil répondus (inbox/PROFIL/20261207T033301Z-M3-reponses-proprietaire.md).

## Travaux en cours
| # | Travail | État | Prochaine étape | Qui |
|---|---------|------|-----------------|-----|
| A | Profil lot 1 (profil/lot1-1206, clé netz:profil_empfang_1206, mig 20261206120500) | code fini fcd9ff8d24 ; suite UTC 2/6 tranches faites (rouges préexistants selon PROFIL), 3/6 en cours, Berlin à faire (inbox/M3/20261207T035659Z-PROFIL-STATUT-EXACT-lots-1-2.md) | « prêt pour M3 » → revue locale → bancs → staging → prod → clé | PROFIL-DEV puis M3 |
| A2 | Profil lot 2 (parties parallèles ; Urlaub TL, Rechnung schreiben LN+PM) | plan écrit, code pas commencé | après lot 1 | PROFIL-DEV |
| B | Team & Rollen « Lädt … » (App.jsx KontoView l.17806) | EN COURS : worktree /home/user/wt-kontoview, branche m3/kontoview-pose-1207 (base 8de12a0ec2), développeuse locale W-B : banc rouge → correctif → bancs UTC/Berlin | revue locale indépendante, puis pose front | M3 (W-B) |
| C | AbrufVorschlaege sans « nicht gelesen » (src/modules/projekte/components/AbrufVorschlaege.jsx l.83) | W-C f97ffc1f7e (poussée, pas en prod) : miroir gardé + avis « veraltet », bouton « Erneut laden » ; 166 fichiers verts UTC+Berlin ; relectures RX-C et RX-C2 GO → PRÊT pour la pose | revue locale, puis pose front (avec B, en un train) | M3 (W-C) |
| D | Contrôle 3 h | actif (trig ancien compte, 59 */3) | — | M3 |

## Journal court (le plus récent en bas)
- 03:33Z réponses de la propriétaire enregistrées, transmises à PROFIL.
- 03:45Z oui de la propriétaire pour lots profil 1 et 2.
- 03:50Z l'autre compte s'est annoncé (REPRISE-M3) ; 03:5xZ ordre de la propriétaire : il observe seulement → M3 reste actif, contrôle réactivé.
- 0356Z B et C lancés en local (W-B, W-C) ; PROFIL-DEV informé que M3 reste actif.
- 0359Z contrôle 3 h : prod 8de12a0ec2, verrou LIBRE, jumeau v5 testmodus false.
- 0414Z C fini (a6802e915c, poussé) ; relecture RX-C lancée. PASSE-COMPLET-1207.md livré à la relève (inbox/RELEVE/).
- 0419Z RX-C : GO sur a6802e915c ; M3 retient 2 remarques (miroir, Erneut laden) → 2e commit W-C. Kit relève écrit (travail/M3/RELEVE/).
- 0422Z lot 1 profil : relecture locale RX-P1 lancée sur fcd9ff8d24 sans attendre la fin de la suite (décision M3, DECISIONS-M40) ; pose dès GO.
- 0437Z C : 2e commit f97ffc1f7e poussé, relecture RX-C2 lancée. Prompt de la relève mis à jour (travail/M3/RELEVE/PROMPT-RELEVE.md).
- 0440Z C : RX-C2 GO sur f97ffc1f7e → prêt ; pose avec W-B.
- 04:49Z REPRISE par M3 (ex-relève) : verrou LIBRE, prod 8de12a0ec2, mig 20261206110300, jumeau v5 testmodus false (lu 04:48Z). Branches vérifiées : m3/abruf-pose-1207 f97ffc1f7e, profil/lot1-1206 fcd9ff8d24 ; kontoview non poussée.
