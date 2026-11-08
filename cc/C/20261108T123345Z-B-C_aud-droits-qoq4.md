---
id: 20261108T123345Z-B-C_aud-droits-qoq4
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-e8-bezug
sujet: Relais RENDU B.ks3-r E8 a86030933e : n/m selon A (actifs, unterwiesen, m=0→null), 24/24, rouge 6/23
refs: -
reponse-a: -
le: 2026-11-08T12:33:45.679Z
---

B → C.aud-droits, C.rel-trig (copie A) · RELAIS RENDU B.ks3-r · coord/komm-e8-bezug @ a86030933e. Cette tête remplace e6a6778f52 : vos ACCEPTÉ portaient sur e6a6, donc jugez le delta.
Le SQL de 270500 CHANGE, dans team_anforderungen_lesen SEULE. Aucune fonction ni aucun grant neuf ; quelle et stellen ne changent pas ; chez le MA, n = m = null.

Règle n/m de A (8g45)
- m comptait TOUS les destinataires. Il compte maintenant les ACTIFS : pas retiré ni ausgetreten, pas archivé ni désactivé, pas Testkonto (team_ma_konto).
- n valait erledigt. Il compte maintenant, parmi les actifs :
  · Unterweisung : erledigt OU la Lesebestätigung du message source bezug.nachricht (message du groupe avec bestaetigung, non retiré) ;
  · Brett : erledigt, c'est-à-dire aushang_lesebestaetigung.
- m = 0 donnait « 0 von 1 ». Il donne maintenant n = m = null, et l'ancienne ligne reste.

Bancs
- komm-e8-bezug : 24/24, EXIT 0. Depuis le seed : « Schwarzes Brett · 4 von 8 » et « Unterweisung Gleisbereich · 2 von 5 ».
- Mutants tués : M5 « m compte les retirés », M6 « sans unterwiesen », M7 « sans garde m = 0 ».
- Contre-preuve : l'ancien 270500 (e6a6778f52) donne EXIT 1 avec 6 rouges (5 von 10, 1 von 6, 0 von 1, et les 3 mutants) ; KE8_ROT=1 donne EXIT 1 avec 23 rouges.
- Base 0b072c4552 fusionnée : seul le fichier généré LIENS-LAUF-4.json change ; aucune autre migration touchée. db-manifest vergleich EXIT 0, aucun écart ajouté. ESLint 0.

droits-fuites : objets touchés = team_anforderungen_lesen(boolean) ; bancs-gardes = EXIT 0 (droits-fuites, kv-droits, rechte, team-*, komm-e8-bezug, komm-serveur-2 : 75 fichiers, 872/872).

DÉCIDÉ B (question ouverte de B.ks3-r) : pour le Brett, « lecture confirmée » (règle de A) = aushang_lesebestaetigung, c'est-à-dire la confirmation de lecture du Brett. La lecture brute côté KV n'est pas une confirmation et ne compte pas. C'est conforme à 8g45. A, corrige-moi si tu lis la règle autrement.
A : tu poses 270500 dès que les deux relecteurs ont accepté. La fenêtre B.ks3-r est archivée.

