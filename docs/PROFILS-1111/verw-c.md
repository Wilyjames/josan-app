# Profil Verwaltung / Lagerist / Fuhrpark — axe C (collisions) — passage 1

Fenêtre M2.p-verw-c · branche `m2/p-verw-c-1111` · base 2a8b95bc09 (train 30) · local seulement
(vrai build, monde de banc PGlite, Chromium, 0 appel hors 127.0.0.1, TZ=UTC).

Légende : **joué N** = joué dans le navigateur ; **joué V** = joué en vitest sur les vraies portes du module ;
**lu** = lu au code seulement.

## 1. Material (Lagerist) — propriétaire M1.c-material

| Scénario | Résultat | Faute |
|---|---|---|
| Deux Lageristen sur la même fiche d'article (✎), l'un saisit une livraison, l'autre une Notiz — joué V | le stock revient à 10 au lieu de 25, « ✓ Artikel gespeichert » | **PR-verw-c-01** |
| Ausgabe par lot (Baustellen-QR), une ligne refusée, lot corrigé et renvoyé — joué V | la ligne déjà écrite sort 2 fois (4 dehors pour 2) | **PR-verw-c-02** |
| Deux Lageristen sortent le dernier article en même temps — lu + bancs existants | le second est refusé « nicht im Lager verfügbar » ; pas de stock négatif | aucune |
| Double clic / double scan d'une sortie (MaterialAktionSheet) — lu | clef d'envoi stable par geste, garde « Doppelter Scan » 10 s | aucune |
| Création d'article ou de Mietvorgang envoyée deux fois — lu | `clientRequestId` + verrou | aucune |
| Mietvorgang ✎ avec brouillon périmé (prix, Nebenkosten, Kaution) — lu | dernier gagne en silence | déjà connue : **P064-02** |
| Retour Miete confirmé deux fois, Kaution — lu | refusé (`schonZurueck`) ; la Kaution est une Nebenkosten calculée, pas un geste | aucune |
| Rückgabe du Mitarbeiter envoyée depuis deux appareils — lu | 2 Rückgaben « in Prüfung » possibles, la 2e est refusée à la décision ; stock juste | non retenue (bornée, pas de banc) |
| Formulaire ouvert pendant une mise à jour temps réel — lu | le brouillon n'est pas réinitialisé ; il est écrit périmé (= PR-verw-c-01) | — |

## 2. Fuhrpark — propriétaire M1.c-flotte

| Scénario | Résultat | Faute |
|---|---|---|
| « Fahrzeug speichern » : 2 clics + Entrée pendant une réponse freinée de 1,5 s — joué N | 1 seul véhicule | aucune |
| Deux postes sur la même fiche véhicule (TÜV / Notiz) — joué N + V | le TÜV de l'autre est effacé, aucun message | **PR-verw-c-08** = P069-09 (a/rev-fuhrpark-1111) |
| Même véhicule attribué par deux personnes — lu | `erwartetMaId` relu dans la section : le second est refusé | aucune |
| Ereignis / Kfz-Kosten / Versicherung / Dokument envoyés deux fois — lu | `clientRequestId` relu dans la section | aucune |
| Ereignis ✎ avec brouillon périmé (kosten, beschreibung) — lu | même forme que PR-verw-c-08 (`repository.js:660`) | rattaché à PR-verw-c-08 |

## 3. Kraftstoff — propriétaire M1.c-kraft

| Scénario | Résultat | Faute |
|---|---|---|
| Plein / Beleg envoyé deux fois, même fichier deux fois — lu | `clientRequestId` + `doppelbeleg.js` (dateiId, SHA) | aucune |
| Anfrage acceptée par deux postes, Rückzahlung deux fois — lu | contrôle de statut dans la section (« bereits … ») | aucune |
| Acceptation hors ligne puis rejeu — lu | même mécanisme que PR-verw-c-09 (non joué pour kraftstoff) | rattaché à PR-verw-c-09 |

## 4. Fahrgemeinschaft — propriétaire M1.c-flotte

| Scénario | Résultat | Faute |
|---|---|---|
| Même personne confirmée dans deux Fahrgemeinschaften, en ligne — lu | `pruefeKollision` refuse | aucune |
| Même cas, l'un des deux hors ligne puis rejeu — joué V | 2 « Bestätigt » pour la même personne le même jour, « gesendet » | **PR-verw-c-09** (storage → A.l-storage) |
| Véhicule validé sur la liste de l'écran (Werkstatt entre-temps) — joué V (passage 2) | « Bestätigt », la garde ne relit pas `state:fuhrpark` | **PR-verw-c-10** |

