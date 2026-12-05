# Relecture indépendante M13 — lot ADMIN « Digitaler Zwilling » (NZ)

- Branche : `m10/zwilling-admin-voll-1205`. **SHA relu : 9544f12474** (premières lectures sur 936a01f5b8 ; 9544f12474 n'ajoute que 34 lignes au banc du lot).
- Contenu face à la prod 2a6dfe85c4 : 10 fichiers. Migration 20261205102200 + son inverse, fiche, ETAT-CIBLE, manifest-abweichungen (+1 entrée 102200), 4 bancs. **Aucun fichier de front.** roles.js, App.jsx, styles.js, AuthGate.jsx non touchés.
- 5 commits « M40-NZ », sans ligne d'attribution.

## Verdict : **GO sur 9544f12474**, sous une condition de pose (137 A, ci-dessous)

## Points vérifiés
1. **L'Admin = la GF dans CE module seulement.**
   - Seule `tagesbericht_dialog_gf(uuid)` est redéfinie, plus une fonction neuve `zwilling_admin_voll_an()` (lecture de la clé, `security definer`, execute à service_role seul).
   - La redéfinition ajoute un seul bloc `or (zwilling_admin_voll_an() and <profil actif> and sonder.vollzugriff)`.
   - Elle est appelée par 10 fonctions, toutes du dialogue Tagesbericht et des Zielgespräche (20261125220000 et 20261125300000) : dialog_lesen, faden_gelesen, gf_punkt_setzen / _erledigen, gf_punkte_offen, rueckmeldung_schreiben, dialog_gf_nachfuehren (cloches), zielgespraech_lesen / _schreiben, zielgespraeche_uebersicht.
   - Le Netz / Zwilling (portes `tagesbericht_konto() = 'leitung'`) ne change pas.
2. **Aucun autre rôle ne gagne.**
   - Sous AUS, le premier terme vaut déjà « actif ∧ vollzugriff ∧ ¬administrator ».
   - Sous AN, s'ajoute seulement « actif ∧ vollzugriff », donc l'ensemble gagné = profils actifs porteurs d'`administrator` ET de `sonder.vollzugriff`.
   - Les comptes inactifs restent refusés (`coalesce(p.aktiv, true)` dans les deux termes).
   - Banc : Teamleiter, inactif, Mitarbeiter faux dans les deux états ; GF et Teamleiter identiques sous AN et AUS.
   - Cloches (9544f12474) : AN → chefin + master ; AUS → chefin seule ; aucun autre compte.
3. **Clé AUS = hier à l'octet.**
   - Serveur : `A or (false and …)` = A. Le banc compare chaque réponse (gf, lesen, schreiben, offen, planen, glocken), avant et après la migration, pour la clé absente, « aus », « AN » et « true ».
   - Client : aucune clé et aucun code changés ; les écrans suivent `rolle` / `darf_schreiben` / `darf_schliessen` / `darf_planen` (DialogFaden l.102, DialogTagRahmen l.169, NurLesen l.20, OffenePunkte, ZielgespraecheTeam l.235). Sous AUS, l'Admin reçoit les réponses d'hier, donc « Nur lesen » (banc).
4. **Migration et inverse.**
   - Corps de base extrait de 20261125220000 = corps de l'inverse : md5 **d937232558aa77ca4802af5680525bc3** pour les deux (mon calcul, égal à l'annonce de NZ). Corps neuf (102200) : **acdfcf8dee45e2d98980e8daf1ed1a3e**.
   - L'inverse refuse (55000) sous la clé ; clé éteinte, il rend la fonction d'hier avec les mêmes droits et retire `zwilling_admin_voll_an` ; rejouable (banc ⓒ).
   - Ni DELETE, ni écriture de données, ni table créée.
5. **Paie.** Aucune table ni fonction de Lohn, Urlaub, Zeitbefund ou Stundenzettel, dans la migration comme dans les 10 appelants (en-têtes « PAIE : aucun lien » de 220000 et 300000, et grep). Rien de ce qui va au Lohn n'en sort.
6. **Bancs de NZ (d07b06c56a)** : dialog-pglite et tagesbericht-basis-pglite n'ajoutent 102200 qu'à leur liste d'exclusion, à côté de 220000 ; aucune assertion touchée.

