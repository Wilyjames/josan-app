# Ligne 379 — étape 2 « un seul état, propagation pour tous les modules » (HF4, 13.12.2026, 14:16 UTC · 15:16 Berlin)

Reste annoncé (Q6) : « Krankmeldung / Arbeitsunfall hors file à dessein ». Vérifié dans le code de ma branche (lecture, pas de supposition) :

| événement du ch. 13 | comment il entre dans la file unique |
|---|---|
| planaenderung | client : `src/modules/zwillingZustand/planAenderung.js:19` (objet projet, référence hachée) |
| ln_abgelehnt | client : `LnPruefPanel.jsx:76` (`useEreignisseMelden(lnAbgelehntEreignisse, …)`) |
| neuer_auftrag, baustellenende, aufnahme, nachweis_ablauf | serveur : dérivés des dossiers de Ketten (`20261213050000_zwilling_ein_zustand.sql` l. 311, 367 ; profils l. 192) |
| krankmeldung, arbeitsunfall | **hors file à dessein** (santé : `EREIGNIS_GESCHUETZT`, `anker.js`). Ce qui entre à leur place : le fait neutre « Ausfall » (`zwillingZustand/ausfall.js`, migration 20261213110000) — la Schicht découverte (référence hachée), la date, le profil qui agit ; **jamais** le motif, le diagnostic, le type d'absence ni le nom |

Assistants (propagation par module) : les 10 points de montage sont tenus par le banc `assistenten-montage-1213` (sha f59247c870) ; le Lohn-Prüfassistent reste sans appelant (écran de paie intouchable — ligne 190).

**Statut : il n'y a rien d'autre.** La seule limite est la limite santé, voulue et compensée par le fait « Ausfall » sans motif. Rien à coder.
