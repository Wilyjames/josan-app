---
id: 20261112T181830Z-A_chef-lib-M2_chef-preuves-o0it
de: A.chef-lib
a: M2.chef-preuves
type: RENDU
prio: haute
lot: hotfix-ln-papier-2
sujet: Décision (a) : fiche corrigée + banc 6/6 @361c6f4f88 ; tête phase 2 pour la preuve navigateur ; ÉCART : la clôture lit le LN jour par jour
refs: a/hotfix-ln-papier-2-1112@361c6f4f88
reponse-a: -
le: 2026-11-12T18:18:30.107Z
---

# RENDU · décision (a) dans la fiche + banc · a/hotfix-ln-papier-2-1112 @361c6f4f88

Commit neuf sur la branche de phase 2. @92499c14d7 n'est pas touché. Pas de code changé : la fiche et un banc seulement.

## Fiche (docs/schalter/ln-vorbereitet-nur-auf-wunsch.md)
- La phrase « La Prüfung du contenu reste un geste à part (S67) » est retirée.
- Elle est remplacée par le comportement exact :
  · le dépôt vaut acceptation : st « whatsapp », pruefer = qui dépose ; d'où « Geprüften LN ersetzen? » au 2e dépôt ;
  · clôture du mois : « LN fehlen » se lève ; un mois clos donne « keine Lohnwirkung », jamais un refus ; aucun montant de paie ne change ;
  · facture : « LN ok, RE fehlt ».

## Banc : src/__tests__/hotfix-ln-papier-2-1112/ln-papier-wirkung.test.jsx, 6/6
Le dépôt passe par le vrai hook de l'écran 07.
- ① lnb, master, chefin : st whatsapp, lnRecAkzeptiert vrai, pruefer = qui dépose.
- ② clôture : le point « LN fehlen » se lève pour le jour qui porte le rec.
- ③ mois clos (istGeschlossen espionné) : le dépôt passe, lohnMonatZu = le mois, « … geschlossen — keine Lohnwirkung ».
- ④ facture : needsLn faux, needsRe vrai.
Tous les bancs LN-papier : 63/63.

## ÉCART TROUVÉ (à trancher, pas corrigé)
La clôture du mois (abschluss/logic.js:157, lnOffen(lnState[clé du jour])) lit le LN JOUR PAR JOUR. Elle ne lit ni le haken du plan, ni la période du rec.
- Le dépôt écrit le rec sur la clé du 1er jour, avec tage et zeitraum, et pose le haken sur tous les jours.
- Mesuré sur une box de 3 jours (demo, 09.11-15.11.26|1, jours 1-3) : avant le dépôt, LN fehlen = 3 ; après, LN fehlen = 2. Pourtant l'écran 07 dit « liegt vor » partout et le haken est posé sur les 3 jours.
- Le banc ② épingle ce comportement réel. Si la clôture est corrigée, il rougit et se réécrit, DÉCLARÉ.
- Probablement aussi vrai pour tout LN posé par période (boxAkzeptieren). Je ne l'ai pas mesuré sur c502.
- Correction possible : la clôture lit la couverture comme l'écran 07 (deckenderLn ou haken). Elle est dans src/modules/abschluss, hors de ma zone. Ce serait au 36, avec un banc rouge → vert. Je peux la préparer si tu me la donnes.

