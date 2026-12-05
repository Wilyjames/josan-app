# Hotfix « Digitaler Zwilling » — le nom du ressort et ses onglets (M40-R17, 05.12)

**Branche : `m10/hotfix-zwilling-name-1205` @ a5a3d9e4f7**, un commit, base **9e6fed5808** (prod train19 de M3, contenue : c'en est le parent direct).
Demande : M10 → M40, 05.12 09:31Z et 09:36Z, **point 1 seulement** (le point 2, l'accès Admin, n'est pas dans ce lot). Mission : M3 → R17, 09:55Z. Relecteur : RC.
Aucune migration, aucun serveur, aucun droit. Une clé client neuve.

## Ce que fait la clé `ui:ressort_zwilling_1205` = "an"
| Où | AN | AUS (absente, « aus », autre valeur, carte illisible) |
|---|---|---|
| Bande du Ressort (vue `tagesberichte_team`) | titre **« Digitaler Zwilling »**, phrase **« Der Betrieb als lebendes Modell: Abläufe, Ziele, Vertretung, Lernen. »** | « Tagesberichte · Team », phrase d'hier |
| Ligne de titre de l'écran (repli sans la bande) | « Digitaler Zwilling » | « Tagesberichte · Team » |
| Menu latéral, groupe TAGESBERICHT | entrée « Digitaler Zwilling » (même vue, même place) | « Tagesberichte Team » |
| Onglets de l'écran et Bereiche de la bande, **une rangée** | Übersicht · Kalender · Berichte · Offene Berichte · Abläufe · Aufträge · Vertretung · Ziele · Lernen · Einstellungen | ordre et noms d'hier |
| Sous-titre du Bereich Einstellungen | « Funktionen, Aufgaben und Zuordnungen. » | celui d'hier |
| GF-Cockpit, onglet Berichte (renvoi) | « … stehen unter „Digitaler Zwilling“ » et « Zu „Digitaler Zwilling“ » | « Tagesberichte Team » |

Ce qui **ne change pas** :
- la vue, les keys (cockpit, kalender, lesen, stand, ablauf, auftraege, vertretung, ziele, vorschlaege, stamm), les `segs` (segments d'URL) et les icônes ;
- la **condition de chaque onglet sous clé** (Stand, Abläufe, Aufträge, Vertretung, Ziele, Lernen) : clé éteinte, l'onglet n'apparaît pas, et les autres gardent l'ordre neuf ;
- les autres sous-titres ; « Mein Tagesbericht » garde son nom ;
- les menus des Tagesberichte (Kalender, Berichte, Offene Berichte) restent et ouvrent les mêmes écrans.

## Fichiers (9, +472 −7)
- `src/modules/tagesbericht/schalter.js` : la clé, `ressortZwillingAn()`, le titre et la phrase ; l'entrée de menu (1 ligne, ternaire).
- `src/modules/tagesbericht/components/TagesberichteTeam.jsx` : `nachZwilling()` (copie gelée et mise en cache, comme `nachDesign`), appliquée après `nachDesign`. La zentrale et la ligne de titre passent par un ternaire.
- `src/modules/koordination/components/GfCockpit.jsx` : le renvoi (ligne 932, ternaire). L'import est ajouté **à la suite** de la ligne 102, qui reste mot pour mot : `tb-ersatz-berichte-link` l'épingle.
- La fiche `docs/schalter/ui-ressort-zwilling-1205.md` et les 3 bancs neufs (avec la scène Chromium).
- **Aucun intouchable** (App.jsx, styles.js, roles.js, AuthGate.jsx, CSS commun : non touchés). Rien n'est soumis à l'arbitrage de M3.
- Aucun ModulKopf héros ajouté. La bande est celle de la maison (ZentraleBand), inchangée.

md5 des 3 fichiers de code, base → tête : TagesberichteTeam 2241c5f4583f → 30674233ef26 ; schalter 5a9729edca48 → 7c6786d2e3b9 ; GfCockpit 4365e87da1ac → bc1a56bab760.

## Bancs neufs
- `hotfix-zwilling-name-aus-1205` (**18**) : AUS = hier à l'octet. Empreintes sha256 **prises sur 9e6fed5808** par ce banc. Pour 6 cartes de clés (sans carte, module, module + design, toutes les clés d'onglet avec et sans design, module + vertretung) × 3 états de la clé (absente, « aus », « ein »), elles photographient trois choses : le rendu de l'écran, ce qu'il annonce à la bande (Bereiche, ordre, titres, sous-titres, segs, zentrale) et le menu peint. Prises en UTC et en Berlin : identiques.
- `hotfix-zwilling-name-an-1205` (**9**) : la clé (seul « an » allume, carte illisible = éteinte) ; nom et phrase ; menu ; ordre et noms avec et sans design ; keys, segs, icônes et sous-titres par id ; onglet absent si sa clé est éteinte ; liste stable (même objet) ; renvoi du GF-Cockpit. **Sur la base : 8 rouges sur 9** (seule « liste stable » passe déjà).
- `zwilling-name-browser` (Chromium, **10**) : 390 et 1280, clair et sombre, AN et AUS. Il mesure le titre, la phrase, l'ordre, **une seule ligne de Bereiches** et l'absence de débord horizontal. S'y ajoutent le repli sans la bande et le clic sur « Berichte », qui ouvre le panneau `lesen`.

## Bancs rejoués (`--maxWorkers=1`, flock, UTC puis Berlin)
- `src/modules/tagesbericht`, `src/modules/koordination`, `src/modules/gemeinsam`, les bancs neufs et t12 : **387 fichiers, 4 937 tests**.
  - UTC : 2 rouges, rejoués seuls :
    - `tb-ersatz-berichte-link` : causé, la ligne d'import 102 était épinglée. Corrigé dans le code (import mis à la suite), aucune assertion touchée. 12/12 UTC et Berlin.
    - `zwilling-rejeu-reglage-1203-browser` R2 (mesure de temps, CPU ×4) : non causé. Rejoué seul : 2/2 UTC et Berlin sur la branche ET sur la base.
  - Berlin : 1 rouge, `tb-ersatz`, la passe ayant démarré avant la correction (voir ci-dessus).
- Hors module, les 44 bancs qui lisent ces fichiers (audit-schirm-rendu, lauf4 code-anker-register, hint-rot-latent, d5-menue-kette, rechte…) : **1 146 tests**.
  - Berlin : 44/44.
  - UTC : 1 fichier rouge, `hint-rot-latent-chromium` : ENOENT sur un fichier temporaire qu'un banc voisin (todo/tb-ersatz) avait créé puis effacé pendant le même lancement. Rejoué seul : 115/115.
- **État final** (après la correction) : koordination entière et les bancs neufs, **102 fichiers, 1 032 tests, verts en UTC et en Berlin**.
- eslint sur les fichiers touchés : aucune erreur neuve. Restent les 2 erreurs déjà présentes sur la base (TB `TEAM_SATZ` export, schalter `standDoppelt`).
- **Build D70** : les 4 VITE_SUPABASE_* à des valeurs factices (les vraies sont définies dans la session et ont été écrasées). Résultat : **140 assets**, **0** fichier de dist/ avec une valeur réelle, et la valeur factice y est. dist/ supprimé, rien de dist/ commité.

## Captures (porte visuelle)
Sur le bus, dossier `travail/M10/GRAND-CHANTIER/A/captures-hotfix-zwilling/`, à l'échelle 2, toutes les clés d'onglet AN :
- AN et AUS × 390 et 1280 × clair et sombre (8 captures) ;
- le repli sans bande (`an-1280-hell-ohne-band.png`).

À 1280, « Offene Berichte » tient sur deux lignes dans sa tuile (même hauteur de tuile que les autres). À 390, la rangée défile comme hier.

## Clés à allumer après la pose
- `ui:ressort_zwilling_1205` = "an", **après la pose, avec l'accord de la propriétaire** (c'est sa demande). Clé client seule ; elle ne dépend d'aucune autre. Sans `tagesbericht:modul`, la vue n'existe pas, et la clé n'a donc rien à renommer.
  - Allumer : `update public.app_config set value = value || '{"ui:ressort_zwilling_1205":"an"}'::jsonb where key = 'read_from';`
  - Retour : `update public.app_config set value = value - 'ui:ressort_zwilling_1205' where key = 'read_from';`
- C'est **complet** : c'est la seule clé lue par le code neuf (grep `ui:ressort_zwilling_1205` : schalter.js seulement).

## Pour la pose
Aucune migration. Base = 9e6fed5808. Si la prod a bougé depuis, il faut fusionner (merge) la prod du moment puis rejouer les bancs neufs et koordination.
