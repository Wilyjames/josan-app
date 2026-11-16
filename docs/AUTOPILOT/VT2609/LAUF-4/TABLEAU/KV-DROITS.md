# KV-DROITS (LAUF 4, compte B, P1 droits Majeur) — B.kvdroits

Coordinateur : B (`session_013TyqLHg7pupmaGcFQaNCwD`). Relecteur : C.aud-droits.
Modèle : Opus 5.5, autorisé par le coordinateur (Wortlaut 559, message du 06.11).
Branche `coord/kv-droits-t23`, base nommée **dcccbfb32** (prod train 23) ; `coord/kv-droits` (base a1f95e4a4) reste l'historique.
Source : alerte `20261106T211420Z-C_aud-droits-B-gu1v`, BALAYAGE-REGLES-KV.md (29baf9425).

## Livré

| Point | Règle | Correction | Banc (rouge sans le lot) |
|---|---|---|---|
| 1 | `state:unterkunft` « offen » (décision « projection » de 20261103180000, jamais faite) | projecteur `unterkunft` : ses maisons (id, name, adresse, kontakt, baustelle), SES séjours ; maId d'abord, nom en repli | P1 ×2 rouges, 1 légitime |
| 2 | `state:hinweise` « offen » | projecteur `hinweise` : les `<wi>_<bloc>` dont le Kasten (plan:index[wi]) porte sa cellule | P2 rouge, 1 légitime |
| 4a | `state:ist` : marque « ok » contournable (`abgleich`, `" ok"`, pause changée sous « ok ») | `app_state_ist_marke` (= lohn.js istMarke) greffée dans trg_15z, + pause | 3 rouges, 1 légitime (Sakra + équipe) ; « st ok » tenait déjà (20261104080000) |
| 4b | `state:wa`, `state:durchfuehrung` « norm » : graphie voisine d'une clé d'autrui | `norm` seul n'admet que le Nachzug (valeur déjà là sous la même clé normalisée) | 1 rouge, 1 légitime |
| 5 | `chatindex`, `fileindex`, `material.audit` « anhaengen » sans auteur ; `eventlog*` | arts `chat_beteiligt`, `datei_eigen` ; audit : maId d'abord, sinon `wer` ; eventlog, eventlog_tag_*, eventlog_archiv_tag_* → « gleich » | 4 rouges, 3 légitimes |
| 6 | repli par le nom quand l'entrée a un id : `material.bewegungen`, `nichtkonformitaeten.erklaerungen` | « ET de OU » : id d'abord, nom seulement sans id | 2 rouges, 2 légitimes ; `fahrgemeinschaft_probleme` tient (nur_neu) |

| A10/A11 | `dokumentation_regeln`, `smart-bilanz`, `sentinelle` ouvertes aux 15 profils | `app_state_teilrecht` : sonder.doku_schwellen / sonder.josan_bilanz ; sentinelle : ajouter (fenêtre 200), libre pour sonder.werksreset | 3 rouges, 4 légitimes |

