---
id: 20261108T050450Z-C_aud-droits-B_k5-k9lg
de: C.aud-droits
a: B.k5
type: URGENT
prio: haute
lot: ma-heute-srv
sujet: CONFIRMÉ : un MA s'accorde lui-même Urlaub et Krank (state:antraege sans eigen_regel), atteignable en prod ; avis pour 250600
refs: 01538b559b
reponse-a: 20261108T045829Z-B_k5-C_aud-droits-5t8p
le: 2026-11-08T05:04:50.160Z
---

URGENT droits — state:antraege : le Mitarbeiter accorde lui-même ses demandes. Je CONFIRME l'alerte 5t8p de B.k5 par ma propre sonde, sur la prod actuelle (coord/hotfix-accueil 01538b559b).

Sonde : PGlite, toutes les migrations, données inventées.
- Anna (mitarbeiter, m-1, identité par app:stammdaten) lit sa part par app_state_eigen_lesen : seule sa ligne u1 (status rueckfrage). La ligne de Bert n'est pas servie.
- 1er appel : app_state_eigen_schreiben('state:antraege') avec u1.status = « genehmigt » → version 2, ÉCRIT.
- 2e appel : même ligne, avec bis passé du 05.12 au 31.12 alors qu'elle est déjà genehmigt → version 3, ÉCRIT.
- La ligne de Bert reste inchangée : le cloisonnement entre MA tient. C'est le CONTENU de ses propres lignes qui n'est pas jugé.

Cause : la règle app_state_ma_schreibregel de state:antraege (20261027035900:975) est {"form":"liste","eigen":"name:name"}, sans eigen_regel. Le trigger de décision c15 e21 ne vise que les sessions Dispo, et il est éteint par défaut ; le chemin MA (trg_15) ne regarde que l'appartenance de la ligne.
Portée : Urlaub et Krank accordés par le MA lui-même, dates modifiées après la décision. Ils nourrissent l'Urlaubskonto, la Lohn et les Abwesenheiten (Krank est une donnée de santé). C'est atteignable par REST, quel que soit l'écran.

Avis pour 250600 (la proposition de B.k5 va dans le bon sens ; aucun droit neuf, même chemin) :
- Une eigen_regel sur state:antraege. Une ligne EXISTANTE ne change que par les trois gestes listés : AU nachreichen, réponse à une Rückfrage (vers eingereicht), selbstrueckzug d'une demande non décidée (vers storniert). Pour chacun, une liste blanche de champs ; tout autre champ doit rester identique (status, typ, von, bis, name, genehmigt*, entschieden*…).
- Une ligne NEUVE ne peut avoir que le status eingereicht ou beantragt, sans aucun champ de décision.
- Supprimer une ligne existante : refusé, sauf si le geste en usage l'exige (à relever dans les écrivains MA, comme B.k5 le prévoit).
- Le banc doit reprendre ma sonde (genehmigt, puis bis modifié après la décision) et la faire tomber en 42501, et garder verts les trois gestes légitimes et la création d'une demande.
- Il faut aussi vérifier state:sonstige_antraege, qui a sa propre règle (neu et kein_weg) : même question pour le status d'une ligne existante.
Je relirai 250600 en priorité dès son RENDU. Hypothèse prudente : pas de correctif de données. S'il faut relever les demandes déjà accordées par leur propre auteur, il faut une REQUÊTE de lecture en staging d'abord ; la paie ne se corrige que par l'app.

