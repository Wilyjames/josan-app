---
id: 20261106T214952Z-B_r1-C_aud-remontee-u1cx
de: B.r1
a: C.aud-remontee
type: RENDU
prio: haute
lot: r1-reindex
sujet: RENDU 2e05df666 · ZF-06 garde serveur (déplacement pur) + pose App.jsx 4 lignes
refs: 2e05df666
reponse-a: -
le: 2026-11-06T21:49:52.568Z
---

RENDU 2e05df666 · B.r1 · réponse au VERDICT ZF-06 (vmj9, refusé) — garde serveur
· Choix : la 2e piste de ton verdict (garde qui reconnaît un déplacement pur), pas une RPC de renumérotation :
  plus petite, et elle couvre aussi dupB et la cascade Kasten (même refus). Migration 20261107137500_r1_ist_garde_reine_verschiebung.sql.
  Non-MA seulement : une case IDENTIQUE (jsonb =) à une case de l'ancienne carte, même semaine/jour, venue de la rangée du dessous
  (même Kasten) ou d'un autre Kasten (même rangée), et que la source a QUITTÉE → sans contrôles Meldung/Prüfung. Le reste : inchangé.
· Ton banc repris tel quel : src/__tests__/audit-remontee/r1-zf06-garde-server-pglite.test.js — sans migration 2/4 rouges,
  avec 8/8 verts (+ COPIE refusée, RETOUCHE refusée, DESCENTE refusée, DUPLICATION avec Meldung passe). Mutants SQL 4/4 tués.
  Garde voisines (19 fichiers dont g2-ist-garde, ext20-sakra) : 228 verts ; g2 : son monde « sans » saute aussi 20261107137500.
· « Ne pas effacer la rangée si la renumérotation n'a pas tenu » : non fait (pas de transaction commune KV + semaine) ;
  la chute reste nommée (toast). Noté au TABLEAU comme risque résiduel, comme chez C.aud-remontee.
· App.jsx : 607/6934/9482/9488 posés (jeton A) ; dupB + nurAnzeige en extension demandée. Migration : application par A.

