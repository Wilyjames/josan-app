# Relecture NZ — K2 « Mein Zwilling dans l'app Mitarbeiter » : **GO sur 7427b9038c**

Branche m10/mein-zwilling-app-1205 @7427b9038c, base prod 4673c252db (contenue). Clé client zwilling:mein_zwilling_ma_1205, livrée AUS.

1. **AUS = prod au caractère près, sous la carte 1377 e4dcc23de24f.**
   - Relevé indépendant : j'ai fait tourner le mode K2_HIER_DRUCKEN du banc sur les **fichiers de la prod 4673c252db**. Pour que l'import se résolve, j'ai copié le composant neuf sans le brancher dans Heute ; la copie a été retirée ensuite.
   - Même relevé sur la tête. 5 cartes AUS (prod telle quelle, « aus », « ein », sans R17, sans module) × 5 écrans (vor, laeuft, nach, frei, repli) : **25/25 empreintes identiques** entre prod et tête, et égales aux valeurs épinglées (e28f4c4a…, de4bb7c2…, 87103a17…, 25a6f155…, 55dbb556…).
   - Côté code : sous AUS, `<>{ZurUnterschrift}{null}</>` et `{…}{q ? <…/> : null}` n'ajoutent aucun nœud. La feuille propre n'est posée qu'au montage (AN).
2. **AN : aucune RPC appelée**, ni neuve ni ancienne.
   - La carte est statique (texte validé par M3). Aucun uuid ni nom d'autrui, rien de paie ni d'argent.
   - Le banc ③ interdit supabase, rpc, repository, fetch et import() dans le composant.
   - L'abonnement `tagesberichtKartenAnkunft` n'appelle que `tagesberichtAn()`, donc `schalterAn` sur la carte `read_from` globale déjà chargée au démarrage (backendFlag `ladeKonfig`, mise en cache). **Aucune requête neuve, AUS comme AN.**
   - Vue empruntée (nurLesen) : rien n'est affiché.
3. **VIDE_PAR_DESSEIN (audit-schirm-rendu ⑨)** : **ajout seul** d'une entrée, `"maHeute/MeinZwillingPlatz"`, sur la ligne existante, avec sa raison. Rien n'est retiré ni réécrit.
   - La justification est exacte : le composant rend null hors ligne sous la clé AUS (la carte des clés n'est pas lue dans ce banc), et il est peint par les bancs k2 (② et Chromium).
4. **Fichiers intouchables** : les 12 fichiers du diff ne comprennent ni App.jsx, ni styles.js, ni roles.js, ni AuthGate.jsx, ni CSS commun, ni src/lib/lohn.js.
   - La feuille du lot est propre au composant : sous `.maapp .mzma`, avec des jetons seulement.
   - Aucune migration.
5. **Bancs, sur la tête, `--maxWorkers=1`** : 160 fichiers (dossier k2, dont les droits PGlite et Chromium, ma-design, maHeute, smart, audit-schirm-rendu, et tout banc qui nomme MaHeute, LageMitarbeiter ou mein_zwilling).
   - **UTC 160/160** (1751 tests, 1 skip), puis **Berlin 160/160** (1751 tests, 1 skip).
   - Build avec fausses adresses : 140 assets, 0 référence de projet Supabase, dist/ effacé.
6. **Captures relues** (karte-an-vor-390-hell, karte-an-laeuft-1280-dunkel, heute-an-vor-390-dunkel, heute-an-lage-390-hell, heute-an-frei-1280-hell) : rendu premium.
   - Carte mx-, tuile info bleue, deux graisses, texte entier, **pas de trait coloré à gauche**, pas de débordement, sombre lisible.

Non bloquant :
- Repli « ma.heute=alt » : la carte garde l'ombre mx- alors que ses voisines ont l'ancienne bordure. K2 l'a déjà signalé, et cela ne concerne que le repli.
- Le rapport de K2 annonce « 5 commits », mais `git log 4673c252db..7427b9038c` en montre 4. C'est sans effet.