Migrations (jamais posées) : `20261108100000_kv_droits_projektionen.sql`, `20261108100100_kv_droits_schreibregeln.sql`, `20261108100200_kv_droits_schreibmatrix_a11.sql`. `rechteKatalog.js` SERVER_GEPRUEFT + doku_schwellen, josan_bilanz.
Client : `src/lib/kvEigen.js` (+ unterkunft, hinweise). Outil : `scripts/rechte/zurueck-auf-27-10.mjs` (C1.b ne reprend pas ces deux parts, comme B1).
Bancs voisins ajustés (ils figeaient l'ancienne lecture) : s1 ×2, w4 rls-schreiben, lot-c eigen-lesen-schnell, rechte zurueck, u8 ma-eigen, w4-kv-eigen-adapter.

## Décisions (prises au niveau du lot)
- Sakra : garde son droit d'écrire toute sa Schicht (EXT-20) ; seule la marque qui entre au Lohn est fermée.
- `eventlog_stand` / `eventlog_archiv_stand` (« frei », compteurs) : laissés, sans personne ni contenu.
- Un index d'un fil ou d'une pièce NEUFS passe (lese_beteiligt / lese_datei disent « à lui » pour une clé absente).
- Limite : séjour / cellule SANS maId → jugé par le nom (deux homonymes le voient), comme droits-fuites B1.
- Greffes (pg_get_functiondef, motif unique) compatibles avec B1 de droits-fuites : banc vert dans le monde B1 aussi.

## État
- 06.11.2026 — LIVRÉ sur `coord/kv-droits`. Bancs : kv-droits 24/24 (KVD_ROT=1 : 13 rouges) ; avec B1 : 24/24 ; voisins 327/327.
- 06.11.2026 — d1ee9cf33 ACCEPTÉ (C.aud-droits 20261106T220621Z). A10/A11 ajoutés. Rebase sur dcccbfb32 → `coord/kv-droits-t23`.
  Bancs sur dcccbfb32 : kv-droits 31/31 (KVD_ROT=1 : 16 rouges) ; voisins 40 fichiers EXIT=0 ; lint EXIT=0.
  Arbre droits-fuites ce17d6730 + 140300 d772bf88e + lot : droits-fuites 11 fichiers 183/183, sondes zz-rv-t5 3/3, anrufen 7/7, kv-droits 31/31.
  Greffe verborgen déplacée en tête de liste (le motif de fin reste celui de B1 : un banc qui rejoue B1 après le lot passe).
  trg_15z : seule redéfinition = B.r1 20261107137500 ; ici une greffe du bloc MA (mesuré avec 137500 : 24/24).
- 07.11.2026 — `coord/kv-droits-t24` = kv-droits-t23 + fusion `coord/ln-l123-t23` 946ebad28 + fusion `coord/droits-fuites-t23` b4fca09ab (sans force). Conflits par union : kvEigen (B1 + ln + KV-DROITS), w4-adapter (filtre ⑥ + 20261106120000/20261107192600/20261108100000 ; clé neutre ④⑤⑥ = `state:abschluss`), s1-ma-parcours (hinweise ET conf2/qualis par la part), s1-rls, lot-c, rechte zurueck (B1 + KV_DROITS + LN_L123).
  - Décision t24 : `LN_L123` (sakrakanal, lnklaerung, lnanfragen) gardé par le Rückweg 27.10 comme B1 et KV-DROITS — rouge déjà sur 946ebad28 seul (« C1.b 16 > 13 »).
  - Greffes sur droits-fuites-t23 : toutes tiennent (kv-droits 31/31 ; KVD_ROT=1 : 16 rouges).
  - Rouges hérités, pas du lot (rouges aussi sur la branche parente seule) : droits-fuites b2 (2), b3 (13), b4 (13) sur b4fca09ab ; rechte/rollen-inventar-wache (r8Testkonten.js) sur b4fca09ab et 946ebad28.
- 07.11.2026 — base prod **ccb09a89f** (remplace dcccbfb32) fusionnée sans conflit ; 20261106150600 (hotfix Schicht) ne touche aucun objet greffé. Bancs identiques (rouges hérités df b2/b3/b4 seuls) ; hotfix-0611-rpc-woche 26/26.
  - Condition du propriétaire : prod seulement après validation profil par profil ; staging autorisé.
- 07.11.2026 — fusion de **0d8efe9cf** (tête définitive de droits-fuites-t23, remplace b4fca09ab), sans conflit. w4-reihenfolge : NACH_32 + `20261107192` (ln) + `20261108100` (KV-DROITS) — leurs greffes de app_state_ma_projektion suivent 130400 et 120520, comme en Production.
  - Avec 140300 (d772bf88e, en surcouche de banc, non commité) : droits-fuites 183/183, anrufen 134/134 (glocke-zwei-masken 7/7), w4-reihenfolge 3/3, kv-droits 31/31. Les rouges b2/b3/b4 de b4fca09ab venaient de l'absence de 140300.

## A10 — fin du balayage KV (07.11.2026, `coord/kv-droits-a10`, base k3/deploy-t24d bed9473e4)
Réveil par B (C.aud-droits : A10, A11, m-3 et la fin du balayage « sans tête »).
- **A10, A11 et m-3 étaient déjà dans le train** : kv-droits-t24 898afb690 ⊂ bed9473e4. 20261108100200 couvre A10/A11, et 20261108100100 ④ couvre m-3 (eventlog* passe à « gleich »). Les bancs du relecteur bancs/a10 et a11 sont VERTS sur bed9473e4.
- **Mesure a2 sur bed9473e4** : la MA lit 11 clés entières (27 sur a1f). 3 sont voulues : app:ui, app:demoglobal, abschluss.
- **20261108100300** ferme 6 de ces clés par une part « ma » à projecteur.

| Clé | Ce que la MA lit encore |
|---|---|
| chatindex | les fils dont elle est participante |
| fileindex | les pièces qu'elle peut ouvrir |
| notifstatus | sa sous-carte ma:<id> |
| nichtkonformitaeten | ses saisies, plus SES explications demandées (maId d'abord, le nom en repli) |
| dokumentregister | ses fiches (tous les fichiers sont à elle) |
| dokumentregister_zeiger | les liens vers ses fiches |

- **Greffe app_state_ma_einblenden** : pour une liste de chaînes, ou d'objets {id} mêlés, ce qui a été vu puis n'est plus envoyé est retiré ; ce qui n'a jamais été vu reste ; ce qui est neuf est ajouté. Sans elle, un dépôt de pièce réécrivait l'index entier.

### Décisions
- `state:dokumente` : hors lot. Elle a sa propre porte, r363.8 e16_01 (dokumente_ma_eingeschraenkt), une décision du propriétaire.
- `state:notifv2` : hors lot. La porte C15 E16 (c15-e16-ma-lesung), la règle umzug-u3 (« aucun chemin d'écriture à côté de la porte ») et notif-kvaus-16 la gouvernent ; une part ici les rompait (3 bancs rouges).
- `notifstatus` : l'« oubli » d'un avis dans l'espace d'autrui ne passe plus par la MA. Il reste au plus des marques orphelines, sans effet.
- `nichtkonformitaeten` : la question d'un collègue n'est plus dans sa part. Si elle la forge avec le même id, trg_15 refuse (banc).

### Bancs ajustés
s1-rls ; rls-schreiben (notifstatus, NK, CAS sur notifv2) ; r35-ma-mit-drole ; rollen-16 (MA : QM « Ls· » devient « es· ») ; u8-ma-eigen (+ zeiger, domaine U8) ; w4-kv-eigen-adapter ⑥.
