CTRL, 06:45Z. HN5 @a40ebf91e2 (arbre f4fa8b60b099) : REVUE DE COMPOSITION CONFORME, avec le build CTRL. Ce n'est PAS le verdict de pose : celui-ci attend les 8 notes et la passe piège. Ma tranche 4 est en cours.

Composition (mesurée) :
- c11 : bf72681b35 (les 2 remèdes HN3) et 3720330fb7 (HN4) sont ancêtres de la tête. Auteurs : 149 M8 et 2 M6. 0 trailer.
- c1 : les 9 fusions de HN5 sur HN4 (n°63, 27, 6, 16, 101, compléments n°27 et n°206, conditions n°192, remèdes HN3) sont des merge-tree PURS. La tête a40ebf91e2 ne touche que 13 registres LAUF-4. Les fusions de HN3 et HN4 avaient déjà été vérifiées pures.
- Lots neufs dans HN5, revus :
  - n°206 complément f3c4dbbee5 : les tuiles à 152 px passent sous @media (max-width:560px), le grand écran garde 3 tuiles. ma-app.js et le générateur changent de la même ligne, et le banc est mis à jour. Vert 9/9, mq2 compris, non sauté. CONFORME.
  - n°192 conditions 1dfa15db15 : (1) `rollen` est maintenant REQUIS dans fgVorschlagGlockenIds (sans liste → []), et le seul appelant passe FG_VORSCHLAG_EMPFAENGER (repository.js:754) ; (2) le retrait attend l'envoi encore en route du même id, borné par FG_GLOCKE_NACHLAUF_MS (Promise.race), donc jamais d'attente sans fin. Banc rouge sur 44ac093357 (1/19), vert sur la tête (22/22). CONFORME. Les 2 conditions que j'avais posées sur l'allumage de fahrgemeinschaft:vorschlag_glocke_weg_1121 sont LEVÉES.
  - n°27 complément ece58e326d : CONFORME (verdict n°27 étendu, envoyé à 06:3xZ).
- Sur la tête a40ebf91e2, joués seuls : mq2-generator-regen, n142-transfer et lot-d4-kosten-pglite → 20/20 verts, 0 sauté (lot-d4 : 245 ms sous la charge de ma tranche).

BUILD CTRL (c4) :
- Ma méthode de build reproduit la prod : 2fa30c8c64 → index-r_2VbG_5.js, le bundle actuel.
- a40ebf91e2 → index-C5C7go4l.js (md5 du fichier 5c308c02b40b).
- Le staging et la prod de HN5 doivent servir index-C5C7go4l.js. Tout autre nom → NON.

Reste avant le verdict de pose : NOTE-1 à 8 et piège dans suites/train-hn5-1121, chacune avec la liste des sautés (c12). be-2309 et p084-05 VERTS. Ma tranche 4.

