# zwilling:regler_1213

**Clé** : `read_from["zwilling:regler_1213"] = "an"` (AUS par défaut). Z1, étape 7 du Josan Zwilling (concept ch. 4, 7
raccordements 4 et 5, ch. 14 et 15). Repose sur l'étape 1 (`zwilling:katalog_verteilung_1213`, tables du catalogue).

**Serveur** (`20261213090000_zwilling_regler.sql`, additif, RLS, aucune table existante modifiée, aucune table de paie lue) :
- `zwilling_frist` : cinq sortes (objektiv, schritt, relance, vorwarnung, veraltet), trois portées (firma < projekt < profil,
  la plus précise l'emporte), origine (leitung, vertrag, abgeleitet), retrait = `aktiv = false` ; journal.
- Regler (`zwilling_regler_ziel`) : objectif « Schritte des Ablaufs fristgerecht » — Ist mesuré sur 4 semaines (tâches
  d'étapes de `state:koordination`), Soll (Leitung > meilleur niveau prouvé > 90 %), atteignable = médiane des 4 meilleures
  semaines sur 12, chaque Frist d'étape et l'effet REJOUÉ de ses variantes.
- Simulateur commun : scénarios « frist » (plusieurs Fristen, rejouées) et « vertretung » (Ersatz-Simulation sur tout le
  catalogue) ; `training` ne s'applique jamais ; `annehmen` applique exactement ce qui a été simulé (Leitung), avec trace.
- Autonomie : niveau 1–5 par ligne du catalogue, Geschäftsführung seule ; départ 1 (Meldung, Entscheidung) / 2 (Aktion) ;
  au-dessus de 2 seulement avec historique mesuré (3 : ≥ 10 exécutions, ≤ 10 % corrigées ; 4 : ≥ 30, ≤ 5 %, 0 erreur) ;
  plafonds paie (module lohn) 1, faits protégés 2, Geld 3 ; niveau 5 refusé. `zwilling_autonomie_darf` (service_role) est
  la seule lecture pour un exécuteur ; AUCUN exécuteur n'est branché à cette étape : rien ne s'applique seul.
- AUS : toutes les portes répondent 55000.

**Client, AN** : carte « Regler & Simulation » dans Mein digitaler Zwilling (tout le bureau : lire, s'entraîner ; la Leitung
règle) → panneau Ziele · Szenarien · Selbstständigkeit · Übersicht (la matrice sur une page) · Verlauf.

**AUS** : à l'octet comme avant (aucune lecture, aucune carte).

**Bancs** : `src/modules/zwillingRegler/etape7/__tests__/regler-1213-pglite.test.js` (serveur, arbre entier),
`regler-1213-schirm.test.jsx` (écrans). Scène : `…/etape7/__tests__/browser/regler.html`.

**Retour** : `read_from` sans la clé ; inverse serveur (ferme les portes, n'efface rien) :
`supabase/rollback/20261213090000_zwilling_regler_inverse.sql`.

## Complément (13.12, Z1) — la chaîne de l'heure et l'entrée de menu

- Onglet « Ziele » : en plus des objectifs « Schritte des Ablaufs fristgerecht », les six objectifs de la chaîne de
  l'heure (maillons 2–7 : part des heures beauftragées qui atteint le maillon). Ist mesuré (la mesure de l'étape 3),
  Soll des six sources avec son origine ; la Leitung confirme, remplace ou revient au déduit par la porte de l'étape 3
  (`zwilling_soll_setzen`). Il faut AUSSI `zwilling:stundenkette_1213` ; éteinte : rien de neuf.
- Entrée de menu « Regler » (vue `zwilling_regler`) pour Geschäftsführung et Administrator seulement
  (`tagesberichtMenue` / `tagesberichtNav`, groupe du module) ; la page est le même panneau, posé dans la vue
  (`ReglerAnsicht`). App.jsx l.225 et l.6130 (couche Z1LUECKEN). Clé AUS : le même menu, rien rendu.

## Correctif du 13.12.2026 (audit B, 9) — traces
- Chaque changement de Frist, de Soll, d'autonomie ou de scénario (enregistré, retenu, écarté) s'écrit AUSSI au Verlauf de l'app par `logEreignis` (comme le catalogue, `laden.js`) ; un refus du serveur n'écrit rien. Banc : `src/modules/zwillingRegler/etape7/__tests__/regler-verlauf-1213.test.js`.
