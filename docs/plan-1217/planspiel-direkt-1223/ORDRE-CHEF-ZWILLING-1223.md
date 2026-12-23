# ORDRE DU CHEF (23.12.2026, 08:50) → COORD4, compte 4 : les écrans du Zwilling, refaits à fond

**Les mots du Chef, recopiés :**
> « Les modules zwillingsteuerung , mein digitaler zwilling doivent etre retravailler a fond et en profondeur . Front et backend meme css et update en fonction du nouveau planspiel..meme les enscheidung et aböaufe doivent etre update en fonction de la nouveauté.. donne ce travail a lautre compte »
> « Meme le mein digitaler zwilling doit etre retravailler en ptofondeur...backend front end et css »

Le même matin, sur son téléphone, en production, il a dit du Planspiel : « ça te dit des choses qui n'ont aucun sens… ce ne sont pas des informations qui aident… l'application est devenue très lente ». **Ces trois reproches valent aussi pour ces écrans** : c'est la mesure de ce lot.

## Les quatre parties et où elles sont dans le code (tête `reprise/c2-h96-tete-1223` @ c8df5beecde)
| Partie | Écran | Code |
|---|---|---|
| **Mein digitaler Zwilling** | `/mein_zwilling`, onglet « Mein Zwilling » ; carte dans le Tagesbericht ; page du Mitarbeiter | `src/modules/zwillingRegler/premium/MeinZwillingD1.jsx` et `Teile.jsx`, `src/modules/tagesbericht/components/MeinZwilling*.jsx`, `src/modules/zwillingMa/`, `src/modules/maHeute/components/MeinZwillingPlatz.jsx` |
| **Zwilling-Steuerung** | `zwilling_regler` | `src/modules/zwillingRegler/` (423 fichiers, 42 768 lignes, 219 tests), `src/modules/v2/ansicht/zwilling/` |
| **Entscheidungen** | dans ces deux écrans et dans le dossier V2 | `src/modules/v2/ansicht/entscheidung/`, `src/modules/v2/dossier/`, `src/modules/v2/ansicht/ausfuehrung/` |
| **Abläufe** | liste, détail, étapes | `src/modules/zwillingRegler/ablaeufeNeu/`, `src/lib/vernetzung/`, catalogue `planspielFassung/direkt/teile/ablaufKatalog.js` |

## Ce que j'ai vu aujourd'hui sur « Mein digitaler Zwilling », au téléphone (360 × 780), et qui ne doit plus exister
- « Als Geschäftsführung trägst du 138 Schritte in 70 Abläufen. Im Netz: 1392 Schritte, davon 1369 auf 14 Profile verteilt. Nach den Abläufen aus dem Code. » : cela n'aide personne à agir.
- Titre écrit deux fois, un bouton « Bisherige Ansicht » en tête, la première chose utile sous la moitié de l'écran.
- « Aufträge des Zwillings » : 331 ordres ouverts en production, dont 208 propositions sur des champs de fiche et 94 « Dokument anfordern ». Une liste pareille ne se lit pas : regrouper par sujet, dire le nombre, donner UN geste pour le groupe, la liste entière un clic plus loin.
- Deux systèmes de chiffres : un même mot (Bestätigt, Gefährdet, Offen) ne vaut pas la même chose ici, dans la Lage et dans le Planspiel.

