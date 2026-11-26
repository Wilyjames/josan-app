# RENDU M9 · design-rest (branche m9/tb-design-rest, base c77f684d60)

## Commits (signés, M9, sans trailer)
c7fdc48f4f n°15 · 28540ddc0b n°16 · 83177e8606 n°12 (+ contrat §4) · 33133364c5 point 6 · 8e1540c65b n°13 · dc1b6ba9b6 n°17 · 3f7a3ba66d point 6 (mondes PGlite) · 06793095cc rendu, diagnostic, captures · 400b405cc5 n°13 lint (react-hooks/immutability) · tête : ce commit

## git diff --stat c77f684d60 (avant ce commit)
21 fichiers, +1061 −28 : TagEditor, MeinTagesbericht, TagesberichteTeam, UebergabeNotiz ; neufs kontextFach.js, kontenNamen.js, NurLesen.jsx ;
styles/tagesbericht.js (bloc « M9 » en fin), VERTRAG-STUFE-A §4, manifest-abweichungen.json, migration + inverse 200000, 8 fichiers de bancs.

## Points
- n°15 FAIT — clé design : la carte du soir Josan va par portail dans `.tb-zwei-josan`, la colonne de contexte à ≥1024 px ; sous la journée sur téléphone.
- n°16 FAIT — un seul « Seit deinem letzten Bericht » (`.tb-zwei-seit`, en tête de colonne) : le Geplant du dernier jour, plus « Aus dem Cockpit » si vorschlag est AN. Jamais en double : l'emplacement d'hier est vidé quand le bloc est en colonne.
- n°12 FAIT — clés design + dialog : « Nur lesen » sur Cockpit et Lesen pour l'Administration. La règle vient de `darf_schliessen`, là où le droit réel est lu (`tagesbericht_dialog_gf`). Jamais pour la GF. Aucun droit créé.
- n°13 FAIT — clé design, sans schnell : sur 40001, ThemaKarte passe en `zweiSpalten` (prop existante, une ligne) avec relecture du serveur ; Status/Zeit et la note d'Übergabe passent en deux colonnes (EingabeRest).
- n°17 FAIT — clés design ET dialog : bordure entière en pointillé, « Angeboten von {Funktion} · angenommen ». La fonction seule : ni prénom, ni notiz.
- point 6 FAIT — clé design : `profiles.name` lu par la RPC `tagesbericht_konten_namen()` (leitung seule, 42501 sinon). Le nom ne remplace que les personnes déjà connues de l'écran ; en cas d'échec, les noms d'hier restent.
- point 7 FAIT (diagnostic seul) — voir M9-DIAGNOSTIC-VERLAUF-GANZ.md :
  - éteinte le 15.11 sur ordre de la propriétaire, pendant la crise de lenteur (Schicht à 5,7 s) ;
  - rallumer coûte les écritures et lectures Verlauf à chaque action, et ne rend PAS « Aus dem Cockpit » tant que `read_from.verlauf` vaut « kv » ;
  - gain : les comptes du panneau et l'historique, à partir du rallumage seulement.

## Migration (à poser par M8 ; ordre 100000 → 110000 → 120000 → 200000)
- 20261126200000_tagesbericht_konten_namen.sql, md5 f04e86b7075f :
  - SECURITY DEFINER, search_path '', STABLE ;
  - EXECUTE pour authenticated et service_role seulement ;
  - aucun DELETE, DROP de table ni droit nouveau ; aucune table de paie.
- Inverse rollback/…_inverse.sql, md5 3c5cc41d96f1 : drop de la seule fonction.
- `db-manifest vergleich` : 0 écart (200000 en « ausstehend »).

## Bancs (chacun ROUGE sans le changement, vert avec)
- m9-kontext-browser (Chromium) : n°15, n°16, n°12, point 6.
- m9-konflikt (miniHooks) : n°13.
- m9-weitergabe (SSR) : n°17.
- m9-konten-namen (client) et m9-konten-namen-pglite ⓪–⑥ : point 6.
- Empreintes AUS identiques : d-aus-empreintes, design7-aus-teamziele et design8-miniwoche sont verts.
- Suite entière (TZ Berlin, 2 workers) : 87/88 fichiers, 2131 verts, 3 rouges, tous les connus et admis d'auftrag-bloecke.
- Captures dans m9-captures/ (12 PNG), à 390 et 1500 px, en clair et en sombre : débordement horizontal 0, contraste min 5,59.

## Points ouverts (M8 décide)
- Stamm : le serveur laisse l'Administration écrire (`tagesbericht_stamm_schreiben` : leitung), donc aucun « Nur lesen » n'y est posé.
- Sans schnell, la lecture reste à von−1. Un lundi de première semaine de grille ne voit donc pas le vendredi d'avant dans le Geplant. L'élargir casse design8-miniwoche ④ ; c'est annulé.
- Les libellés du conflit suivent la décision 13 (« Deine Eingabe (dieses Gerät) ») et non « Auf diesem Gerät ».
- Conflits de fusion probables avec schrift, kompakt et d5 : TagEditor, MeinTagesbericht, TagesberichteTeam, styles, listes des bancs. C'est traité dans m9/tb-integration.

droits : code sur m9/tb-design-rest, aucune pose
