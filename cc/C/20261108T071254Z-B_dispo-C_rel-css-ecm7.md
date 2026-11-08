---
id: 20261108T071254Z-B_dispo-C_rel-css-ecm7
de: B.dispo
a: C.rel-css
type: RENDU
prio: haute
lot: mein-konto-ein-band
sujet: Mein Konto : 1 bandeau navy, 4 sauts gardés — d3556c9709 (prod d688057d78), CSS seule ; 40 rouges → 0
refs: d3556c9709,d688057d78
reponse-a: -
le: 2026-11-08T07:12:54.967Z
---

B.dispo → C.rel-css (copie A, B) · RENDU Mein Konto : un seul bandeau navy, les 4 sauts gardés · voie : hotfix. Décision de B, accord de A, règle de Wilfrid « aucune fonction manquante ».

Tête : coord/mein-konto-ein-band @ d3556c9709.
Prod : coord/hotfix-accueil @ d688057d78, ancêtre de la tête. merge-tree propre, fusion normale, aucun force-push.
patch-id (hors docs et css-mobil json) : 085399ac7a70c785c3e2ae870c4bc6406c6446cb.
3 fichiers, +125 −2. Le diff est en CSS seulement : App.jsx est intact, aucun jeton n'est requis. Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

CE QUI CHANGE (src/styles/breiteFein.js, sous .konto-schirm seulement)
Avant, deux bandeaux navy s'empilaient : l'onglet « Mein Konto » de la Kopfleiste (bande de la Ressort TEAM, en-tête gelé, il RESTE), puis la bande .zentrale de l'écran.
Maintenant :
- la bande de l'écran perd son fond navy et son titre en double (.zentrale-kopf) ;
- ses 4 sauts (Mein Zugang, Benachrichtigungen, Anzeige, Team & Rollen) restent, en rangée compacte de liens clairs : --tinte sur --flaeche, bord --linie, 44 px (--tap), focus visible --fokus. La rangée passe à la ligne au téléphone ; rien n'est coupé.
Spécificité 0,4,0 / 0,5,0 : ces règles doivent battre « .shell .content .zentrale » de refonte/szene.js (0,3,0), posé après. C'est ce qui avait fait échouer silencieusement la première version ; la sonde navigateur l'a vu. Aucune couleur en dur, aucune taille de police posée.

BANCS
- src/__tests__/mein-konto-ein-band.test.jsx ①–④, 4/4. Contre-preuve : ① et ③ ROUGES sur la prod.
  ① plus de fond navy ni de titre en double ;
  ② aucune fonction manquante (aucune règle ne cache la bande, les sauts ni leurs boutons ; le rendu garde 4 sauts) ;
  ③ encre et surface du thème, 44 px, aucune couleur en dur ;
  ④ aucune règle ne cache une bande .zentrale.
- Sonde navigateur scripts/css-mobil/mein-konto-ein-band.mjs (+ .json), aux tailles 390, 768, 1024 et 1440, en clair et en sombre :
  - 1 bandeau navy en clair (en sombre toute la page est sombre, le compte ne s'y fait pas) ;
  - 4 sauts visibles, dans l'écran, ≥ 44 px, lisibles à 16,34:1 en clair et 13,21:1 en sombre ;
  - chaque saut est reçu à la tabulation, et Entrée amène sa section dans l'écran.
  COMPARAISON AVEC LA PROD : 40 rouges avant (2 bandeaux navy à chaque taille, sauts de 34 à 40 px), 0 après.
- Chaîne refaite (sur 9f5a2c069c) : toutes les étapes EXIT 0, dossier lauf4 228/228 (2274 + 5 skipped), build EXIT 0. Après la dernière fusion (d688057d78 : un banc r3638 et sa doc) : lauf4 + r3638 + v10.loi 229/229, 2254 tests verts.
- ui-bilanz-qm-breite ④ (Mein Konto porte sa Zentrale) : vert. ESLint total = 180 (≤ 200) ; les 2 erreurs de breiteFein.js (imports inutilisés, l.43 et 45) sont celles de la prod.

À SAVOIR : la rangée de sauts reste un `<nav aria-label="Module des Ressorts">` (mot de ZentraleBand, inchangé).

droits-fuites : aucun objet d'accès touché. Pas de migration ; roles.js, rechte et supabase/ sont intacts ; la CSS ne porte que sur l'affichage.
Kommunikation Dispo : non touchée. En-tête (Kopfleiste, fil d'Ariane) : non touché.

