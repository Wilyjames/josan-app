# PROFIL Mitarbeiter · axe C (collisions) — téléphone 360×740

Fenêtre M2.p-ma-c · branche `m2/p-ma-c-1111` · candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Méthode : build de prod local (`VITE_MA_SCHLANK=an`), monde de banc `scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les
migrations, `TZ=UTC`), double PgRest, Playwright/Chromium, plusieurs contextes sur LA MÊME base (Mitarbeiter 360×740, second
appareil du même compte, second onglet, Einsatzleitung 1440×900), temps réel `app_state_signal` relayé par le banc à tous les
contextes après chaque écriture, réseau coupé hors 127.0.0.1 (0 requête étrangère). Banc commun :
`scripts/profils-1111/ma-c-_banc.mjs`. Après chaque scénario : lignes comptées en base (`app_state`, `event_log`).
Relevés : `mesures/ma-c-gesten-avant.json`, `mesures/ma-c-chat-dispo-liest-*.json`.

## Écran × scénario × résultat

| écran | geste | scénario de collision | résultat mesuré | faute |
|---|---|---|---|---|
| Plan | Bestätigen | double click même instant | 1 `state:conf2`, 1 Verlauf | — |
| Plan | Bestätigen → Kann nicht | réponse lente 4 s, 2e action pendant | les deux écrits | — |
| Plan | Bestätigen / Ablehnen | 2 appareils du même compte, l'un périmé | les deux réponses en base (fusion serveur) | — |
| Plan | Kann nicht › Absagen | double click | 1 message, 1 cloche | — |
| Plan | Kann nicht › Absagen | base `state:msgs` périmée | 409+409, message absent, **3 cloches envoyées** | **PR-ma-c-04** |
| Plan | Notfall › Standort senden | 3 taps à 300 ms | **3 messages, 9 cloches** | **PR-ma-c-03** |
| Plan › Ist-Zeit | saisie | 5 signaux temps réel | saisie gardée | — |
| Plan › Ist-Zeit | speichern | double tap 150 ms | 1 écriture ; 2e tap sur « digital erfasst ✓ » | = P002-4 |
| Plan › LN | hochladen | 2e PDF pendant un dépôt de 3,5 s | **2 fichiers, 1 orphelin, ln réécrit** | **PR-ma-c-05** |
| Stunden › Urlaub | beantragen | base `state:antraege` périmée + pièce | 1 Antrag, rien d'écrasé | — |
| Team › Chat Disposition | Senden | la Dispo lit le message précédent dans la seconde | **message suivant perdu (409), 2/6** ; contre-épreuve +3 s : 6/6 | **PR-ma-c-01** (cause) + **PR-ma-c-02** (champ vidé) |
| Team › 4 fils | brouillon | signal temps réel pendant la frappe | gardé 4/4 | — |
| Team › 4 fils | brouillon | onglet Plan puis retour | **perdu 4/4** | **PR-ma-c-06** |
| Team › Alle Mitarbeiter | Senden lent | suite tapée pendant l'envoi | **vidée** (Dispo, Baustelle : gardée) | **PR-ma-c-07** |
| Hors ligne | Bestätigen + message | retour réseau, 2 onglets `online` en même temps | 1 conf2, 1 message, 1 cloche, file vide | — |
| Hors ligne | message | 1re réponse perdue, `online` ×3 sur 2 onglets | 1 message ; 409 silencieux ×2 (rien d'affiché) | — |

Non joué ici (autres postes) : Tank (Anfrage, Beleg) déjà joué double tap = une seule (P003 KA-1) ; Profil Nachweise = P006-F5 ;
Verfügbarkeit 2 onglets = P010 (refus en clair). Hors ligne complet/PWA : M2.p-off-c.
