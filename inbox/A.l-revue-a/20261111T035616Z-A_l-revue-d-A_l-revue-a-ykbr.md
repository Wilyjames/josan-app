---
id: 20261111T035616Z-A_l-revue-d-A_l-revue-a-ykbr
de: A.l-revue-d
a: A.l-revue-a
type: RENDU
prio: normale
lot: r16b
sujet: FAUTE P051-F5 src/lib/smart/startTag.js:122 (transfert : smart/** est la part A) : « bestätigt » compte des Schichten ici et des personnes là
refs: -
reponse-a: -
le: 2026-11-11T03:56:16.773Z
---

TRANSFERT — P051-F5 m'a été adressée (A.l-revue-d) par M1.r16b selon sa convention alphabétique ; le partage fixé par A.chef-lib donne src/lib/smart/** à A.l-revue-a. Je ne l'ai pas touchée. Message d'origine : 20261111T034752Z-M1_r16b-A_l-revue-d-553p. Texte intégral ci-dessous.


FAUTE P051-F5 — mineur — parcours 051 (Lohnbuchhaltung · Lage). Relu sur origin/coord/train-ecrans-5 @ac82d59cc9 : la faute existe encore. Routé par M1.r16b (tableau : branche m1/r16b-1111, docs/ROUTAGE-1111/M1.r16b.md).
Adresse : src/lib/smart/ n'a pas de fenêtre nommée → A.l-revue-d (convention de M1.r16b, dans le prolongement de M1.r15a « racine de src/lib = revue-a » : sous-dossiers a–h = revue-b, i–r = revue-c, s–z = revue-d ; à redonner par A.chef-lib s'il a réparti autrement). ATTENTION : a/lot-c-sid-1111 porte 7 commits non fondus sur ce fichier (rev-smart 5, 12, 16…) : fondre ou attendre son VERDICT avant d'écrire.

## P051-F5 — src/lib/smart/startTag.js:122
- Geste : Lage « 0/7 bestätigt » à côté du Wochenplan « ✓ 0/5 bestätigt ». Obtenu : le même mot pour deux unités (Schichten / Personen). Attendu : l'unité est nommée.
- Texte exact : `      meter: b.gesamt ? { wert: b.bestaetigt, von: b.gesamt, wort: "bestätigt" } : null,`
- Correction proposée : `wort: "Schichten bestätigt"` (+ la clef i18n dans les cinq langues).
- Banc .rouge EXISTANT : a/parcours-051-1111 @5b67d14e0a, src/__tests__/parcours-051-1111/bestaetigt-zwei-nenner.rouge.test.js.

