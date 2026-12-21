# ma:status_ehrlich

- **Clé** : `ma:status_ehrlich` (carte `app_config.read_from`) — valeur allumée : `"ein"`. Absente ou autre valeur : éteinte.
- **Lecteur** : `src/modules/maDesign2/plan/planGesten.js` (`praesenz`).
- **État à la livraison** : AUS (clé neuve, 17.11.2026, HF11). Allumage après R9 par M6 au staging.

## Ce qu'elle change

Écran Mitarbeiter, carte de la Schicht, bloc « Heute » : le bouton « Feierabend ».

- **Éteinte** (comme avant) : le geste écrit d'abord `state:anwesen` (la Disposition voit « Feierabend »), puis appelle
  `ma_status_melden`. Si le serveur refuse (« erst vor Ort melden »), le refus se dit au téléphone, mais
  `state:anwesen` porte déjà « feierabend » : la Lage et le statut serveur ne disent plus la même chose.
- **Allumée** : pour « Feierabend » seulement, le serveur est interrogé d'abord. Refus « erst vor Ort melden » →
  rien n'est écrit dans `state:anwesen`, le refus se dit. Accepté, ou panne de réseau → écrit comme avant.

« Unterwegs » et « Vor Ort » ne changent pas.

## Preuve

`src/__tests__/hf11/hf11-ma-status-heute.test.js` (③ le circuit).

## Retour arrière

Retirer la clé de `read_from` (ou toute valeur autre que `"ein"`) : effet à la relecture de la carte (5 minutes).

## Ergänzung K-FICHES (compte 3, 19.12.2026)
**Empfehlung: an** — Korrektur (Lage und Serverstatus sagen dasselbe); Freigabe nach R9 im Staging. Achtung: einschaltender Wert ist « ein », nicht « an ».
- **Profil** : Mitarbeiter: Karte der Schicht, Block « Heute », Knopf « Feierabend ».
- **Rückweg** : Clé auf « aus » setzen oder entfernen — die App von vorher; siehe Abschnitt Retour/Rollback dieser Fiche.
- **Standardwerte** : Keine einstellbaren Werte: die Clé schaltet nur ein oder aus.
- **Lohn/Projekte : manuell, auf Wunsch des Chefs.**
