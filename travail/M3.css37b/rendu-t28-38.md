RENDU T28 → train 38 — M3.css37b (ordre M3 18:22Z, porteur selon ba-24 …lqlz)
- Tête : m3/t28-38-1113 @13bacaf384 = m3/t28-37-1113 @c8d52e866e + merge a/train38-1113 @f8e84593c7. Merge PROPRE (0 conflit ; App.jsx, GfCockpit, StatistikBereich fusionnés auto). App.jsx 22520 lignes (inchangé). Aucun jeton utilisé : rien réécrit dans App.jsx après le merge. 0 signature. Merge-tree aussi propre sur la tête actuelle @0e3606b312.
- Delta T28 sur le 38 (f8e84593c7..HEAD) : 6 fichiers (App.jsx 23 <Empty schalterQuelle>, quelleGefallen.js, GfCockpit, StatistikBereich, 2 bancs t28). Tout sous read_from["ui:fehlerzustand"] ; AUS = identique.
- 4 bis : lecteurs-complets f8e84593c7 → HEAD = 2433 (md5 d638a814). filtre-transitif --propres + liste-blanche (M3.css37) + p033/p057/p068 retirés → blancs 2174 (md5 551b3b7e, vitest list --filesOnly = 2174). Navigateur 259 (md5 ad07dae8) → nav37.
- Passe blancs (piège v2, préfixe env complet + -u SUPABASE_ACCESS_TOKEN -u CLOUDSDK_AUTH_ACCESS_TOKEN) : 2167 verts, 6 rouges, 1 sauté ; 21811/21826 tests. « tentatives sortantes : 0 », /tmp/piege-*.log vide.
- Rouges, rejoués seuls sur 3 arbres :
  | rouge | tête 13bacaf384 | train 38 f8e84593c7 | prod 1e9ec7af02 |
  | leser-anker-poser ⑬ | rouge | rouge, même message | rouge |
  | sceaux-morts ② | rouge | rouge, même | rouge |
  | w2-datenschicht (carte générée) | rouge | rouge, même | vert |
  | kontrollen ① ⑦ | rouge | rouge, même | vert |
  | liens ④ ⑦ ⑧ ⑨ ⑩ | rouge | rouge, même | vert |
  | wache1 classe (fantôme audit_g6_nz_sicherung_20261104) | rouge | rouge, même | vert |
  Messages comparés (triés, sans durées/chemins) : tête = train 38 à l'identique. → 0 rouge apporté par T28. Les 4 « vert sur la prod / rouge sur 38 » viennent de la base du 38 (artefacts générés, chaîne au gel), pas de T28.
- « 2 rouges neufs (épingles) » : je n'ai trouvé aucun RENDU nav qui les nomme (FILE nav37 passe 26 sans retour). Les épingles citées dans T28 (k3-fin-telefon ①, S34 ×3) sont VERTES dans cette passe (16835 et 17494 laissés nus). Si ba-24 a les noms, je les règle à réception.
- ANKER non régénéré ici : ⑬ est rouge aussi sur prod et sur 38 avec le même message ; régénération = chaîne du gel (sinon conflit au montage). Je le fais sur ordre.
- Écrans pour nav37 (390 et 1440, clair/sombre, ui:fehlerzustand AUS et EIN, ?demo=, source en panne pour EIN) :
  App.jsx : Bilanz (3), MonatView (3), QuartalView, LohnMonatView (2), MaStunden (2), MaterialView (2), FinanzenView (3), LNView (2), FuelSec, PlanEdit, WhatsAppExport, Antraege, MaAntraege, ZertPflege, ShowroomView (2) ; modules : Statistik (8 états vides), GfCockpit (panne).
  Attendu : AUS = écran d'avant ; EIN + lecture en panne = message de panne au lieu de « vide ».
- Listes : travail/M3.css37b/t28-38-blanc-13bacaf384.txt, t28-38-nav-13bacaf384.txt.
