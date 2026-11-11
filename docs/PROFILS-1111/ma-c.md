# PROFIL Mitarbeiter · axe C (collisions) — téléphone 360×740

Fenêtre M2.p-ma-c · branche `m2/p-ma-c-1111` · candidate du train 30 `claude/coord-trains-27-28-pamhni` @2a8b95bc09.
Méthode : build de prod local (`VITE_MA_SCHLANK=an`), monde de banc `scripts/r33/boot-bank/welt.mjs` (PGlite, toutes les
migrations, `TZ=UTC`), double PgRest, Playwright/Chromium, plusieurs contextes sur LA MÊME base (Mitarbeiter 360×740,
second appareil du même compte, Einsatzleitung 1440×900), temps réel `app_state_signal` relayé par le banc, réseau coupé
hors 127.0.0.1 (0 requête étrangère). Banc commun : `scripts/profils-1111/ma-c-_banc.mjs`.
Après chaque scénario : lignes comptées en base (`app_state`, `event_log`).

## Tableau écran × scénario × résultat (EN COURS — document partiel du premier tour)

| écran | geste | scénario de collision | résultat | faute |
|---|---|---|---|---|
| Plan | Bestätigen | double tap (même instant) | 1 écriture `state:conf2`, 1 Verlauf | — (déjà joué P001) |
| Plan | Bestätigen puis « Kann nicht » | réponse lente (4 s) puis seconde action | les deux écrits, rien de perdu | — |
| Plan | Bestätigen (appareil 1) / Ablehnen (appareil 2 pas à jour, temps réel coupé) | deux appareils, même compte, deux Schichten | les deux réponses en base (fusion serveur `app_state_eigen_schreiben`) | — |
| Plan | Kann nicht → Absagen | double tap | 1 message `state:msgs`, 1 cloche | — |
| Plan → Ist-Zeit | saisie en cours | 5 signaux temps réel (ist, plan:week, conf2, msgs, stammdaten) | saisie gardée ; onglets bloqués par la feuille | — |
| Plan → Ist-Zeit | speichern | 1 tap (contrôle) | 1 `state:ist`, 1 `ist_gemeldet` | — |
| Plan → Ist-Zeit | speichern | deux `click` dans le même instant | 1 `state:ist` mais 2 lignes de Verlauf `ist_gemeldet`, 2 toasts | à confirmer (PR-ma-c-01) |
| Plan → Ist-Zeit | speichern | double tap réel à 150 ms | le formulaire se ferme, le 2e tap tombe sur « digital erfasst ✓ » (autre écriture, LN) | à confirmer (PR-ma-c-02) |
| Plan → Ist-Zeit | re-saisie d'une autre valeur | la cloche `ist-abweichung:<case>` est réécrite → 403 → mise de côté | cf. P002-3 (encore là sous cette forme) | à confirmer |

Les autres écrans (Heute, Einreichen, Anträge, Team/Chat, Profil, Notfall, Tank) : en cours.
