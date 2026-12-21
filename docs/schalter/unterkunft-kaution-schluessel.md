# Interrupteur `unterkunft:kaution_schluessel` (T10) — Kaution, clés, état des lieux

- **Porteur** : M1.ba-01 (12.11.2026). Concept : travail/concepts/T10.md (bus coord/bus-1111).
- **Allumer** : `read_from["unterkunft:kaution_schluessel"] = "an"` dans `app_config`. Le cache client se relit toutes les 5 min, sans redéploiement.
- **Éteint (AUS, par défaut)** : l'app d'aujourd'hui. La carte du contrat montre la Kaution comme un simple montant ; aucun geste n'existe.

## Allumé
Sous chaque contrat (Unterkunft › Verträge & Zahlungen) :
- **Kaution** : solde (versé / rendu / retenu / encore chez le bailleur) et liste des écritures.
  - « Kaution buchen » : `gezahlt`, `zurueck` ou `einbehalten`. Montant > 0, date.
  - Pour une retenue, le **motif est obligatoire** et la pièce (`belegId`) est facultative.
  - Le rendu plus le retenu ne dépassent jamais le versé.
- **Lohnabzug vorschlagen** (retenue seulement) : ne retient **rien**.
  - La proposition `lohnabzugVorschlag { maId, name, status: "vorgeschlagen" }` est écrite sur l'écriture.
  - Une cloche `uk-kaution-lohnabzug:<id>` part à `dispo:lohn`. Le Lohnmanager décide (chemin T07).
- **Clés** : « Schlüssel ausgeben » (désignation, détenteur, date) et « ↩ zurück ».
  - Une même clé n'est jamais chez deux personnes à la fois.
  - Les lignes ne s'effacent pas : elles forment l'historique.
- **Protocole** Einzug/Auszug : date, état (obligatoire), défauts, compteurs, photos (fichiers `ukprot-*`).
- Chaque geste écrit son Verlauf : `kaution_gezahlt|zurueck|einbehalten`, `schluessel_ausgegeben|zurueck`, `protokoll_einzug|auszug`.

## Données
- Sur la ligne du contrat (`state:unterkunft_vertraege`) : listes `kautionBuchungen`, `schluessel`, `protokolle`.
- **Aucune clé nouvelle, aucune migration, aucun droit changé.**
  - La clé est déjà de domaine `unterkunft` et absente de la liste de lecture MA.
  - Elle est déjà dans BACKUP_KEYS.
- `monatsKostenAm` ne lit pas la Kaution : aucun mois et aucun verrou ne sont touchés.

## Retour arrière
- Éteindre l'interrupteur. Les listes restent sur le contrat et ne sont plus lues ; rien n'est perdu.

## Bancs
- `src/modules/unterkunft/__tests__/ba01-t10-kaution-schluessel.test.jsx` (8) : retenue avec motif obligatoire, historique des clés, proposition Lohn sans retenue, droits, protocole, écran allumé, AUS.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „unterkunft“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Verwaltung, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6038` (`view==="unterkunft"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
