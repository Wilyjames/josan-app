---
name: un-format-qui-ne-colle-pas-se-lit-comme-une-absence
description: "Trois faux rouges de la même forme : la date sur deux chiffres contre quatre, l'espace insécable d'eur(), la pastille en capitales — un format qui ne colle pas se lit comme un fait qui manque"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: ac1b5fb5-4b85-4cfd-b983-3a701b91bea9
  modified: 2026-09-13T17:23:42.397Z
---

Trois défauts trouvés le 12.09.2026 dans la même soirée, tous de la même forme : **la sonde cherche une écriture que l'app n'emploie pas, ne la trouve pas, et conclut que le FAIT est absent.**

1. **La date.** Les recettes cherchaient « 26.09.**26** » ; `tsLabel` (lib/format.js:16) écrit « 26.09.**2026** », `year: "numeric"`. `parTag` valait donc zéro sur toutes les cartes, toujours. Le 11.09, cette mesure a été lue comme « l'onglet Belege ne porte pas la date de la Schicht », et un repli par MONTANT fut ajouté pour compenser une absence qui n'existait pas. Quand deux Belege du même homme portent le même montant, ce repli ne tranche pas non plus : BLOCKED « le Beleg n'est peut-être pas encore déposé », pour deux Belege déposés et relus PASS deux jours plus tôt. Le calcul vivait en **quatre copies**, toutes fausses de la même façon. Piège annexe : `tsLabel` n'écrit AUCUNE date quand elle est celle du jour — il ne rend que l'heure.

2. **Le montant.** `eur(250)` rend « 250,00 » + U+00A0 + « € » ; le texte de l'écran passe par `\s+`, qui écrase l'insécable en espace ordinaire. `includes` rend faux sur deux chaînes identiques à l'œil. Le comparateur `hatBetrag` existe justement pour ça et accepte les trois espaces (32, 160, 8239).

3. **La pastille.** `.kf-chip` est mis en CAPITALES par CSS et préfixé d'un « ✓ » ; comparer à « Abgezogen » sans le drapeau `i` rendait faux sur « ✓ ABGEZOGEN ».

4. **La clé anon, 13.09.2026 au soir — et celle-là a failli faire redéployer la production.** Deux fenêtres ont conclu « le paquet servi ne contient ni hôte Supabase ni clé, l'app est morte » sur un contrôle qui cherchait `/eyJ[A-Za-z0-9_-]{20,}/` dans `index-*.js`. Deux erreurs superposées : les valeurs vivent dans `supabase-*.js` (le paquet fait 120 fichiers), et **les clés de cette maison commencent par `sb_p…`, 46 caractères** — format publiable récent, pas un JWT, donc jamais d'`eyJ`. Ce contrôle rendra « clé absente » sur un paquet parfaitement sain, toujours. Ce qui a tranché : la même mesure passée sur un build dont on SAIT qu'il marchait (AmdIjOH3, deux sondes s'y étaient connectées) rendait exactement le même « 0 hôte, pas de clé ». **Une mesure qui donne le même résultat sur un malade et sur un bien portant ne diagnostique rien.** Le bon contrôle cherche la VALEUR lue dans `.env`, dans tout `dist/assets`, et ne l'imprime jamais.

**Why:** chaque fois, l'app avait raison et le verdict l'accusait. Et le pire n'est pas le rouge : c'est le CONTOURNEMENT qu'on ajoute ensuite pour compenser une absence imaginaire, qui survit des jours et masque la vraie cause.

**How to apply:** avant de conclure qu'un fait manque à l'écran, **imprimer le texte brut** et comparer les codes de caractères — pas les chaînes à l'œil. Un discriminant déclaré « absent de l'écran » mérite d'être vérifié dans le rendu réel avant qu'on lui invente un remplaçant. Et un calcul de format ne se recopie jamais : il vit dans le module commun, avec son banc. Bancs : `v10.das-datum-stand-auf-der-karte.test.js`, `v10.ein-betrag-vergleicht-sich-nie-mit-includes.test.js`, `v10.eine-plakette-traegt-grossbuchstaben.test.js`. Voir [[sonde-ecran-montants-casse]], [[un-verdict-ne-parle-pas-au-nom-de-l-app]].
