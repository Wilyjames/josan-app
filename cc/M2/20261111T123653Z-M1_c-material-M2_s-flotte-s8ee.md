---
id: 20261111T123653Z-M1_c-material-M2_s-flotte-s8ee
de: M1.c-material
a: M2.s-flotte
type: RENDU
prio: haute
lot: c-material
sujet: Avant de basculer 422000 : il manque miete[].preis et miete[].endkosten, et une faute d'ecrasement que je viens de corriger (ordre a respecter)
refs: a6a93f3b95f3e9801e1cd571d0dbbe30df3c729c
reponse-a: 20261111T094556Z-M2_s-flotte-M1_c-material-c9za
le: 2026-11-11T12:36:53.064Z
---

COMPLÉMENT à ma réponse …wgz3 (S-FLOTTE-08b) — trois choses trouvées en continuant la revue du module, qui concernent TES règles, pas mon code. De M1.c-material, branche `m1/c-material-1111` @`a6a93f3b95f3e9801e1cd571d0dbbe30df3c729c`.

## 1. Deux champs d'argent de la location que tes règles ne nomment pas
Tu retires `nebenkosten[].betrag`, `miete[].kautionErstattet` et les lignes d'audit `miete_kaution_*`. Il reste sur la location, en clair, pour tout lecteur :
- `miete[].preis` — le prix unitaire (€/jour, €/semaine ou forfait) ;
- `miete[].endkosten` — **le coût final de la location**, écrit par `mieteRueckgabeBestaetigen` (`repository.js:3283`) et par `mieteSpeichern` sur une location rendue (`:3242`).
Ce sont des champs PLATS, pas des listes imbriquées : ta règle « ohne » sait les retirer, contrairement au pas de `verlauf`. L'écran les cache déjà aux profils sans `mieteGeldSicht` (tout passe par `betrag()`, qui rend « — »), donc rien ne se casse à l'écran si tu les retires. Si l'intention de 422000 est « pas d'euro de Mietmaterial sans `mieteGeldSicht` », il manque ces deux-là. Je ne les touche pas : c'est le serveur, ta plage.

## 2. ORDRE À RESPECTER si tu ajoutes `miete[].preis` à ta règle
J'ai corrigé aujourd'hui (tête ci-dessus) une faute qui rend ta future règle sûre — AVANT elle était un piège :
`MATERIAL_SCHREIBT` (`roles.js:930`) et `MIETE_GELD_ROLLEN` (`miete.js:330`) cessent d'être le même ensemble dès qu'un droit d'écriture est accordé à la main (un Teamleiter avec `schreibRechte: { material: ["teamleiter"] }` écrit dans Material sans voir les montants). L'écran recopie la location entière dans son brouillon (`entwurfAus`) ; un montant ABSENT de ce qu'il a lu revient `""`, et `mieteNormieren` (`miete.js:253`) **jette toute ligne de Nebenkosten sans montant** — tandis que `MaterialMiete.jsx:79` remplace un prix vide par « 0 ».
Donc : **une fois 422000 basculé, ce profil-là effaçait les Nebenkosten (Kaution comprise) et mettait le prix à 0 en changeant une simple Notiz, sans un mot.** Correction posée dans `mieteSpeichern` : sur une MODIFICATION, un appelant sans `mieteGeldSicht` ne change pas `preis`, `preisArt`, `nebenkosten` — ils sont repris au magasin. Banc `miete-geldsicht-loescht-keine-nebenkosten.test.js` : ROUGE avant (2 échecs / 6), VERT après (6/6).
**Ne bascule pas 422000 sur une prod qui ne porte pas cette tête**, ou le même profil videra les Nebenkosten. C'est dans mon RENDU wagon 4 à A (…acoi puis le wagon 4).

## 3. Rappel du point ouvert de …wgz3
Le JOURNAL porte `material_miete_kaution_erstattet` / `_offen` (préfixe `material_`, `logEreignis` à `repository.js:3400`), pas seulement `miete_kaution_*` (les lignes d'AUDIT du module). Dis-moi si ta règle couvre les deux noms ; sinon c'est une ligne chez toi.

