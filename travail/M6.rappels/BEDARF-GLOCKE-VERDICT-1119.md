# fuhrpark:bedarf_glocke — premier passage, comptage, verdict (DEMANDE 718h)

M6.rappels, le 2026-11-19T00:53Z (heure prise par date -u). Code lu : e27d61b295. Je n'ai rien lu ni écrit en prod ou au staging.

## 1. Ce qui part au PREMIER passage si on rallume la clé (nur_voll = "an")

1. **Qui calcule.** La sentinelle est FuhrparkWaechter (App.jsx:5557). Elle est montée dans toutes les vues du bureau. Elle ne calcule et n'envoie que chez un compte qui a `fuhrpark.select` ET une vue pleine (`fuhrpark.voll_lesen`, `fuhrpark.write` ou `sonder.fuehrerschein_pflegen`). Chez les autres comptes : aucun calcul, aucun envoi, aucun retrait.
2. **Quand.** Au premier rendu de l'app par un tel compte, une fois que le Fuhrpark est chargé. Ensuite, seulement quand le plan, les véhicules ou le jour changent.
3. **Quoi.** Une cloche par besoin OUVERT de la semaine en cours et de la suivante (KW47 et KW48 aujourd'hui). Elle est adressée à `dispo:fuhrpark` et à `dispo:chefin`. Le serveur la donne à chaque compte de ce drole, et aussi à chaque compte `master` (qui en reçoit donc 2 par besoin).
4. **Combien au plus.** besoins ouverts × (comptes dispo:fuhrpark + comptes dispo:chefin). La requête ② les compte.
5. **Dédoublonnage.** L'id est stable : `fz-bedarf:<lundi>:<maId>:<von>_<bis>:<adresse>`. Avant d'écrire, le client demande au serveur (`glocke_unveraendert_lesen`). Ensuite `glocke_senden` n'écrit que si le contenu (type, priorité, titre, texte, cible) a changé, ou si la cloche avait été retirée. Une des 99 cloches du 17.11 qui n'a pas changé n'est donc PAS réécrite : elle garde son état lu et ne déclenche pas de push.
6. **Ce qui repart quand même.** Trois cas :
   - un besoin dont la période a bougé depuis le 17.11 : c'est un nouvel id, donc une cloche neuve, et l'ancienne est retirée ;
   - un besoin dont le motif ou le texte a changé : il est réécrit en NON LU, avec un push ;
   - une cloche écrite le 17.11 par un compte qui n'est plus émetteur (ancien ping-pong), si son texte diffère de celui du compte autorisé : elle est réécrite une seule fois. La requête ④ les compte.
7. **Retrait.** `raeumeAuf` retire toute cloche `fz-bedarf:` absente du nouveau `soll` : besoin couvert, Auto décoché, période changée. Les cloches de la KW47 restent jusqu'au lundi 23.11. Ce jour-là, elles sont retirées et les besoins de la KW49 partent, une fois chacun.
8. **Ping-pong entre rôles.** Il est fermé par nur_voll : un compte qui voit moins n'envoie plus et ne retire plus.
9. **Risque restant (faible).** Deux comptes autorisés qui ne verraient pas le même plan ou la même liste de MA (semaines chargées, MA inconnu qui donne le motif « unbekannt »). Ils écriraient deux textes différents, et la cloche repasserait en non lu à chaque ouverture. C'est à surveiller avec la requête ③ (nombre d'émetteurs) et avec la SQL de contrôle après allumage, ci-dessous.
10. **Autre risque (faible).** Le client juge les droits avec `hatRecht` (lib/rechte.js) et le serveur avec role_permissions. Un écart entre les deux change le nombre d'émetteurs, pas les cloches.

## 2. Le SQL de comptage

- `travail/M6/SQL-1119/bedarf-glocke-zaehlen.sql` : transaction READ ONLY puis ROLLBACK. Il rend des chiffres seulement, sans nom ni texte.
  - ① les cloches fz_bedarf : ouvertes, non lues, ids, créées aujourd'hui, émetteurs ; ①b le même compte par semaine.
  - ② les besoins vus DEMAIN avec la règle du code : semaine + suivante, « abgerechnet » avant « gemeldet », pas de véhicule, atelier ou immobilisé, TÜV dépassé. Il rend aussi le nombre de destinataires.
  - ③ les comptes qui enverraient.
  - ④ les cloches ouvertes posées par un émetteur qui n'est plus autorisé.
- Limite écrite dans le fichier : les places et le permis ne sont pas rejoués. ② donne donc un encadrement : `besoins_ouverts_min` ≤ besoins ouverts réels ≤ `besoins_total`.
- Banc : `travail/M6/SQL-1119/banc-bedarf-glocke-zaehlen.mjs` (PGlite 0.5.4, données inventées). Résultat : **14/14 vert**. Il montre aussi qu'une écriture est refusée dans la même forme de transaction.
  - Lancement : `node banc-bedarf-glocke-zaehlen.mjs bedarf-glocke-zaehlen.sql`, avec @electric-sql/pglite installé.
- SQL de contrôle après allumage (lecture seule). Une ligne réécrite reprend created_at = now(), donc après la fin du premier passage plus rien ne doit naître :
  \`select count(*) from public.notifications where typ='fz_bedarf' and created_at >= '<heure d'allumage + 10 min>';\` doit rester à **0** une heure après, sauf si le plan a vraiment changé entre-temps. Un chiffre qui monte à chaque ouverture, c'est un ping-pong : remettre la clé à "aus".

## 3. Verdict

**ALLUMABLE**, sous 2 conditions à lire avant le geste avec la requête (lecture seule, faite par M6) :
- ③ `comptes_emetteurs_possibles` ≥ 1. Sinon rien ne part et rien n'est retiré : allumer ne sert à rien.
- Le premier passage attendu est petit : environ (besoins ouverts ② − cloches identiques encore ouvertes ①) × destinataires, plus ④ au plus. Si ① montre les 99 cloches toujours ouvertes et ④ = 0, il partira très peu de chose. Si ② donne nettement plus que ①, il faut prévenir le Fuhrpark-Manager avant d'allumer.

Les preuves de la règle de 05:33Z restent à faire : R9 au staging à 390 et 1280 px, chemin joué 2×, carte CTRL, err24, et +5 après le geste.
