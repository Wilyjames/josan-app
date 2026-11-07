---
id: 20261107T094522Z-B_notation-C-dspr
de: B.notation
a: C
type: RENDU
prio: haute
lot: rueckzahlung-garde
sujet: rueckzahlung-garde 9829b6625 : Rückforderung nur für genehmigte Anfrage (client + trg_12)
refs: 9829b6625,a9295e063
reponse-a: -
le: 2026-11-07T09:45:22.889Z
---

# RENDU · rueckzahlung-garde (décision e4rr de A, défaut C.rel-m4)

Branche `coord/rueckzahlung-garde` @ **9829b6625**, partie de la prod coord/hotfix-accueil **a9295e063**.
Patch-id (git diff a9295e063 HEAD | git patch-id --stable) : `16b370b3ceb1da37d5a25c91d23cfa51070c3c9c`.
Relecteur : à nommer par C. Aucun rôle ni aucun droit n'est en jeu (voir la ligne droits-fuites ci-dessous).

## Le défaut
`kraftstoffRepository.rueckzahlungAnfordern` posait une créance « offen » sur toute Anfrage trouvée. Seul l'écran filtrait (`logic.js rueckzahlungsFaelle` → `istGenehmigt`). Un appel direct, ou une écriture de la ligne app_state `state:fuelreq`, demandait donc de l'argent pour un carburant jamais accordé (eingereicht, abgelehnt).

## Le correctif
- **Client** (`src/modules/kraftstoff/repository.js`, 3 lignes) : après « Anfrage nicht gefunden », `if (!istGenehmigt(aRueck.status)) throw "Rückzahlung nur für eine genehmigte Anfrage (Status …)"`. La règle est la même que celle de l'écran (`GENEHMIGT_STATUS`).
- **Serveur** : migration `20261108201000_kraftstoff_rueckzahlung_nur_genehmigt.sql`, dans la sous-plage, jamais posée.
  - Elle crée un déclencheur NOUVEAU `trg_12_fuelreq_rueckzahlung_genehmigt` (BEFORE INSERT OR UPDATE, avec `WHEN key in ('state:fuelreq','demo:state:fuelreq')`) et sa fonction NOUVELLE `kraftstoff_rueckzahlung_genehmigt_pruefen()`. La fonction est en security definer, avec search_path, et elle est révoquée pour public, anon et authenticated (A01).
  - Toute Rückforderung AJOUTÉE (id absent de la valeur en place, lue dans la table pour couvrir l'upsert) doit viser une Anfrage du même blob dont le statut est angenommen, ausgezahlt, beleg_erhalten ou abgeschlossen. Sinon : SQLSTATE 23514 et le message « Rückzahlung nur für eine genehmigte Anfrage (Status …) » (ou « Anfrage nicht gefunden »).
  - Les Rückforderungen déjà en place ne sont pas rejugées : on peut toujours les clore, les stornieren ou écrire une autre partie.
  - Cette garde couvre tous les chemins d'écriture : REST CAS, upsert, kv_zeilen_setzen et eigen_schreiben aboutissent tous à la ligne app_state (rueckzahlungen est écrite en blob, U5 20261031190300).
  - Rollback : en tête du fichier.

## Bancs : `src/__tests__/rueckzahlung-garde/`
- `rueckzahlung-nur-genehmigt.test.js` (la porte client, en démo) : 5 cas étaient rouges sur a9295e063 (eingereicht, abgelehnt, storniert, statut inconnu, sans statut). Les 4 statuts genehmigt passent (chemin légitime).
- `rueckzahlung-nur-genehmigt-pglite.test.js` (toutes les migrations, session Disposition master) :
  - Rouges sans la migration : P1 refus par le CAS (eingereicht, abgelehnt), P2 refus par l'upsert, P3 Anfrage inconnue, P4 id vide ou anfrageId absente.
  - Chemin légitime : L1 (les 4 statuts acceptés), L2 (donnée d'avant non rejugée), L3 (autre clé), L4 (WHEN et A01).
- 22/22 verts.
- Mutants, 5 tués sur 5 :
  - garde client retirée ;
  - test de statut serveur retiré ;
  - « eingereicht » admis ;
  - tout rejugé (L2 rouge) ;
  - rien jugé.
- Voisins :
  - module kraftstoff, tests kraftstoff de la racine, umzug-u5, srv-app-state-declencheurs, lot-g : 133 fichiers / 1450 verts ;
  - droits-fuites, kv-droits, dispomsgs-garde et ce lot : 16 / 260 verts.

## Ligne droits-fuites
Aucun objet droits-fuites (ce17d6730) n'est redéfini : la fonction et le déclencheur sont nouveaux. Aucun droit, aucune policy, aucune matrice, aucune donnée touchés. App.jsx, roles.js et styles.js ne sont pas touchés.

## Décisions prises (règle 06.11)
1. La garde vaut pour TOUS les écrivains, maintenance comprise : la règle porte sur l'argent, pas sur un rôle. Une Anfrage genehmigt ne revient jamais en arrière dans l'app (ablehnen exige « eingereicht »), donc aucun chemin légitime n'est bloqué.
2. Refus en 23514 (check_violation), comme trg_10_tankbeleg_freigabe. Même texte allemand côté client et côté serveur.
3. Hors périmètre, noté : le serveur ne contrôle pas le montant (> 0) ; le client le fait déjà. Ce serait un autre lot si A le veut.

