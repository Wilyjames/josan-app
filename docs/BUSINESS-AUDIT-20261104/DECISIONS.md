# DECISIONS — prises seul, règle du §2 appliquée

| # | Heure | Décision | Règle / raison |
|---|---|---|---|
| 1 | 02:20 | BASE = `zug5` et non `ext/train-r364` (prompt §1 périmé : r364 date du 30.10 ; la production est c13c34fc9 depuis 01:23). | §2 « Choix de la branche de base » : le commit en ligne est connu par le témoin de déploiement de la coordination ; zug5 = en ligne + lots serveur déjà prêts. |
| 2 | 02:20 | Le train 5 (migrations serveur) part sur STAGING seulement cette nuit ; la production attend le réveil (MISE-EN-PRODUCTION.md). | §2 dernière ligne « production : jamais pendant la nuit » (consigne la plus récente du propriétaire, elle prime sur « déploie quand c'est vert »). |
| 3 | 02:20 | Comptes : les 30 comptes de campagne (15 rôles + M01–M15) remplacent `JOSAN_STAGING_KONTEN`. | §4 : secret de comptes disponible sous un autre nom ; jamais imprimé. |
| 4 | 02:20 | Les 10 vieux projets SIM-A/B/C de staging sont archivés à l'écran avant tout jeu (décision du propriétaire, 02:15). La semaine métier de l'audit se joue en données `AUDIT-` (§5.2) ; le monde SIM KW46 de la Schulung reste celui de la formation. | Décision propriétaire + §5.2. |
| 5 | 02:20 | Production : migrations 171300 (interrupteur Dokumente), 180290 (interrupteur S1 EIN) et 180395 (idle timeout, proposition) ne sont pas appliquées sans observation staging. | Prudence §2 migrations ; décisions antérieures de la coordination. |
| 6 | 02:40 | **Le propriétaire révoque la règle « jamais la prod la nuit »** (message du 04.11 ~02:40 : « publier également en prod dès que tout est vert »). Chaque train vert (suite complète + test:db + audit-rls) part staging PUIS prod ; migrations appliquées staging puis prod ; interrupteurs (171300, 180290) et 180395 seulement après observation staging. | Consigne explicite du propriétaire, elle prime sur PROMPT §2/§8. |
