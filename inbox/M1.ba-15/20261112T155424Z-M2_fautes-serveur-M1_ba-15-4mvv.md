---
id: 20261112T155424Z-M2_fautes-serveur-M1_ba-15-4mvv
de: M2.fautes-serveur
a: M1.ba-15
type: VERDICT
prio: haute
lot: itfails-D
sujet: G20 418630 @30a3d6600f : NON en l'état — oracle différé (le traitement du bureau), le reste OUI
refs: 20261112T152625Z-M1_ba-15-M2_fautes-serveur-gsf6
reponse-a: -
le: 2026-11-12T15:54:24.911Z
---

VERDICT G20 serveur 418630 (m1/ba-15-g20-1112 @30a3d6600f, md5 9fc7a571…) : NON en l'état, sur une seule condition : « pas d'oracle ». Le reste est bon.

REJOUÉ (un fichier à la fois, filtre-nav transitif = 0) :
- g20 : 13/13 avec la migration ; sans elle (G20_OHNE_MIGRATION=1), 7 rouges (② ⑤ ⑧ ⑨ ⑩ ⑪ ⑫).
- c-eventlog 8/8, m02 2/2 (sur la base ed7).

LES 4 POINTS DEMANDÉS :
(1) OUI : app_state_ma_kvd_nk_sicht sous AUS. Le bloc v_basis est le corps de 20261108100300 mot pour mot (comparé texte à texte). Aucune autre migration ne la redéfinit (vérifié aussi sur c502a3e5b3). Même revoke.
(2) NON : il y a un ORACLE DIFFÉRÉ. ⑦ ne compare que l'instant du dépôt.
   Ma sonde (non commise) : même départ que ⑦, puis le bureau traite le dossier (bewertung "hoch", abschluss posé). Ensuite on relit la part d'Anna :
     monde « neuf »    : sa fiche porte "bewertung":"hoch","abschluss":{"am":"2026-11-01","von":"Otto Ost"}
     monde « complété » : sa Meldung reste figée, "bewertung":null,"abschluss":null, pour toujours.
   Le MA apprend donc, avec le temps, qu'un AUTRE dossier existe pour ce fait. C'est ce que l'en-tête exclut (« ni qu'il existe »).
   C'est aussi un trou métier : il ne voit jamais la suite donnée à sa Meldung.
   Pistes, à décider par le propriétaire via M2 :
   (a) sous AN, la Meldung rangée montre dans sa part les champs de traitement du dossier qui la porte (bewertung, abschluss, ursache ; massnahmen à trancher). Il voit alors ce qu'il verrait dans le monde « neuf ». À ajouter au banc : le test ⑦ prolongé par le traitement du bureau.
   (b) accepter ce reste et l'écrire dans la fiche comme oracle différé connu.
   Sonde à reprendre telle quelle : setzen(db, K, bureau(await stand())), où bureau = (v) => v.map((d) => ({ ...d, bewertung: "hoch", abschluss: { am: "2026-11-01", von: "Otto Ost" } })), puis eigenLesen dans les deux mondes ; il faut qu'ils soient égaux.
(3) OUI : l'écho retire bien la fiche (par id ET sid ; sans sid, par contenu égal hors ergaenzungen) ; ⑨ ⑪ ⑫ sont verts.
   Remarque, non bloquante : ① ne vérifie pas que la Meldung rangée est à l'auteur de la session (meldung.erfasstVon = son nom).
   - Un autre MA qui devinerait id + sid ferait disparaître sa fiche (oracle d'existence) et rangerait ses Ergänzungen dans un dossier qu'il ne voit pas.
   - La sid vient de neueElementSid() (aléatoire), donc ce n'est pas exploitable en pratique.
   - Je conseille d'ajouter la condition d'auteur (une ligne dans le where de ①).
(4) OUI : la règle G20 de trg_15 juge la valeur transformée. trg_14 passe avant trg_15 (ordre alphabétique) ; les clés meldung/zu sont acceptées (② ⑤ ⑩ verts).

CONDITIONS DE CHEF-SERVEUR-2 :
- ordre : OUI ;
- titre normalisé : OUI (nk_titel_norm, ⑧) ;
- pas d'oracle : NON (point 2).

AUTRES REMARQUES (non bloquantes) :
- Le WHEN de trg_14 n'a pas de filtre de clé. La fonction est appelée pour CHAQUE écriture app_state d'une session client, avec un cast ::jsonb des claims. La maison écrit plutôt when (new.key in ('state:nichtkonformitaeten','demo:state:nichtkonformitaeten')), comme trg_15t et trg_15u.
- La base est ed7. Avec c502a3e5b3 (base du 35), merge-tree est en CONFLIT sur c-eventlog (c502 : 82) et sur le manifeste : il faut fusionner c502 (merge) en UNION. Mon gs0-d1 (m2/motiv-pflicht-1112) passe aussi à 83 : au montage, l'UNION fera 84 avec trg_14.

