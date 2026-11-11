# RAPPORT m2/p-dispo-c-1111 — M2.p-dispo-c (n°45 enrichi, Einsatzleitung / Dispo, axe C = collisions)

Chef : M2.chef-profils-a. Base : `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09 (candidate du train 30).

## Fait
- Lu : PROTOCOLE §3 §5 §6 §7, AGENTS §3 §4, CONSIGNE-PROFILS-A-1111 ; boîte du bus : vide au départ.
- Build de prod local (exit 0), monde de banc, pilote commun `scripts/profils-1111/dispo-c-lib.mjs`
  (plusieurs contextes, relais temps réel, portes sur les requêtes) : connexion Einsatzleitung jouée, 0 requête étrangère.
- Cinq groupes d'écrans en cours de jeu (plan, zeit, antrag, objekt, komm) — détail : `docs/PROFILS-1111/dispo-c.md`.

## Fautes (trouvées / routées / corrigées / prouvées / restantes)
Trouvées 4 · routées 4 · corrigées 0 · prouvées 0 · restantes 4. Déjà connue PROUVÉE VERTE : P091-1 (planMerge, deux Disponenten).

| n° | gravité | écran | faute (une ligne) | cause | destinataire | id du message | état |
|---|---|---|---|---|---|---|---|
| PR-dispo-c-01 | MAJEUR | Fahrgemeinschaften › Neue Fahrt | deux Disponenten donnent le même véhicule à deux Fahrten, même jour, même heure : 2 lignes, deux « ✓ », aucun avertissement | src/modules/fahrgemeinschaft/repository.js:130 | M1.c-flotte | 20261111T041949Z-M2_p-dispo-c-M1_c-flotte-0t17 | routée |
| PR-dispo-c-02 | MAJEUR | Fahrgemeinschaften › Neue Fahrt | le même conducteur conduit deux Fahrten au même moment | repository.js:130 (+209-210) | M1.c-flotte | 20261111T042011Z-M2_p-dispo-c-M1_c-flotte-ke5w | routée |
| PR-dispo-c-03 | MAJEUR | Fahrgemeinschaften › Fahrt bearbeiten | le formulaire resté ouvert écrase en silence l'heure changée par l'autre Disponent | components/FahrgemeinschaftBereich.jsx:194-210 ; repository.js:160 | M1.c-flotte | 20261111T042014Z-M2_p-dispo-c-M1_c-flotte-4ktt | routée |
| PR-dispo-c-04 | mineur | Fahrgemeinschaften › Fahrt bearbeiten | double clic « Speichern » : 2 écritures, 2 lignes de Verlauf | FahrgemeinschaftBereich.jsx:525 | M1.c-flotte | 20261111T042016Z-M2_p-dispo-c-M1_c-flotte-qxd7 | routée |

## Bancs (liste + codes nus)
- `scripts/profils-1111/dispo-c-objekt-fahrgemeinschaft.mjs` → 1 (rouge voulu : PR-dispo-c-01 à 04 ; joué 2 fois)
- `src/__tests__/profils-1111/dispo-c-objekt-fahrt-doppelt-vergeben.rouge.test.js` → 3 tests rouges (voulu)
- `scripts/profils-1111/dispo-c-plan-soll-spur-zwei.mjs` (preuve P091-1) → vert ; `dispo-c-plan-start-doppelt.mjs` → vert
- autres sondes : en cours (codes au prochain push)

## Tranché sans Wilfrid
- Le monde de banc n'a qu'un compte par rôle : j'ajoute un SECOND Einsatzleiter dans le pilote (pas dans welt.mjs),
  par analogie avec le parcours 031 (comptes en plus dans la sonde). Raison : « deux Disponenten » est le cœur du poste.
- Le temps réel du pilote des parcours était muet ; je le relaie dans le pilote (signal seul, sans valeurs), sinon
  « le temps réel écrase une saisie en cours » ne peut pas être joué en local.

## POINT D'ARRÊT
04:21Z — AVENANT 3 (jauge d'usage : pas de sous-agents, pas de capture) : les cinq aides lancées avant l'avenant sont
arrêtées (elles finissent d'écrire ce qui est prouvé, puis rendent la main) ; je continue SEUL, écran par écran.
Fait : pilote ; PR-dispo-c-01 à 04 routées ; P091-1 verte à deux Disponenten ; démarrage simultané vert.
Prochaine étape : vérifier puis router les candidates déjà relevées (Bestätigung Dispo + MA, Wochenplan même Kasten,
relecture qui avance la version, Unterkunft, Team), puis les écrans non joués — liste dans `docs/PROFILS-1111/dispo-c.md`.
