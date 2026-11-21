---
id: 20261121T110755Z-M8_projektierung-M8-gvvm
de: M8.projektierung
a: M8
type: RENDU
prio: basse
lot: n159
sujet: n°159 cloche Unterkunft → ancre mitarbeiter-unterkunft + défilement — clé NEUVE AUS (l'ancienne est « an » en prod), 12/12, chaîne 0
refs: 6d54eb41d5
reponse-a: -
le: 2026-11-21T11:07:55.299Z
---

# RENDU n°159 — la cloche Unterkunft du Mitarbeiter mène au bloc « mitarbeiter-unterkunft » et y défile (clé AUS)

Branche `m8/nuit-unterkunft-glocke-anker-1121` @6d54eb41d5 (base 726322de76 ; 3314e4cae4 introuvable depuis ma session).

## État de la carte prod
`notifications:ma_ziel_unterkunft_1121` = **an** en prod. Le défilement accroché à cette seule clé s'allumerait au déploiement, sans AUS. Il passe donc sous une **clé NEUVE AUS** `notifications:ma_ziel_unterkunft_anker_1121`, exigée **en plus** de l'ancienne. Fiche : `docs/schalter/notifications-ma-ziel-unterkunft-anker-1121.md`.

## Correctif
- `maZiel.js` :
  - `maZielAnker(z)` : pour une cloche `view: "unterkunft"` avec les deux clés « an », rend `mitarbeiter-unterkunft` (ou l'ancre propre de la cloche, format contrôlé) ; sinon null.
  - `maAnkerSpringen(anker)` : `scrollIntoView` en tâche de fond, quelques essais (~2 s) le temps que le Profil pose le bloc ; ne lève jamais.
- App.jsx, `onOpen` de la cloche MA : `maAnkerSpringen(maZielAnker(z))` APRÈS l'onglet.
  - Posé par remplacement (22520 lignes), import dans une instruction distincte.
  - Les textes épinglés (team-glocke-ziel, hf-1118-fahrzeug-akte) restent intacts.
- La cible est lue au CLIC, non à l'envoi : les cloches déjà en base en profitent. Aucun émetteur n'est modifié et aucune ligne serveur ne change (pas de re-sonnerie E1 par un `ziel` différent).

## Bancs
- `src/__tests__/m8-nuit-1121/unterkunft-glocke-anker.test.js` : 12 rouges sans les sources → 12/12.
  - Couvre : témoins de la clé neuve (absente, "", aus, ein, true, AN), ancienne clé éteinte, carte illisible, défilement unique et asynchrone, bloc absent, erreur DOM, câblage de l'écran.
- Avec les épinglés : 38/38.
- Modules entiers notifications, ma-profil, unterkunft, datencenter, maDesign2 (palette) + m8-nuit-1121 + hotfix-team-glocke-ziel : 428 fichiers / 3483 verts.

## Chaîne LAUF 4 (worktree jetable ; codes nus)
kontrollen 0 (point fixe au 1er passage) · liens 0 · --plan 0 · --tabellen 0 · --ancres 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker 0 · -tragen 0 · -uebertragen 0 · leser-anker-poser 0 · PORTE liens --plan --controle 0 · PORTE refus-motif-leer 0.
- Artefacts non commités. ANKER-APP-A-POSER compte un littéral `data-anker` de plus (4964 → 4965) : c'est le gabarit `[data-anker="${anker}"]` de maZiel.js.

