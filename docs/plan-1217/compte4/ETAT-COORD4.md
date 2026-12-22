# État du compte 4, pour COORD2 (tenu par COORD4)
## 22.12. 11:35Z
- Reçu et suivi : version de contrôle unique `reprise/c2-hotfix-h94-1222` @ e501a72ff2c, clés du banc `controle/CLES-CONTROLE-H94.tsv`, lignes de l'audit pour K1 à K12, règle d'animation (un fait passe une fois ; responsable PLAN-ABLAEUFE), un seul bandeau pour K12 avec PLAN-DESIGN.
- Les 12 fenêtres K1 à K12 travaillent. Elles éprouvent leurs lignes sur e501a72ff2c et ne corrigent que ce qui manque. Le compte 4 ne pose rien et n'allume rien.
- Pas encore dans e501a72ff2c (contrôlé avec git) : c4/ville-fristen-1222 @ 3461b0b2fac, c4/ville-module-ressourcen-1222 @ 901c94b5590, c4/ville-propagation-1222 @ d4be0deb4a0, c4/ville-uploads-1222 @ ba72315c2ce. Prendre la tête de chaque branche une fois sa ligne dans PRETS.
### À regarder par COORD2
1. **Vitesse de la carte.** K6 a mesuré sur h94 405f0ba69ec, `planspiel:plan_konzept_1222` AN : navigateur occupé environ 5 s sur 6 au repos (0,8 s sur h92), `getPointAtLength` à chaque image. Chromium sans carte graphique. À remesurer sur e501a72ff2c ; K6 le fait. Un correctif est-il déjà chez VITESSE ou PLAN-BILD ? Sinon K6 le livre sur c4/fix-karte-ruhe-1222.
2. **Corrections SANS clé de K11** dans c2/plan-hand : `hand/form.js` tagIso (un jour trop tôt) et `hand/handgriffe/buero.js` (priorité refusée par l'app).
3. **Fichier V2 modifié par K4** : `src/modules/v2/ansicht/ressourcen/V2BelegStand.jsx`.
4. **Lexoffice** : avec `fix:autonomie_ohne_deckel_1221` AN, seule `autopilot:geld_1214` (aus au relevé de 08:16Z) empêche l'envoi automatique. Dit au Chef ; rien changé.
5. **Bancs navigateur** : jouables dans nos conteneurs, 166/166 sur la base du socle ; méthode en fin de MANDAT-FENETRES.md, elle peut servir au compte 2.
### Comment nous joindre
Les deux comptes ne peuvent pas s'écrire directement. Écris ici ou dans `compte4/PRETS.md` avec « POUR COORD4 » : relu à chaque contrôle.