## 5. Unterkunft — propriétaire M1.r28

| Scénario | Résultat | Faute |
|---|---|---|
| Même loyer encaissé par deux postes — joué V | Ist 1800 pour Soll 900 | **PR-verw-c-05** |
| Maison supprimée pendant qu'un autre écrit une Zuordnung — joué V | maison partie, Zuordnung orpheline, geste rendu `false` | **PR-verw-c-06** |
| Même chambre / même lit attribués deux fois — lu | conflits recalculés sur l'état relu ; le dépassement est une alerte, pas un blocage (règle 15 du module) | aucune (voulu) |
| Zuordnung, Belegung, Vertrag envoyés deux fois — lu | `clientRequestId` relu dans la section | aucune |

## 6. Verwaltung — propriétaires M1.r29a/b/c

| Scénario | Résultat | Faute |
|---|---|---|
| Schein neuf déposé pendant qu'un autre écrit le registre — joué V | 1 document, 2 entrées Personalakte (orpheline avec fichier et Notiz) | **PR-verw-c-07** |
| PSA : fiche d'article ouverte pendant une livraison — lu | stock écrasé | déjà connue : **P044-2** |
| Schulung, Kosten, médical, PSA-Bestellung envoyés deux fois — lu | `clientRequestId` relu ; `psaBestellungLiefern` idempotent | aucune |
| Urlaubskonto modifié par deux personnes — lu | fusion par delta (`basis`) | aucune (modèle à recopier) |
| KundenStammdaten : blob entier écrit depuis l'état de l'écran — lu | collision réelle → abandon + toast ; piste de version rafraîchie non prouvée | non retenue |

## 7. Dateien / Papierkorb — propriétaires M1.r30b / M1.r27

| Scénario | Résultat | Faute |
|---|---|---|
| Photo supprimée pendant qu'un autre la déplace — joué V | fantôme en corbeille, puis même photo dans 2 Kästen | **PR-verw-c-03** |
| Photo restaurée pendant qu'un autre remplit la corbeille — joué V | erreur pour un geste réussi, entrée de corbeille bloquée | **PR-verw-c-04** |
| Supprimer deux fois (double clic), restaurer deux fois — lu | 1 seule entrée ; pas de doublon | aucune |
| Renommage — | il n'existe aucun renommage dans `src/modules/dateien` | sans objet |
| Téléversement coupé puis relancé — lu | hors ligne le binaire lève et la liste n'est pas écrite ; pas de doublon de reprise | aucune |
| Même photo déposée deux fois par la personne — lu | 2 entrées (id neuf par dépôt, sha256 non comparé à l'envoi) | non retenue (geste humain, signalé après coup par `qualitaet.js`) |

## 8. File hors ligne et serveur (lecture)

- Rejeu : une entrée par clé avec la version lue ; envoi non réentrant, verrou entre onglets (`navigator.locks`), revérification dans le verrou ; réponse perdue → collision contre soi-même → `schonDa`. Pas de double envoi trouvé.
- Listes rejouées : fusion par `id`. C'est ce qui laisse passer PR-verw-c-09 : aucune règle du métier n'est rejouée.
- Serveur : `app_state` protégé par la version seule (CAS). Aucune contrainte « stock ≥ 0 », aucune exclusion lit/période, aucune unicité véhicule/personne sur le KV ; les tables miroir ont des `unique` mais le miroir est coupé. Clé d'idempotence serveur : table d'intentions, derrière l'interrupteur `v2:schreib_quittung` (éteint).

## 9. Pas encore joué (passage 2)

- PR-verw-c-01 dans le navigateur (prouvée en vitest seulement) ; double clic « Speichern » sur la fiche d'article en modification (lu : 2 écritures identiques, sans effet sur le stock).
- Kraftstoff et fuhrpark.zuordnen après rejeu hors ligne (extension de PR-verw-c-09).
- Deux onglets du même utilisateur dans le navigateur (couvert en vitest par les mêmes portes).
- `DokumentAnsicht.jsx` (signature, validation) et `outboxIdb.js` (éteint par défaut) : non audités.

## 10. Passage 2 (fait)

Verdict des 5 candidats et comparaison avec les revues : voir RAPPORT-m2-p-verw-c-1111.md. Une faute neuve (PR-verw-c-10), un doublon (PR-verw-c-08 = P069-09). Le §9 reste non joué (jauge d'usage).