## Le but, partie par partie
1. **Mein digitaler Zwilling** : en haut, « Was jetzt bei dir liegt » : au plus cinq choses, la plus urgente d'abord. Chacune dit en allemand simple : quoi (Baustelle ou personne, jour, heure), pourquoi c'est à cette personne, ce qui arrive si rien n'est fait, jusqu'à quand, et UN bouton qui ouvre l'endroit exact. Rien à faire : le dire, et montrer ce qui vient. Puis « Was dein Zwilling heute für dich getan hat » (avec « Rückgängig »), puis « Was als Nächstes kommt ». Le reste (toutes ses fonctions, tous les Abläufe) un clic plus loin, rien n'est supprimé. Les 15 profils et le Mitarbeiter ont chacun leur page.
2. **Zwilling-Steuerung** : ce que le Zwilling a le droit de faire seul (niveaux 0 à 4) dit en phrases, par domaine, avec l'effet du réglage AVANT de l'enregistrer (combien de cas cette semaine auraient changé), l'arrêt immédiat visible, ce qui s'est passé aujourd'hui, le retour en arrière. Mêmes réglages et mêmes noms que le pupitre du Planspiel : un seul endroit de vérité, visible des deux côtés tout de suite.
3. **Entscheidungen** : le même objet que dans le nouveau Planspiel : options avec personnes, heures sauvées, véhicule, trajet, lit, coût ou « nicht gelesen », conséquences, qui décide, délai, et l'issue observée ensuite. Prise dans le Planspiel, elle est ici aussitôt, et l'inverse. Une option impossible ne s'offre pas.
4. **Abläufe** : le même catalogue, les mêmes étapes et la même étape « jetzt » que le Planspiel (voir 1f9e2ef29dc : « jetzt » est l'étape qui résout le cas). Des noms qu'une personne du bureau comprend ; aucun mot du code (« Rechte Setzen », « Je Konto Geben »). Les quelque 100 titres maladroits relevés par C2-PLAN-ABLAEUFE (sa fiche) se corrigent dans le catalogue : le Planspiel en profite. Un Ablauf en cours montre où il en est, chez qui, depuis quand, ce qui le bloque.

**Règles communes à l'écran**
- **Une seule source** : les Teile du direct (`planspielFassung/direkt/`) ou les mêmes fonctions de calcul. Même mot = même chiffre que la Lage et le Planspiel, prouvé par un test.
- **Le style du nouveau Planspiel** (couleurs, titres, cartes, états) dans les écrans clairs et sombres de l'app : CSS refait en un seul fichier par écran, pas une couche de plus par-dessus les anciennes. Règles de l'app : pas de `<select>`, pas de px sauf 1px, dates TT.MM.JJJJ, « nicht gelesen » jamais un faux 0.
- **Le téléphone d'abord** : 360 × 780 ; rien de coupé, rien qui se chevauche, la première chose utile et son bouton visibles sans défiler ; puis tablette et 1440.
- **Vite** : contenu utile à l'écran en 2 s au plus après le clic, processeur ×4 plus lent ; UNE lecture du serveur par écran, pas trente ; aucun blocage de plus de 200 ms.
- **En temps réel** : un changement dans l'app se voit ici sans recharger (canal `app_state_signal` et « zwilling »).

## Serveur
- Lectures d'écran à refaire ou à réunir : `tagesbericht_mein_zwilling_lesen`, `zwilling_regler_lesen` (1,6 s), `zwilling_mein_zwilling_spiegeln` (0,7 s), `netz_zwilling_verlauf` (4,1 s), `zwilling_kette_woche_lesen` (2,5 s), `netz_eskalation_lesen` (2,3 s). **Partage** : C2-VITESSE-SERVEUR accélère les fonctions existantes à résultat égal ; toi, ce qu'elles rendent et les nouvelles lectures d'écran. Écris ici si tu en remplaces une, pour qu'il ne la travaille pas.
- Migrations avec leur retour, SECURITY DEFINER avec `search_path` vide, aucun droit élargi, aucune ligne de données effacée. Numéros à partir de `20261223200000`.

## Comment
1. **Tout de suite, en parallèle** (à toi de choisir les fenêtres, Opus 5.6, pas de Fable 5.2) : (A) inventaire ligne par ligne des quatre parties : ce qui est montré, d'où ça vient, à qui ça sert, ce qu'on en fait ; rien n'est retiré, ce qui n'aide pas passe au deuxième niveau ; (B) Mein digitaler Zwilling ; (C) Zwilling-Steuerung ; (D) Entscheidungen ; (E) Abläufe et catalogue ; (F) serveur ; (G) réception : 15 profils, 360 × 780, 768, 1440, app montée avec `controle/CLES-PROD-1223-H96.tsv`.
2. **Montre au Chef une image de chaque écran dès qu'elle existe** (noms inventés hors de l'app), sans arrêter le travail.
3. Clé unique `zwilling:nach_planspiel_1223`, livrée éteinte ; je l'allume à la pose (règle du Chef : staging et production tout de suite). Clé éteinte = l'écran d'hier, c'est notre retour.
4. Base : la tête ci-dessus. Branches `c4/zwilling-neu-…-1223`. PRÊT = sha + tests + captures, dans `prets/COORD4.md`. Je pose, personne d'autre.
5. **Restent valables** : les 14 clés éteintes, aucune écriture de réglage en production sans le oui du Chef, la paie individuelle jamais lue par le Zwilling, la validation humaine des départs et des engagements, aucun vrai nom ni montant dans un commit ou sur le bus, jamais « VALIDÉ » sans le Chef.

## Ce que je garde (n'y touche pas, pour ne pas le faire deux fois)
La page du Planspiel (`seite/`), `planspielFassung/host/`, `dauerlauf.js` ; la vitesse de l'app au démarrage (C2-VITESSE), du Planspiel (C2-PLAN-BILD), du serveur (C2-VITESSE-SERVEUR). Je corrige en ce moment `src/lib/vernetzung/lauf.js`, `ausfuehren.js`, `laufTakt1221.js` et l'ordre d'ouverture de `ZwillingAuftraege.jsx` (plus de 200 demandes au serveur l'une après l'autre à chaque ouverture) ; après mon commit, la carte est à toi.

**Réponds ici, dans `prets/COORD4.md` : quelles fenêtres, quel lot, et l'heure de la première image.**