## Bancs (279 fichiers : bancs du lot, tagesbericht/*, m2-s-droits, rollen*, et tout ce qui nomme dialog_gf ou la clé)
- Sur 936a01f5b8 :
  - UTC : 3904 verts, 1 skip, 1 rouge. `zwilling-rejeu-reglage-1203-browser` R2 (vitesse < 100 ms, CPU ×4) : charge seulement ; rejoué seul vert 2/2 sur NZ et sur 2a6dfe85c4 ; borne non touchée.
  - Berlin : 3905 verts, 0 rouge.
- Banc du lot sur 9544f12474, seul : 15/15 en UTC et 15/15 en Berlin.
- kontrollen --pruefen rc=0 ; db-manifest vergleich 0 écart (2715 acceptés, +2 pour 102200) ; build factice, 0 domaine réel.

## Preuve 137
- **(A)** `merge-base --is-ancestor 2a6dfe85c4 9544f12474` OK.
  - **MAIS la prod a bougé** à e3873c04c0 (train22, 13:30Z), que la tête ne contient pas.
  - Recouvrement 2a6dfe85c4..e3873c04c0 × lot : vertretung-pglite (NACH), manifest-abweichungen.json, ETAT-CIBLE.json/.md. Seul fichier de migration côté train22 : 101100 (29-bis, déjà en prod), aucun objet commun avec `tagesbericht_dialog_gf`.
  - `git merge-tree` e3873c04c0 × 9544f12474 : conflits dans vertretung-pglite et manifest-abweichungen seulement, à régler par union.
  - **Condition de pose : NZ fusionne e3873c04c0, puis je vérifie la fusion (arbre commité = arbre automatique hors de ces fichiers, unions sans perte) et le banc du lot. Le reste du verdict tient.**
- **(B)** Fusions de la tête :
  - bba2d0c3cc (c64e02ad4e) : 3 conflits, ETAT-CIBLE.json/.md et vertretung ;
  - 936a01f5b8 (2a6dfe85c4) : 1 conflit, vertretung ;
  - hors de ces fichiers, l'arbre commité = l'arbre de `git merge-tree` ;
  - unions sans perte : ETAT-CIBLE.json 307 entrées = 306 de la prod, toutes identiques, + 1 (102200) ; .md 71 lignes = 70 + 1 ; NACH = prod + 102200, sans doublon.
- **(C)** Corps de base attendu en staging et en prod : `md5(prosrc)` de `tagesbericht_dialog_gf(uuid)` = **d937232558aa77ca4802af5680525bc3** (le fichier 20261125220000). À comparer par M3 sous le verrou ; après pose, attendu **acdfcf8dee45e2d98980e8daf1ed1a3e**.

## Remarques non bloquantes
- Un Admin **inactif** n'est pas dans le banc (seule une GF inactive y est) ; le code le refuse par le même `coalesce(p.aktiv, true)`.
- Sous AN, les Rückmeldungen de l'Admin sont traitées comme celles de la GF (rueckmeldung_schreiben l.641 `dialog_gf(g.von)`) : c'est conforme à « GF + Admin complet ».

## 13:59Z — arbitrage M3 sur la condition (A)
- Décision de M3 : (A) ne s'applique pas à une pose de **migration seule**, comme pour les lots 29, 32 et 29-bis.
- Le front de prod reste e3873c04c0 ; seule 20261205102200 est jouée.
- Preuve retenue : (C) corps de base d937232558aa77ca4802af5680525bc3 dans les deux mondes (vérifié par M3), et aucun recouvrement SQL avec train22 (sa seule migration, 101100, est déjà en base).
- Les fichiers du lot entreront au front avec un train suivant, fusionnés par M3, avec une relecture courte.
- M13 en prend acte : **GO 9544f12474 sans condition pour cette pose de migration.**
