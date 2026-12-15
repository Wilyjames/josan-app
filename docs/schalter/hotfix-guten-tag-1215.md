# hotfix:guten_tag_1215

**Clé** : `read_from["hotfix:guten_tag_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : Lage, MaKopfTor et EntlastenFalte rendus
contre leur version de la base fbbaf09671, sous la carte de prod du 15.12 où `hotfix:entlasten_1215` = « aus »).
Aucune donnée à reprendre, aucun stockage.

**Pourquoi** (propriétaire, 15.12, après l'extinction de `hotfix:entlasten_1215` : « catastrophique, reviens comme
avant ») : « remets juste le Guten Tag avec mon prénom ». Le salut de la Lage avait disparu avec `ui:entete_alle_1123`
(32a1424481), qui remplace l'en-tête de la Lage — et sa ligne « Guten …, <Vorname> » — par rien.

**Ce que fait la clé** (affichage seul) :
- en tête de la Lage, au-dessus du Leitstand, une carte d'accueil sur toute la largeur (v2, propriétaire 15.12 :
  « bien plus grand et accueillant ») : « Guten Morgen / Guten Tag / Guten Abend, <Vorname> » en grand (Inter 800,
  clamp 2,15 à 2,9 rem, plus grand que le héros du Leitstand ; le prénom en or), la date en dessous
  (« Dienstag, 15. Dezember · KW 51 »), puis « Schön, dass du da bist. » (aucun chiffre) ; fond crème et or
  (dégradé doux, barre d'or à gauche, coins des cartes), en clair comme en sombre ; à l'heure de Berlin (5 à 10 Uhr : Morgen ; 11 à 17 Uhr : Tag ; sinon : Abend),
  le prénom du compte connecté (premier mot du nom ; jamais une adresse, un identifiant ou un rôle) ;
- Mitarbeiter : la petite ligne au-dessus du titre des onglets (Plan, Stunden…) dit « **Guten Tag, <Vorname>** · date », en
  gras, le prénom en or (pas en lecture seule ; l'onglet Heute porte déjà son salut) ;
- rien d'autre : aucun pli, aucun « Mehr anzeigen », Lage et Wochenplan inchangés (banc ③ : le HTML AN moins le nœud
  d'accueil = le HTML d'aujourd'hui, octet pour octet) ;
- avec `hotfix:entlasten_1215` aussi AN : l'accueil une seule fois (même nœud, Lage.jsx l.415).

Fichiers : `src/lib/hotfixGutenTag1215.js` (la clé ; `grussAn()` = guten_tag OU entlasten) ;
`src/components/EntlastenFalte.jsx` (le salut suit `grussAn` ; carte d'accueil ; `EntlastenMaGruss` en fin de fichier,
non épinglé, 171 lignes) ; `src/modules/ma-design/MaKopfTor.jsx`
l.15 et l.135. MaKopfTor : lignes complétées, aucune ajoutée (154 lignes). Aucune ligne dans App.jsx, LeitstandPremium.jsx,
Lage.jsx, le Wochenplan ni la paie.
Banc : `src/__tests__/guten-tag-1215/guten-tag-1215.test.jsx` (UTC et Europe/Berlin). Captures :
docs/captures/guten-tag-1215/ (v1) et docs/captures/guten-tag2-1215/ (v2). Données inventées (« (erfunden) »).
