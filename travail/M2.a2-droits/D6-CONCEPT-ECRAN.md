# D6 · écran « Stunden ohne Person » (rattachement par l'app) — CONCEPT COURT (M2.a2-droits, 14.11)

Réponse du propriétaire (04:00Z, M4 …qoe0 ②) : par l'app, pas par SQL. L'outil R7 est abandonné ; son verrou reste false et il n'est jamais joué.
Base lue : PROD @86cba9abef. Pas de code avant l'OUI de M4.

## 1. Ce qui est à corriger (faits du banc D6 « monde d'aujourd'hui »)
La personne d'une heure (miroir ist_zeiten.mitarbeiter_id → paie) = le maId de la CASE, sinon le maId de la CELLULE du planning (abgerechnet, puis gemeldet).
Deux cas, donc deux listes :
- **A « Ohne Person »** : ni la case ni la cellule n'ont de maId → l'heure n'a personne dans le miroir. C'est le vrai trou de paie.
- **B « Nur aus dem Plan »** : la case n'a pas de maId, mais la cellule en a un. La personne est juste aujourd'hui, mais elle CHANGE en silence si le planning est réaffecté plus tard (banc ⑤). Le geste la fige.
Les comptes réels par liste se liront sur l'écran lui-même ; aucune lecture SQL de la prod.

## 2. Qui
- DROIT NEUF réglable `sonder.ist_person_zuordnen` (rechte_katalog, groupe Lohn ; modèle 20261113432960 sonder.josan_ki).
- Proposé par défaut : Lohnmanager (ln_manager) + administrator + geschaeftsfuehrung. Master inamovible.
  → **À trancher par M4 / le propriétaire** : Lohnmanager seul + administrator, ou aussi la Geschäftsführung (comme pour l'Urlaub) ?
- Clé `read_from["zeit:ist_person_zuordnen"] = "an"`. Absente = AUS : pas d'entrée, et la RPC refuse (42501).

## 3. Où
Dans la Zeiterfassung (src/modules/zeitbefund/components/Zeiterfassung.jsx), vue LN : un bouton « Ohne Person (n) » à côté de « Klärung », visible seulement avec droit + clé. Il ouvre un panneau NEUF (composant à part).
Ni entrée de menu neuve, ni App.jsx, ni roles.js, ni styles.js : le droit se lit par la lecture des droits déjà en place.
S'il le faut quand même, un jeton sera demandé à chef-37.

## 4. Ce qu'on voit (aucune donnée réelle ici)
Une ligne par case : Woche · Tag · Baustelle/Kasten (titre, Anr.) · Zeile · von–bis · Minuten · Status (gemeldet / geprüft / Monat abgeschlossen) · nom écrit dans la cellule (texte) · Vorschlag.
- Le Vorschlag (A) : la fiche Stammdaten au même nom, seulement s'il n'y en a qu'une ; sinon « mehrdeutig » ou « keine Fiche ».
- Pour B, la personne de la cellule (déjà juste).
- Filtres : Woche, Liste A/B. Tri par semaine.

## 5. Le geste
- **A** : choisir la personne (liste des fiches actives ; le Vorschlag est présélectionné s'il est unique), puis « Zuordnen ». Une ligne à la fois ou une sélection.
- **B** : « Bestätigen » par sélection. Cela pose le maId de la cellule sur la case : c'est la réparation sûre de R7, mais faite par une personne, dans l'app.
- Confirmation avant d'enregistrer : « n Stunden werden <Person> zugeordnet ». Aucune autre donnée de la case ne bouge.
- **Jamais** sur une case qui a DÉJÀ un maId : changer la personne d'une heure n'entre pas dans ce lot (ce serait déplacer de la paie).
- Mois clos (Monatsabschluss) : la ligne est montrée, mais grisée et refusée, avec un motif. Corriger un mois clos est un autre geste.

## 6. Serveur (une migration, numéro par A.mig)
RPC `public.ist_person_zuordnen(p_version bigint, p_eintraege jsonb)` → jsonb. SECURITY DEFINER ; REVOKE public/anon ; GRANT authenticated.
- Refus 42501 si la clé n'est pas « an », si le compte n'est pas actif, ou si `hat_recht_fuer(auth.uid(), 'sonder.ist_person_zuordnen')` est faux.
- Pour chaque entrée {key, maId}, refus nommé si :
  - la case est absente ou porte déjà un maId ;
  - le maId est inconnu (kv_mitarbeiter_id nul) ;
  - le mois est clos.
- La règle « une case sans maId » est relue sur la ligne verrouillée (FOR UPDATE).
- UNE écriture de state:ist, en compare-and-swap sur p_version : une collision → « Rien n'est écrit ». Seul maId est ajouté.
- `log_event('ist_person_zugeordnet', 'state:ist', key, {maId, quelle: 'hand'|'plan', von})` dans la MÊME transaction, une trace par case. Pas de nom dans la trace.
- Le miroir ist_zeiten suit par le déclencheur existant (kvs_ist). Les gardes trg_15z / R1 jugent l'écriture comme aujourd'hui.
- Aucune table neuve, aucun DELETE, rien de retiré à personne.
- Sonde lot B : sans déclencheur neuf, pas de jumeau probe.

## 7. Fichiers
- Neufs :
  - migration 2026111443xxxx_ist_person_zuordnen.sql ;
  - src/modules/zeitbefund/istOhnePerson.js (pur : les listes A/B, le Vorschlag) ;
  - src/modules/zeitbefund/components/IstOhnePerson.jsx (le panneau) ;
  - docs/schalter/zeit-ist-person-zuordnen.md (fiche).
- Remplacés (lignes remplacées) :
  - zeitbefund/repository.js : appel de la RPC, puis relecture ;
  - Zeiterfassung.jsx : 1 ligne pour le bouton.
- Manifeste : ausstehend. ETAT-CIBLE : la clé sera inscrite si l'inventaire t12 la voit.

## 8. Bancs
- **pglite (RPC)** :
  - AUS → 42501 ; sans droit → 42501 ; compte inactif → 42501 ;
  - case avec maId, maId inconnu, mois clos → refus nommé, rien d'écrit ;
  - collision de version → rien d'écrit ;
  - succès : seul maId bouge, le miroir prend la personne, une trace par case ;
  - sonde : la règle « jamais sur une case qui a un maId » tient même si deux appels se croisent.
- **Client (pur)** :
  - listes A/B sur un monde inventé (les mêmes motifs que la règle R7) ;
  - le Vorschlag unique, ambigu ou absent ;
  - sous AUS ou sans droit, le bouton n'est pas là.
- **Rendu (nav37)** : panneau 390 / 1440, AUS = rien de neuf.
- 4 bis selon la règle.

## 9. Retour
- Retirer la clé : bouton et RPC fermés. Drop de la fonction ; retrait du droit (role_permissions, rechte_katalog), écrit en ROLLBACK dans l'en-tête.
- Les maId posés restent : ils désignent la personne choisie par quelqu'un qui en a le droit, et chacun a sa trace au Verlauf.
- Une erreur de choix se corrige au cas par cas. Le geste « retirer le maId d'une case posée par cet écran, le jour même, d'après la trace » peut être une tranche 2 si M4 le veut.

## 10. Estimation
Migration + RPC + bancs pglite : ~2 h. Panneau + bancs client : ~2 h. Puis rendu nav37 et 4 bis.
Train 39 si c'est prêt au gel, sinon 40.
