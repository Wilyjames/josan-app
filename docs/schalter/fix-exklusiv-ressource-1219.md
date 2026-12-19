# fix:exklusiv_ressource_1219

**Clé** : `read_from["fix:exklusiv_ressource_1219"]` = "an" (AUS par défaut). Lue **dans la base** par
`public.exklusiv_a4_an()` (même lecture que `app_state_schalter_an`). L'app ne la lit pas : aucun fichier client modifié.

**Profil** : Kein Bildschirm (Server-Sperre): betrifft alle, die Betten (Unterkunft) oder Fahrzeuge (Fuhrpark) zuordnen — eine doppelte Belegung wird abgelehnt. Rechte unverändert.

**Migration** : `supabase/migrations/20261219510000_exklusiv_ressource_a4.sql`. Inverse :
`supabase/rollback/20261219510000_exklusiv_ressource_a4_inverse.sql` (retire le déclencheur et les 4 fonctions ; aucune
donnée touchée). Additive : aucune table, aucune ligne écrite.

**Rückweg** : clé AUS → le déclencheur `trg_42_exklusiv_a4` rend la ligne telle quelle dès sa 2e instruction (après le test
de clé `state:unterkunft` / `state:fuhrpark`) : les écritures sont celles d'hier. Retrait complet : l'inverse.

**Le défaut** (A4, audit final V2 16-52) : deux demandes différentes pouvaient prendre la même ressource. Les deux portes
d'écriture (le bloc entier, et `kv_zeilen_setzen` par ligne) finissent sur la ligne `public.app_state` de la clé, sans
aucune règle d'exclusivité côté serveur.

**Ce que fait la clé** (déclencheur `BEFORE INSERT OR UPDATE OF value` sur `public.app_state`) :
- **Lit** (`state:unterkunft`) : même Unterkunft, même lit (insensible à la casse, espaces retirés, lit non vide), deux
  personnes différentes (`maId`, sinon le nom), jours qui se chevauchent, bornes comprises (règle de l'écran : jours bord
  à bord = conflit). Message : « Bett „…“ ist in diesem Zeitraum schon belegt — nichts gespeichert. Bitte ein anderes Bett
  oder einen anderen Zeitraum wählen. »
- **Véhicule** (`state:fuhrpark`) : même `fahrzeugId`, deux `mitarbeiterId` différents, périodes `[von, bis)` qui se
  chevauchent (bis = von du suivant : passe ; période ouverte contre période ouverte : conflit). Message : « Das Fahrzeug
  ist in diesem Zeitraum schon einem anderen Mitarbeiter zugeordnet — nichts gespeichert. »
- Seules les paires **nouvelles** sont refusées : un doublon déjà présent dans la base ne bloque pas une autre écriture.
- Erreur `P0001`, message allemand sans nom ; rien n'est écrit (la transaction de l'écriture échoue entière).
- Deux demandes concurrentes sur la même clé passent l'une après l'autre (`pg_advisory_xact_lock`) : la seconde relit la
  ligne de la première et voit le conflit.

**Changement de comportement à connaître** : aujourd'hui, un lit déjà pris donne un avertissement à l'écran et l'écriture
passe (marque `bett_doppelt_belegt` dans le Verlauf). Clé AN, cette écriture est refusée par le serveur.

**Pas couvert** : l'article de matériel (modèle à trancher : pièce QR unique ou stock ≥ 0).

**Banc** : `src/__tests__/a4-exklusiv-1219/exklusiv-a4-pglite.test.js` (PGlite, arbre entier, UTC et Berlin).
- ① le fichier (additif, verrou, inverse présent)
- ② AUS : comme avant
- ③ lit, AN
- ④ lit, AN, par `kv_zeilen_setzen` (compte Unterkunft)
- ⑤ véhicule, AN
- ⑥ inverse

**Pose** : staging puis prod par la coordination (migration et clé).

**Empfehlung: an** — après la pose sur staging et la recette d'une Belegung et d'une Zuordnung réelles. À annoncer à
l'Unterkunft : le lit déjà pris n'est plus enregistré.
