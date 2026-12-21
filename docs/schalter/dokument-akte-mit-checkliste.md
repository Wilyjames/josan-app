# dokument:akte_mit_checkliste

- **Clé** : `app_config.read_from["dokument:akte_mit_checkliste"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/lib/dokument/planFolger.js` (`planFolgenDurchgang`, `akteDerGrappe`).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF14 — décision M6). Écriture (registre des Akten) → R9 au staging avant l'allumage.
- Aucune migration, aucun magasin neuf, aucun DELETE : la porte existante `aktenRepository.konsolidieren`.

## Constat (prod, lecture seule, 17.11.2026)

195 Baustellen-Checklisten préparées par le plan, TOUTES « zu ergänzen » ; 195 sur 195 portent le manque
OBLIGATOIRE « AKTE » (`checkliste.js`, « Für diese Gruppe ist noch keine Akte konsolidiert »). Le registre
`state:akten` compte 9 Akten et n'a plus été écrit depuis le 30.10. Le plan dérive la Checkliste avec
`akte: null`, et l'Akte ne s'ouvre que par un geste manuel (« Akte anlegen » : Phase C, onglet LNW) que personne
ne fait. Aucune Checkliste préparée par l'app ne peut donc se compléter.

## AUS (défaut)
Comme avant : la Checkliste naît sans Akte, avec son manque.

## AN
Pendant le passage du plan, pour chaque grappe qui reçoit une Checkliste sans Akte :
1. le registre est lu UNE fois par passage ; si la grappe a déjà son Akte, elle est reprise (rien n'est écrit) ;
2. sinon l'Akte est ouverte par `aktenRepository.konsolidieren` — même numérotation (compteur, ou serveur sous
   `nummern_server`), même droit `akte` (tous les profils sauf QM), même trace au Verlauf
   (`akten_register_gesetzt`, motif « Akte mit der Checkliste aus dem Wochenplan angelegt ») ;
3. la Checkliste est dérivée de nouveau avec ce numéro : elle le porte, le manque « AKTE » disparaît.
   Une Checkliste déjà née sans Akte reçoit une version neuve sur la MÊME chaîne (elle est reconnue par son Kasten).

Ce qui ne change pas :
- plusieurs Akten touchées par la grappe (`mehrdeutig`) : rien n'est fusionné, un humain décide ; la Checkliste naît comme avant ;
- la porte refuse (profil sans le droit, panne) ou le registre ne se lit pas : le passage continue, la Checkliste naît comme avant ;
- sous `ln:auf_kommando` : une Akte existante est reprise, aucune n'est ouverte ;
- le Leistungsnachweis n'est pas touché.
Le bilan du passage dit ce qui s'est passé : `bilanz.akte = { angelegt: [numéros], uebernommen: n, offen: [motifs] }`.

## Effet à l'allumage
Au premier passage du plan qui suit (le plan doit bouger, ou l'appareil relire), chaque grappe des semaines
chargées reçoit son Akte : autant d'entrées au registre que de grappes sans Akte, et une version neuve de leurs
Checklisten. Les « Unterschriften » et les « OK-Kästchen » restent des gestes humains.

## Preuve
`src/__tests__/hf14/hf14-akte-mit-checkliste.test.js`.

## Retour arrière
Retirer la valeur. Les Akten déjà ouvertes restent (elles ne se suppriment pas) ; leur numéro se corrige tant
qu'aucune pièce n'est sortie (`akteIstAusgegangen`).
