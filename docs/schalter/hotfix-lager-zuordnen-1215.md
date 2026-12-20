# hotfix:lager_zuordnen_1215

**Clé** : `read_from["hotfix:lager_zuordnen_1215"]` = "an" (AUS par défaut), client seulement.
Rückweg : clé absente ou ≠ "an" → l'app d'aujourd'hui, à l'octet (banc ② : rattachement nom → article, noms à
vereinheitlichen, calcul du Lager et rendu de l'onglet Lager-Abgleich contre la prod 68cdb3a561, 4 valeurs éteintes,
même avec des `zugeordneteNamen` déjà posés). Les noms gardés restent sur l'article, inertes clé AUS ; pour les retirer :
« Zuordnung lösen » clé AN. Aucune migration.

**Pourquoi** (propriétaire, 15.12) : « hotfix : on doit pouvoir a chaque fois qu il ya un probleme d orthographe dans le
plan on doit pouvoir dire a quel nom l orthographe correspont dans le laga ». Exemple : un nom du plan écrit autrement que
l'article (« GSM-R » sur plusieurs Baustellen) tombe dans « NICHT IM LAGERBESTAND » et le Lagerbestand ne le compte pas.

**Ce que fait la clé** (Material → Lager-Abgleich, section `mat.abgleich.ohne-artikel`) :
- chaque ligne « Nicht im Lagerbestand » reçoit un bouton « Zuordnen » (seulement pour qui peut écrire le Material) ;
- il ouvre une petite liste d'articles du Lager avec un champ « Artikel suchen » : d'abord les candidats quand le nom
  « passt zu mehreren » (FA Normal / FA Magnet…), puis la ressemblance d'orthographe (distance d'édition sur la clé de
  comparaison de `materialName.js`) ; la recherche filtre sur le nom de l'article ;
- la Leitung choisit un article et confirme (« Namen zuordnen? … Ja, zuordnen ») ;
- le nom du plan compte alors pour cet article partout où le plan se rattache au Lager (`artikelZuName`) : Lagerbestand
  et Abgleich (`materialEngpass`, `lagerUebersicht`), l'alerte « Lagerbestand reicht nicht », le radar ; l'écriture
  voisine sans tiret (« GSM R ») suit par la clé de comparaison ;
- la ligne associée se lit « Plan-Name → Artikel » (avec ses Baustellen) dans la même section, et « Zuordnung lösen » la
  retire (le nom redevient « Nicht im Lagerbestand »).

**Ordre du rattachement, clé AN** : l'identifiant posé sur la ligne, puis le nom exact d'UN article, puis la Zuordnung
(le nom tel quel, sinon sa clé), puis les règles d'avant (clé, début de clé). Un nom que deux articles porteraient en
Zuordnung ne rattache rien ; la porte l'empêche (un nom, un article : rattacher ailleurs le retire de l'ancien article).

**Stockage** : aucun magasin neuf. Le nom se garde SUR L'ARTICLE, champ `zugeordneteNamen` (liste de noms) de
`state:material` (tiroir `inventar`), comme `verbrauchsart` — même file (`seriellesRepository`), même garde
(`torWache("material")`), même droit (`darfSchreiben("material", …)`), même trace : `audit` du module et Verlauf
(« material_name_zugeordnet » / « material_zuordnung_geloest », ancien → nouveau, la personne). Le plan, les mouvements et
le stock ne sont jamais réécrits. Les calculs SERVEUR du matériel (SQL) ne lisent pas ce champ : ils gardent la règle
d'avant.

Porte : `materialZuordnungTor` (export à part de repository.js, pas une méthode de plus sur `materialRepository`, dont la liste
de portes est épinglée).
Fichiers : `src/lib/hotfixLagerZuordnen1215.js` (la clé ; lecture pure des noms gardés) ; `src/modules/material/
namenZuordnung.js` (la liste, les plus proches en tête) ; `src/modules/material/namenZuordnungTor.js` (la porte) ;
`src/modules/material/components/LagerZuordnen.jsx` (bouton, liste, « Plan-Name → Artikel ») ; lignes complétées :
`materialName.js` l.35 et l.115, `LagerAbgleich.jsx` l.32, 46, 152, 158, 164, 167 (236 lignes, aucune ajoutée),
`verlauf/aktionen.js` l.1289 ; `repository.js` : la porte branchée en fin de fichier. Aucune ligne dans App.jsx,
AssistentFrage.jsx, styles.js, ni la paie.
Banc : `src/__tests__/lager-zuordnen-1215/lager-zuordnen-1215.test.jsx` (UTC et Europe/Berlin). Captures :
docs/captures/lager-zuordnen-1215/ (données inventées, « (erfunden) »).