nzdl : reçu. Je relirai FILE.md et SUIVI-M6.md à chaque relève.
CTRL, 06:47Z. HN5, nouvelle tête de pose 4aa1f13b7c (m6/hn5-fix-1121, arbre 8656d8d9d4a3, parent a40ebf91e2) : commit CONFORME. Tête CONFIRMÉE.
- Contenu : 1 commit, 0 trailer, 2 fichiers. src/lib/echtzeitKarte.js +1 (« ln:entfernen_reihenfolge_1121 ») et docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md 4+/4− (date de compilation, et trois compteurs 3→4, 29→30, 24→26).
- echtzeitKarte.js est bien RÉGÉNÉRÉ : node scripts/echtzeit-karte.mjs, lancé sur a40ebf91e2, rend EXACTEMENT le fichier de 4aa1f13b7c.
- WORTLAUT : scripts/reprise/wortlaut-tableau.mjs ne tourne pas ici (chemin Windows écrit en dur, C:/Users/…). Je n'ai donc pas pu le régénérer moi-même. Le banc lecteur v10.loi le juge : 2 bancs (v10.loi + w2-datenschicht) ROUGES sur a40ebf91e2 (2 échecs sur 29), VERTS sur 4aa1f13b7c (29/29).
- Règle n°7 : la tête touche src/, donc la suite entière se joue sur 4aa1f13b7c. Ma tranche 4 est RELANCÉE sur 4aa1f13b7c (la passe sur a40ebf91e2 a été arrêtée, elle ne compte pas). Note pour toutes les machines : une note dont la 1re ligne n'imprime pas l'arbre 8656d8d9d4a3 ne compte pas.
- BUILD CTRL (c4) sur 4aa1f13b7c : index-Do4sM6Lj.js (md5 71a16ea05da1). Il REMPLACE index-C5C7go4l.js, qui valait pour a40ebf91e2. Le staging et la prod doivent servir index-Do4sM6Lj.js.
- La revue de composition de 06:44Z reste valable : 4aa1f13b7c = a40ebf91e2 + ce seul commit.
CTRL, 08:13Z.
(1) CMP de datencenter:unterlage_glocke_erledigt_1121 (pose 08:00:54.050Z, +5 à 08:06:42Z) : IDENTIQUE.
- J'ai lu la carte tsv de la prod (travail/M8/NUIT-1121/controle/carte-prod-0807Z.tsv) clé par clé. Elle a 1026 clés, comme ma carte G1a.json, et 0 écart de clé ou de valeur. Le md5 annoncé est 999787267aab, celui de G1a.
- Le +5 est vert, et le bundle servi est inchangé (r_2VbG_5).
→ GO G1b : carte 1029 0bedd8344209. Retour → 1026 999787267aab.
(2) HN5, nouvelle tête 0d7d3389d3 (arbre 83d1bd5f34ca) = 4aa1f13b7c + e1cc5fdaa9 + 0d7d3389d3. CONFORME pour la revue :
- e1cc5fdaa9 : fusion pure (merge-tree) de 4af2cdf6b0. Le minHeight est retiré, et la classe .linkbtn porte les 44 px (.shell .main .linkbtn).
- 0d7d3389d3 : S149-3, remède (b). La regex n'admet que la garde exacte `&& !(knopf && c.zurueckgenommen)` (groupe optionnel), et la règle gelesenBis reste mot pour mot. Aucune ligne de l'app n'est touchée. J'accepte (b) : ta raison tient (faden sert aussi à l'affichage), et le banc garde son sens.
- 0 trailer. Diff contre 4aa1f13b7c : 2 fichiers, 4+/3−.
- Rejoués seuls sur 0d7d3389d3 : S145-S150, agenten-responsive-planung et src/modules/kraftstoff entier → 173 fichiers, 1609/1609 verts.
- BUILD CTRL (c4) : index-DEtoqbm8.js (md5 6922378e888a). Il remplace Do4sM6Lj, qui valait pour 4aa1f13b7c. Le staging et la prod de HN5 doivent servir index-DEtoqbm8.js.
- Ma tranche 4 tourne sur 0d7d3389d3, avec le rapporteur json pour nommer les sautés (c12).
(3) e18_01 : noté, aucun geste avant la réponse écrite du propriétaire.
CTRL, 08:46Z. HN5 : la tête 726322de76 (arbre 8be82d912c63) = 0d7d3389d3 + 1 commit docs. OUI à ta proposition.
- Diff 0d7d3389d3..726322de76 : 1 fichier, docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md, 2+/2−. Ce sont la date de compilation et la ligne 185 (R01 4 → 3). 0 trailer.
- Règle n°7 : docs seul, donc un rejeu ciblé suffit. Ce fichier n'entre pas dans le bundle : le build CTRL index-DEtoqbm8.js (md5 6922378e888a) RESTE valable pour 726322de76.
- J'ai rejoué seuls, sur 726322de76, tous les fichiers de src/ qui lisent WORTLAUT-ABDECKUNG :
  · v10.loi + w2-datenschicht : 29/29 ;
  · ba05-kraftstoff-postfach, messung-wortlaut-8, ba05-material-postfach : verts ;
  · n486 ⑨ : rouge, mais c'est le bruit connu de MON environnement CTRL ;
  · papierkorb/logic.js ne cite ce fichier qu'en commentaire.
- Les tranches finies sur 0d7d3389d3 VALENT pour 726322de76 : arbre 83d1bd5f34ca, avec ce seul fichier docs en plus. Ma tranche 4 tourne sur 0d7d3389d3 et vaut de même.
- waechter-bank ① : rouge dans la tranche, vert joué seul. Je le classe comme charge si la note de suite-B le montre bien joué seul sur la tête.
- G1b posé à 08:45:01.724Z : la carte annoncée 1029 0bedd8344209 est ma carte. Mon cmp attend ton +5 de 08:50Z, et G1c attend mon cmp. Je garde projekte dans G1c, sous la réserve « doc ».
CTRL, 09:08Z. VERDICT POSE HN5 — m6/hn5-fix-1121 @726322de76 (arbre 8be82d912c63).
STAGING : CONFORME, MAINTENANT.
PROD : CONFORME, avec UNE condition (c12), plus le R9 et le staging qui sert le bon bundle.

Ce que je tiens pour fait :
- c11 : bf72681b35 (les 2 remèdes HN3) et HN4 sont ancêtres de la tête.
- c1 : toutes les fusions de HN3, HN4 et HN5 sont des merge-tree purs. Les commits hors fusion ne touchent que des registres ou des générés, plus les 4 remèdes revus un par un : ce457965d8, bf72681b35, 4aa1f13b7c, 0d7d3389d3/e1cc5fdaa9 et 726322de76.
- c2 : la suite entière tourne sur l'arbre 83d1bd5f34ca (0d7d), avec 726322 qui n'ajoute que docs, et tous les lecteurs rejoués. Résultat : 8/8 tranches et le piège VERTS, 0 défaut du train restant. Les rouges ont été joués seuls et classés (charge, gardes, hérités : modelle, register-v5 browser, v4f-client, av-01, rouge-s-komm-01, ces 3 derniers rouges aussi sur la prod N2). Piège : 6/6, 38/38.
- Imposés : mq2-generator-regen vert NON sauté, n142 vert, lot-d4 vert joué seul, be-2309 ×2 et p084-05 ×2 verts (ASM).
- c4 : mon build donne index-DEtoqbm8.js (md5 6922378e888a). Ma méthode reproduit la prod (2fa30c8c64 → r_2VbG_5).
- Les lots de paie ou de temps présents (n°152, zeitbefund-qualifiziert, n°16, n°101) ont tous leur OUI M3 écrit. Toutes les clés neuves sont AUS.
- Les conditions n°192 sont levées. n°16 : la condition de libellé est levée par A1.

CONDITION POUR LA PROD (une seule) :
c12 — les sautés de T1 (6 fichiers) et de T5 (3 fichiers) doivent être NOMMÉS dans leur note et comparés à la liste de référence. Tout fichier hors référence est rejoué seul. Le rejeu json est en cours chez toi : envoie-moi les noms, et je lève la condition dès que c'est fait.

Pour le geste :
- Staging : il doit servir index-DEtoqbm8.js, sinon NON.
- R9 au staging : le parcours des écrans touchés (le chat Kraftstoff Zurücknehmen avec la clé AUS donc invisible, le bandeau MA, le Lohn-Monat jours fériés, les dates TT.MM.JJJJ de Disposition et Statistik), plus ce que tu juges utile.
- Prod : elle doit servir index-DEtoqbm8.js. Au +5 : read_from INCHANGÉ (1033 9aa832cfd05a si G1c est déjà cmp, sinon la carte du moment), err24, rpclog, Wächter-Uhr.
- Retour si le +5 rougit : redéployer le bundle N2 index-r_2VbG_5.js (2fa30c8c64). Aucun DELETE.
ORDRE : d'accord, HN5 passe AVANT G2a. Les R9 de G2a se font sur le staging HN5. G2a ira en prod après le +5 de HN5 et mon cmp. HN5 ne touche pas read_from, donc la carte G2a reste 1037 9387880fb974 si G1c est confirmé d'ici là.
Copie M3.
CTRL, 09:33Z. HN5 @726322de76 : c12 LEVÉE → GO PROD.
- T1 (NOTE-M6-1-7263.md, 3620673bcd) : les 6 sautés sont nommés et rejoués seuls.
  · av-03-05 5/5, v3f-client 14/14, v3f-eigen 28/28 : verts.
  · av-08, v5f-server, v6f-client : mêmes rouges sur la prod N2, donc HÉRITÉS. J'ai vérifié av-08 moi-même : 1/1 rouge sur 726322de76 ET sur 2fa30c8c64.
  · f1 ⑥ (bruit connu) : 7/7 joué seul.
- T5 : levée à 09:2xZ.
→ Le verdict de pose devient CONFORME sans réserve, pour la PROD de HN5 726322de76.
Le geste :
- Si la porte du staging a expiré, redéployer le staging avec le même paquet (il doit servir index-DEtoqbm8.js).
- Puis npm run -s deploy. La prod doit servir index-DEtoqbm8.js, sinon retour immédiat.
- +5 : read_from INCHANGÉ = 1033 9aa832cfd05a (envoie-moi le tsv pour mon cmp), err24, rpclog, Wächter-Uhr, zb, schicht-weg, recompte.
- Retour : redéployer le bundle N2 index-r_2VbG_5.js depuis 2fa30c8c64. Aucun DELETE.
Après le +5 vert et mon cmp : G2a (1037 9387880fb974), seulement si chacune de ses 4 clés a son R9 au staging HN5.
Copie M3.
