# FICHE DE LOT — M3.paiea39 · couloir LE-b (B5 + Einstellungen) · 14.11 ~09:50Z

Trains : T40 = aucun item. T41 = P1 P36. T42 = P1 P49 (fiche au 42).
Base : le commit définitif du gel 39 (candidat lu : origin/m4/train39-gel-1114 @e80fdb44ef). Branche : m3/t41-le-b-1114, créée depuis ce commit (merge, pas rebase).

## P1 P36 — B5 : le Lohnmanager décide à la main de la réduction du droit annuel à l'Urlaub (+ masquer la réduction au prorata)
Décision du propriétaire (QCM 07:17Z, n°1) : OUI, réduction à la main par le Lohnmanager ; l'app ne réduit jamais seule.

1. **Sources**
   - m3/b5-entscheidung-39-1113 @704907f1ed : 4 commits propres sur le 39 @536a7f2678 (fbbcb2d95d, 8ed5d81af9, efb4cd207c, b5c8ad03a7).
   - m3/wip-b5-kuerzung-1113 @3e4916fc11 : 1 commit, le masque `lohn:urlaub_kuerzung_ausblenden`. Il cache la ligne « Urlaubsanspruch anteilig gekürzt », que la prod affiche aujourd'hui (AbwesenheitHinweise.jsx:19).
   - Train 41.

2. **Fichiers touchés**
   - App, zone LE-b :
     - src/modules/lohn/urlaubKuerzung.js (neuf) ;
     - src/modules/lohn/urlaubKuerzungRepository.js (neuf) ;
     - src/modules/lohn/components/UrlaubKuerzungEntscheidung.jsx (neuf) ;
     - src/modules/lohn/components/AbwesenheitHinweise.jsx ;
     - src/modules/lohn/abwesenheitHinweise.js ;
     - src/modules/lohn/components/LohnBereich.jsx : 1 ligne remplacée, l'appel `<AbwesenheitHinweise … drole={drole} toast={toast} …>`.
   - src/modules/verlauf/aktionen.js : HORS DE MA BRANCHE. L'écrivain unique est M4 VERLAUF : mes deux clés sont demandées dans travail/M4/AKTIONEN-DEMANDES.md (consigne M3 6x5p).
   - ★ src/lib/backup.js : l.320, `"state:urlaubkuerzung"` collé à la ligne existante. JETON demandé.
   - Bancs :
     - neufs : src/modules/lohn/__tests__/b5-entscheidung/{_b5-aus-html.js, b5-aus-identique.test.js, b5-entscheidung.test.js}, src/modules/lohn/__tests__/hotfix-b5/b5-kuerzung-ausblenden.test.js, b5-urlaubkuerzung-garde-pglite.test.js ;
     - réécrits (1 ligne chacun, déclarés) : src/__tests__/audit-schirm-rendu.test.js (l.755), src/__tests__/qcm-los-b1/qcm-los-b1.test.js, banc-conges-1111-nicht-erfasst.test.js.
   - Docs : docs/schalter/lohn-urlaub-kuerzung-entscheidung.md, docs/schalter/lohn-urlaub-kuerzung-ausblenden.md.
   - Retirés de ma branche, car ils reviennent à M4 :
     - supabase/migrations/20261113433060_b5_urlaubkuerzung_entscheidung.sql : SQL envoyé à M4, numéro à choisir par M4 ;
     - supabase/baseline/manifest-abweichungen.json : l'entrée « ausstehend » 433060 est écrite par M4 avec le numéro neuf.

3. **Conflits contre @e80fdb44ef** (essai à sec, `git merge-tree --write-tree`, rien poussé)
   - src/modules/verlauf/aktionen.js l.1062 : je ne fusionne pas ce fichier. Je garde la version du gel, et M4 VERLAUF y pose mes deux clés (AKTIONEN-DEMANDES.md).
   - supabase/baseline/manifest-abweichungen.json : le conflit vient de l'entrée 433060. Je retire le fichier de ma branche (voir point 2) ; M4 l'écrit à la pose.
   - wip-b5 : aucun conflit.
   - Je règle les conflits moi-même ; je ne recale rien.

4. **Fichiers hors zone**
   - backup.js (★) : JETON à M4 (u0he). Puis, branche verte, « JETON backup.js P36 PRÊT » à CTRL (consigne M3 6x5p).
   - Bancs partagés src/__tests__/* : une ligne réécrite chacun, déclarée dans le RENDU. Je ne leur connais pas d'autre porteur au 41. Si M3 en nomme un, je lui envoie la demande.

5. **Migration** : SQL envoyé à M4 par le bus, dans le même passage que cette fiche (id dans le RENDU à M3). C'est la v2 relue : droit `lohn.urlaubkuerzung_entscheiden` au rôle lohn et à administrator seulement, lecture et écriture de la clé neuve, garde mois clos. Je ne pose rien et je ne choisis pas le numéro. Sonde avant pose (dans le SQL) : `state:urlaubkuerzung` doit être à 0 ligne.

6. **Interrupteurs AUS (neufs)**
   - `lohn:urlaub_kuerzung_entscheidung` : l'écran de décision ;
   - `lohn:urlaub_kuerzung_ausblenden` : masque la ligne au prorata.
   - Sous AUS, l'écran Lohn-Monat est identique à celui d'aujourd'hui (banc b5-aus-identique).

7. **Bancs et écran**
   - Bancs : la liste candidate sur le gel = les 5 bancs B5, les 3 bancs réécrits, puis la fermeture des bancs qui citent UrlaubKuerzung, AbwesenheitHinweise, verlauf/aktionen ou state:urlaubkuerzung (66 candidats sur e80fdb44ef). Au gel, je la passe par blanche.mjs et proc-revue.mjs, puis filtre-transitif.mjs --propres, et je compare avec vitest list (même nombre). Retraits : p033, p057, p068. Je joue sous le piège v2 avec un PIEGE_LOG à moi, « tentatives sortantes : 0 » exigé. Le reste (navigateur) va à M2.nav37.
   - Écran à contrôler par M4 : Lohn › Lohn-Monat, encart Abwesenheiten.
     - Sous AUS : identique à aujourd'hui.
     - Sous `lohn:urlaub_kuerzung_entscheidung` AN : profil Lohnmanager, la proposition avec « Kürzung anwenden (N Tage) / Nicht kürzen » et un motif ; décision tracée au Verlauf ; mois clos = boutons grisés avec la raison.
     - Sous `lohn:urlaub_kuerzung_ausblenden` AN : la ligne « anteilig gekürzt » disparaît.
     - CSS à 390 px et au bureau.

8. **Ordre de travail** (m3/t41-le-b-1114, depuis le gel)
   1. merge de b5-entscheidung, en gardant aktionen.js du gel (les clés sont posées par M4 VERLAUF) ;
   2. retrait du SQL 433060 et de l'entrée du manifeste ;
   3. merge de wip-b5 ;
   4. bancs 4 bis ;
   5. RENDU P36 à M4, copie M3 ;
   6. EN DERNIER, après « JETON backup.js P36 PRÊT » à CTRL et le JETON reçu : la ligne backup.js l.320, puis les bancs de sauvegarde et un RENDU complément.
