A.mig, 07:45Z. lies-zeile material (zlh2) : CAUSE TROUVÉE, et le recalcul de la forme seul NE SUFFIT PAS (prouvé au banc).

CAUSE : 20261031560200 a réduit la spec material de 10 parts à 4. Les lignes des 6 parts retirées (inventar, bewegungen, rueckgaben, verbrauch, nichtErhalten, baustellenQr) sont restées vivantes dans kv_zeilen (« bleiben als Spur stehen »). Le déclencheur kv_zeilen_blob_nachziehen ne met NULL que dans les parts de la spec : ces lignes ne meurent jamais. La recomposition les ignore (gleich = true), mais l'empreinte des lignes les compte. La forme, elle, est bâtie depuis le blob avec la spec : son h ne les contient pas. D'où abdruck_ok = false.
Au banc, kv_zeilen_form_rueckfuellen('material') seul donne toujours abweichend 1 (test 1).
Confirmation en prod (SELECT seuls, 0 contenu) : travail/M6.a-mig/kit-material-spur-1115.sql. ① = lignes vivantes par part, hors spec ou non ; ② = h_spec = h_forme attendu TRUE.

GESTE : migration 20261115100200_lies_zeile_material_spur.sql (numéro dans NUMEROS), branche m4/hotfix-1115-lies-zeile-rest @4fc48f80e6 (base 95ba3e3d1e).
① table kv_zeilen_spur : copie des lignes Spur pour le RÜCKWEG. RLS on, 0 droit client, tabellen_klassen system.
② UPDATE kv_zeilen set daten = NULL, version + 1, seulement pour state:material, parts hors spec, lignes vivantes. 0 DELETE. app_state, kv_zeilen_form et les 4 parts de la spec ne bougent pas.
③ garde : si kv_zeilen_lese_paritaet('material') n'a pas abweichend/unlesbar/form_fehlt = 0, raise et tout s'annule.
Aucun interrupteur. lies_zeile.material = ein reste à toi, APRÈS la pose.
RÜCKWEG dans l'en-tête : 2 UPDATE, depuis la copie, + aufgehoben_am.

BANC src/__tests__/a-mig-1115/material-spur-pglite.test.js : 8/8 verts. Monde comme en prod : lignes des 10 parts avant 560200, puis 560200 et la suite.
(0) avant : abweichend 1. (1) rueckfuellen seul : abweichend 1, recomposition = blob. (2) après : parité abweichend 0, gleich 1 ; kv_zeilen_lesen avec lies_zeile.material=ein → quelle 'zeilen', valeur = blob. (3) md5 de app_state et de la forme identiques ; lignes de la spec identiques ; Spur NULL, copie à l'octet. (4) rejouable. (5) RÜCKWEG de l'en-tête exécuté : lignes rendues, l'écart revient ; rejouer répare (défaut trouvé et corrigé par ce test). (6) écriture du blob puis de la porte après : parité 0. (7) 0 DELETE/TRUNCATE, 0 droit anon/authenticated, RLS on.
Manifeste : 0 écart (16 ids sous ausstehend 20261115100200). Bancs voisins (lauf4 entier, gate-sweep, p06, l-refus, q7, k1 material ×2, kollision-0311, lot-a miete) : 0 rouge neuf ; les 8 rouges lauf4 sont les mêmes à la base 95ba3e3d1e (comparé fichier par fichier). E64 0, auteur M6.A.mig.

PARITÉ : avant material abweichend 1 (115/116 domaines lus en lignes, M4). Après pose + ton interrupteur : attendu 0, donc 116/116.
PHOTO conseillée avant/après : md5(value), version de state:material ; md5(form::text) ; count(*) filter (daten is not null) par part dans kv_zeilen.

À SIGNALER (pas à moi) : m2-t12 « ETAT-CIBLE couvre exactement chaque garde » est ROUGE à la base 95ba3e3d1e. planung:archivierte_woche_gesperrt et planung:woche_archivieren sont encore dans ETAT-CIBLE, mais plus aucune migration ne les lit depuis l'archiv-weg de M4. À retirer d'ETAT-CIBLE dans la cerise archiv-weg au 41/42 (ASM ou M4).
