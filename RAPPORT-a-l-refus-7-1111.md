# RAPPORT — a/l-refus-7-1111 (A.l-refus, lot 7, express)

Branche partie de la prod coord/train-ecrans-5 @34e8932e3e (32n). Un commit par faute, banc rouge → vert.
Pas de « TRAIN en prod » reçu pendant le lot : aucune fusion de 32p (@a6d314d568) ; merge-tree propre à chaque RENDU.
Migrations : aucune.

| # | faute | commit | banc (src/__tests__/l-refus-7/) | avant | après |
|---|---|---|---|---|---|
| 1 | BA01-LIB-1 · Verlauf hors ligne → file de la table | d603bec26d | ba01-verlauf-offline-tabellen-file | 2 rouges | 3/3 |
| 2 | ba04-6 · fichier déposé hors ligne → file IndexedDB (après fusion de a/ba06-t2-offline-index-1111) | 5e47447889 | ba04-6-datei-ohne-netz-warteschlange | 5 rouges | 5/5 |
| 2b | réserve A.chef-lib : porte IndexedDB native, idb-keyval retiré | cfcd13c710 | ba04-6b-datei-warte-idb-nativ | 4 rouges | 4/4 |
| 3 | A#5/X5 · Hinweise sous clé stable `tag|bi`, repli `wi_bi` | ad59b64f9a | a5-x5-hinweis-stabiler-schluessel | 11 rouges | 12/12 |
| 4 | F-BA02-01b · offenePosten compte la Sollbesetzung | 6e804f6a5a | f-ba02-01b-soll-offene-posten | 5 rouges | 8/8 |
| 5 | E03 · fiche neuve au nom d'un collègue → `geteilt` | 9474078327 | e03-neue-akte-kollegenname | 2 rouges | 5/5 |
| 6 | ba04-7 · plus de 403 attendu à la 1re écriture d'une clé à part neuve | (voir RENDU 6) | ba04-7-direkt-ueber-part-pglite | 1 rouge | 3/3 |

Les verts d'avant sont des contre-preuves (lecture des anciennes clés, Soll rempli, nom libre, faits du serveur).

## Fautes 1 à 5
Le détail de chacune est dans son RENDU sur le bus : quqh, pcbl, x217, p8tw, vs0k, sbfb.

## Faute 6 — ba04-7 (src/supabase.js, fin de fichier)
- Le rejeu par RPC n'est pas dans storage.js : c'est K08.3b, en fin de src/supabase.js (`teilRueckfall`).
- Mesure (PGlite, toutes les migrations, profil projektmanager) : `app_state_lesbar('state:dokumentationen')` = false. L'INSERT REST avec RETURNING est donc refusé à coup sûr (SELECT-Policy, policy restrictive `app_state_einfuegen_nur_lesbar`).
- Correction : avant la première écriture d'une clé à part lue absente (`erwartung.da === false`, pas lue en part), le client demande `app_state_lesbar(p_key)` au serveur (exec authenticated, en prod aussi selon le manifeste).
  - S'il répond false, l'écriture passe d'emblée par `app_state_eigen_schreiben`, avec les mêmes marques que K08.3b.
  - S'il répond true, ou en cas d'erreur, ou si la part est refusée, on prend le chemin d'avant, inchangé (une collision remonte).
- Pourquoi pas « toujours la part » : pour une ligne neuve, la RPC filtre la valeur (`app_state_eigen_ohne`, `mischen`). Un profil qui écrit la clé entière y perdrait des champs. C'est le serveur qui juge, pas un nom de rôle.
- Coût : une RPC (200) par première écriture d'une clé à part absente, et rien d'autre.
- Le banc K08.3b relit le dernier `SUPABASE_SPEICHER.set = async function set(` ; l'enveloppe neuve s'appelle `setDirektPart`.

## FAUTES chez A.chef-uniques (App.jsx, non touché)
- A#5/X5 : App.jsx:9886/9995 doit écrire la clé `hinweisSchluessel(week.tag,bi)` et lire par `hinweisFuer`. Il faut aussi passer `hinweiseStabilisieren(hinweise, weeks)` une fois, avant addWeek, copyWeek ou la suppression d'une semaine. Sans ce changement, le comportement reste celui d'avant (repli sur `wi_bi`).
- E03 : le toast actuel (« Name geändert… mehrere Personen ») part déjà ; on peut le remplacer par un texte propre, « Name schon vergeben », avec `um.namensgleich`.
- F-BA02-01b : une porte d'hôte qui sait ajouter une ligne pourra proposer un nom sur un poste virtuel.

## Rouges anciens vus pendant les voisins (rouges aussi sans le lot)
- lot-c/eigen-lesen-schnell-pglite ④ (chronométrage).

## POINT D'ARRÊT
Lot 7 : 6/6 fautes rendues, plus la réserve 2b. Attente de « TRAIN en prod » pour fusionner.
