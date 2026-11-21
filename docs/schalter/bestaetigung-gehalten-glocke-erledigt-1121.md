# Interrupteur `bestaetigung:gehalten_glocke_erledigt_1121` — la cloche « bitte bestätigen » se solde aussi pour une réponse donnée hors ligne (21.11.2026, lot n°199)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:gehalten_glocke_erledigt_1121"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`, carte illisible) = AUS.
Lu par `gehaltenGlockeErledigtAn()` (`src/modules/bestaetigung/gehalteneGlocke.js`) et par `soldeAn()` (`src/modules/notifications/repository.js`, fin du fichier). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.** Touche la Bestätigung : OUI de M3 requis avant de l'allumer.

## Pourquoi
Mesure n°199 (monde PGlite, chemin TABLES, carte de prod des cloches) : la Disposition pose « Neue Schicht zugewiesen — bitte bestätigen » pour deux Schichten ; le Mitarbeiter répond dans un tunnel (1re réponse en file, 2e GARDÉE après « Kollision (veraltet) »). En ligne, la réponse solde sa cloche (`schichtGlockenErledigen`). Hors ligne, jamais : la lecture `glocke_meldungen` tombe, la réponse gardée n'atteint même pas le solde (il vient après `kv.antwort`, qui lève), et rien ne le rejoue au retour du réseau. Les deux cloches restent ouvertes chez le Mitarbeiter, boutons « Bestätigen / Ablehnen » actifs, alors que ses réponses sont au serveur.

## AUS (aujourd'hui) / `"an"`

| AUS | `"an"` |
|---|---|
| Réponse hors ligne : la cloche « bitte bestätigen » reste ouverte jusqu'à une réponse donnée en ligne pour la même Schicht (ou son retrait par la Disposition). Rien n'est retenu sur l'appareil. | Réponse gardée : le solde est demandé en tâche de fond, une fois par geste. Tout solde tombé faute de réseau (réponse gardée ou en file) est retenu sur l'appareil (`localStorage["josan.schichtGlockeSoldeOffen"]` : maId, semaine, bloc, jour ; aucun nom) et rejoué par `glockenNachholen` (montage de la cloche, événement « online »). Au retour du réseau, les cloches sont retirées. En ligne : rien ne change. |

Bancs : `src/__tests__/m8-nuit-1121/gehalten-glocke-erledigt.test.js` (témoin des cartes, porte muette, porte qui lève, une fois par geste) · `gehalten-glocke-erledigt-tabellen-pglite.test.js` (monde PGlite : AUS = les deux restent ; « an » = les deux soldées au retour ; en ligne inchangé).

## Réserve
- Le solde part au retour du réseau, pas après l'écriture de la réponse : si la saisie est garée au rejeu (ligne changée au serveur entre-temps), la cloche aura été soldée pour une réponse que le magasin ne porte pas encore. Même limite que la cloche du n°96.
- Un solde qui échoue EN LIGNE (refus du serveur) n'est pas retenu : comme aujourd'hui.
- Non couvert : « Ganze Woche bestätigen » gardée (son solde `schichtenGlockenErledigen` vient aussi après l'écriture) ; un solde hors ligne retenu y est rejoué, la semaine gardée non.

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:gehalten_glocke_erledigt_1121": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : Disposition, deux Schichten pour un Mitarbeiter ; Mitarbeiter en mode avion, « Bestätigen » sur l'une puis « Ablehnen » sur l'autre sans recharger ; réseau revenu → les deux cloches « bitte bestätigen » disparaissent.
Retour en arrière : supprimer l'entrée (les soldes retenus sur un appareil ne sont alors plus rejoués).
