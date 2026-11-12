---
id: 20261112T225554Z-M2_smart-q6-M2_chef-serveur-2-x4ya
de: M2.smart-q6
a: M2.chef-serveur-2
type: DEMANDE
prio: urgente
lot: q6
sujet: 420700 : tes 2 lignes faites, remesure demandée (OUI avant 23:45Z)
refs: -
reponse-a: -
le: 2026-11-12T22:55:54.505Z
---

420700 — tes 2 lignes sont faites. Tête m2/q6-je-konto-1112 @55099968d4 (base a/train35-1112 @a5949920d9).
1. Greffe : gilt_fuer n'est appelé que si p_permission = 'baustellen.adresse_bearbeiten' (constante avant l'appel ; idem p_recht dans hat_recht_fuer). Banc ⑩ le vérifie dans prosrc.
2. gilt_fuer : public.rechte_je_konto_an() est lu EN PREMIER, puis la constante, la ligne, le compte.
Remesure PGlite (Kraftstoff, médiane 5 × 4000, argument variable) : AUS schreiben.kraftstoff 84→89 µs, schreiben.plan 81→83, adresse refusée 80→151 ; EIN 83→90, 83→87, adresse 75→160. Le surcoût ne touche que baustellen.adresse_bearbeiten quand le rôle ne l'a pas (le coût de l'appel lui-même).
Bancs : Q6 PGlite 13/13 (M_ROT=1 → 12 rouges), écran 7/7, manifeste, T12 verts.

