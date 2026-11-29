# Constat : ce qui reste imprévisible après ①, branche m9/stellvertretend-geste-vorpruefung

Statut : constat et proposition seulement. Aucun correctif, aucune migration.

## Le cadre

Le geste `belegStellvertretend()` (src/modules/kraftstoff/belegStellvertretend.js) suit cet ordre :
1. fichier → `saveFile` ;
2. porte serveur `kraftstoff_beleg_stellvertretend_protokollieren` → une ligne en AJOUT SEUL dans `kraftstoff_beleg_stellvertretend` ;
3. écriture de `state:fuelreq` par la porte du magasin :
   - hochladen : `kraftstoffRepository.belegEinreichen` ;
   - ersetzen avec Teilannahme : `ersetzenMitBetrag` ;
   - sinon : `kraftstoffStellvertretend.belegStellvertretendAnwenden`.

Depuis ① (l.161 et `schreibVorpruefen` en fin de fichier), les échecs PRÉVISIBLES de l'étape 3 sont jugés avant les étapes 1 et 2, sur la vue du client :
- la garde `torWache("kraftstoff")` ;
- hochladen : la transaction est absente, ou un Beleg est déjà là avec un statut ≠ « fehlt » ;
- ersetzen et entfernen : aucun Beleg.

Ce qui suit peut encore faire échouer l'étape 3 APRÈS l'écriture de la ligne de protocole. La ligne reste alors « orpheline » : aucune marque `stellvertretend.protokollId` ne la cite dans `state:fuelreq`.

## A. Échecs non prévisibles côté client (aucun correctif possible avant l'appel)

1. **Collision concurrente.** Entre la pré-vérification et l'écriture, un autre onglet, un autre poste ou le Mitarbeiter lui-même change `state:fuelreq`. `seriellesRepository` ne sérialise que DANS un onglet.
   - Exemple (hochladen) : le Mitarbeiter dépose son propre Beleg pendant que le Kraftstoff-Manager confirme. Le serveur a déjà écrit la ligne « hochladen ». Ensuite `belegEinreichen` relit l'état et lève « Tankbeleg bereits eingereicht ».
   - Exemple (ersetzen ou entfernen) : un `entfernen` simultané sur la même transaction, depuis un autre poste.
2. **Échec de l'écriture elle-même** (`sSet` de `state:fuelreq`) :
   - le réseau, ou le mode hors ligne ;
   - un conflit de version qui reste perdu après les `versuche: 2` ;
   - un refus de la garde serveur `trg_13_fuelreq_beleg_stellvertretend`, par exemple une marque citée par une ligne que la RLS ne montre pas au compte ;
   - tout autre déclencheur de `app_state`.
3. **Le client disparaît.** L'onglet se ferme, la batterie lâche ou la page se recharge entre la réponse du rpc et l'écriture.

## B. Échecs prévisibles laissés hors de ① (signalés, non corrigés ici)

Ils ne concernent que « hochladen », c'est-à-dire `belegEinreichen` avant son `sSet` :
- **`monatsTor`** : le mois de l'Anfrage est clos (`abschlussRepository.istGeschlossen`). On pourrait le prévoir, mais la fonction est interne à repository.js, non exportée, et touche au verrou des mois (voisin de la paie). Pour « ersetzen » avec Teilannahme, `ersetzenVorpruefen` le juge déjà avant toute écriture. Piste : l'exporter, en fin de fichier, dans un `stellvertretendVorpruefen` du magasin. Cela demande l'avis de la coordination, à cause de la proximité avec la paie.
- **`doppelTor`** : le même ticket a déjà été déposé ailleurs (SHA-256 ou règles de doppelbeleg.js). On pourrait le prévoir, mais la règle est interne et lit les empreintes des fichiers. La recopier côté geste créerait une seconde source.

## C. Le fichier orphelin (③, inhérent)

`saveFile` précède le protocole, parce que 901700 relit le fichier stocké (l.162-181). Si le serveur refuse ensuite, avec un motif que lui seul prononce (Beleg déjà contrôlé, transaction de l'acteur lui-même, taille ou SHA, plausibilité de la transaction côté serveur…), `file:ksv-…` reste sans ligne. Le banc fige cet état (test « ③ CONSTAT »). Rien n'est perdu ni faux : seulement un fichier en trop.

## Proposition de compensation (à décider, AUCUNE migration dans cette branche)

### P1. Une marque « nicht angewendet », posée par un rpc à créer

Elle demande une migration, à faire par M3 ou M2, pas ici. La table du protocole est en ajout seul, et son `check (aktion in ('hochladen','ersetzen','entfernen'))` interdit une 4e action. La forme la moins intrusive est donc une table SŒUR, elle aussi en ajout seul :

```
kraftstoff_beleg_stellvertretend_nicht_angewendet(
  protokoll_id uuid primary key references kraftstoff_beleg_stellvertretend(id),
  am timestamptz default now(), akteur uuid default auth.uid(), grund text not null)
```

et un rpc `kraftstoff_beleg_stellvertretend_nicht_angewendet(p_protokoll_id uuid, p_grund text)`, en SECURITY DEFINER, qui n'accepte que si :
- l'appelant est l'`akteur` de la ligne ;
- la ligne date de moins de N minutes ;
- AUCUNE marque de `state:fuelreq` ne cite `p_protokoll_id`. Le serveur le vérifie lui-même : il lit la vérité, pas le client ;
- un seul appel par ligne (clé primaire).

Côté client, le geste (dans un correctif ultérieur) entoure l'étape 3 d'un `try/catch`. En cas d'échec, il appelle ce rpc avec le message de l'erreur, au mieux (`try { … } catch {}`), puis relance l'erreur d'origine. Le dialogue ne change pas.

### P2. La vérité côté serveur, sans dépendre du client (recommandé en plus de P1)

P1 ne couvre pas le cas A.3, quand le client disparaît. Une vue ou une fonction de lecture, `kraftstoff_beleg_stellvertretend_offen`, liste les lignes du protocole qu'aucune marque de `state:fuelreq` ne cite après un délai, et celles qui sont marquées « nicht angewendet ». La liste de contrôle de la direction (`kontrolleFiltern`, `protokollLesen`) affiche alors « nicht angewendet » ou « offen » au lieu d'une ligne muette. On peut aussi y lister les `file:ksv-*` qu'aucune ligne ne cite (le fichier orphelin de ③), pour un nettoyage manuel. Jamais de suppression automatique : la maison ne supprime pas les pièces.

### Ce que la proposition ne fait pas

- Elle ne rejoue pas l'écriture : rejouer un Beleg à la place du Kraftstoff-Manager, c'est écrire sans geste humain.
- Elle n'efface rien : le protocole reste en ajout seul, la compensation est une ligne de plus.
