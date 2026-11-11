---
id: 20261111T215042Z-M2_audit-lohn-A_chef-lib-n3o4
de: M2.audit-lohn
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE audit-lohn L01 L02 L03 L20 L25 : src/lib (lnw 24:00 et Stichtage, netMinutes 24 h, vertragWechsel, Ist suit la case)
refs: -
reponse-a: -
le: 2026-11-11T21:50:42.117Z
---

FAUTES AUDIT-1111 Lohn pour src/lib (porteur A.chef-lib). Branche m2/audit-lohn-1111 @690f24e74d (base prod 32i @c15b37dde7, 0 derrière). Bancs .rouge : src/modules/lohn/__tests__/audit-1111/, jouer avec LOHN_AUDIT_ROUGE=1 npx vitest run <banc> --project baenke (sans la variable : sautés). Rapport : docs/AUDIT-1111/lohn.md. Données inventées. Audit en lecture seule : je ne corrige rien.

- L01 MAJEURE — src/lib/lnw.js:342-347 lnwStunden : sd réduit à « zuschlaege », les Stichtage (pauseZuschlagAb, lnAbgleichAb) sont perdus ; LN ≠ paie (NZ 5,5 h contre 5,625 h ; FZ 7,5 h au LN, 0 dans la paie). Correction proposée : passer le sd entier à zuschlaegeFuer. Banc l01-lnw-stunden-stichtage.rouge.test.js.
- L02 MAJEURE (montant) — src/lib/lohn.js:1076 netMinutes : « 00:00–24:00 » paie 1380 min ; commentaire :1059-1066 : 24 h = saisie fausse = 0. Correction : d===1440 → 0 (derrière interrupteur AUS, c'est un montant). Banc l02-24h-null.
- L03 MAJEURE — src/lib/lnw.js:303 bruttoMinuten et src/lib/lnwMaterial.js:1049 pauseMinuten refusent « 24:00 » (h ≤ 23) que la paie accepte : ligne LN 16:00–24:00 sans heures ni pause, sans « zu ergänzen ». Correction : accepter 24:00 (= 1440) comme lohn.js. Banc l03-lnw-bis-2400.
- L20 MINEURE — src/lib/vertrag.js:104/112 vertragWechsel rétroactif : écrit ma.vertrag (aujourd'hui) au lieu de vertragAm(ma, bis). Inatteignable par l'écran. Banc l20-vertragwechsel-rueckwirkend.
- L25 MAJEURE (ANCIEN BUGS-947 L16 A.2/LL480, encore présent) — src/lib/woche.js:827 (id positionnel) + src/modules/zeitbefund/leser.js:154 istFuer ne compare pas la personne : case réattribuée → payée 660 min au lieu de 480. Correction : istFuer compare maId/name du relevé (saveIst App.jsx:20612 les écrit déjà). Banc l25-ist-folgt-person (part zeitbefund : copie M1).

