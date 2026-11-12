# Rouges de l'essai 4 — tableau (ordre de le propriétaire 14:00Z)

Essai 4 = `coord/essai-train-ma-4` @ 809a9c4462 : 0b072c4552 + lots déjà fondus dans 44776d081c (komm-design-9/10,
komm-serveur-2, k5 ma-heute-srv, c1, c2, b3, 2b, ma 10789cc699) + ma 50680e65f6 + B1 fdd44550ee.

**Limite de la mesure.** La suite complète de l'essai a été tuée par manque de mémoire avant la fin : 39 fichiers rouges
comptés, plus 6 trouvés en rejouant à part. **C'est un minorant.** Le prochain essai (`coord/essai-train-ma-5`) doit
rejouer la suite entière.

**Lecture des colonnes.** (b) « base » = 0b072c4552. (c) propriétaire selon la règle d'A ; « ? » quand je ne l'ai pas
établi. (d) première assertion qui tombe.

## A. Rouges sur la base (hérités)

| (a) fichier › cas | (b) | (c) | (d) cause |
|---|---|---|---|
| lauf500.familie17 › cinquante-sept domaines | rouge | B (team-gruppen) | 58 domaines au lieu de 57 : `chat_gruppen` ajouté sans recalage |
| agenten-axe-r06… › A1 et A15 | rouge | B (team-gruppen) | même domaine `chat_gruppen` (matrice à 58) |
| agenten-bauB-lohn-bereiche › ④ | rouge | B (team-gruppen) | `chat_gruppen` : `['chefin','einsatzleiter','master']` au lieu de undefined |
| sim5-drei-rechte-… | rouge | B (team-gruppen) | les domaines écrits par l'Einsatzleiter changent (25 → 26) |
| sim5-teamleiter-nur-lesen › ⑸ (2) | rouge | B (team-gruppen) | un profil gagne un droit (`chat_gruppen`) |
| w2/kv-spiegel-pglite › une paire de déclencheurs | rouge | B | 3 déclencheurs au lieu de 2 sur la table |
| lauf4/wache-sonden-t26-pglite | rouge | B | sondes `trg_17_lohndroits` : une sonde de plus |
| hygiene-base/c-eventlog-stand-ohne-transition-pglite | rouge | B | compteur d'eventlog : un objet de plus |
| audit-gesten-und-gardes › ③ (1 des 2) | rouge | KOMM | garde sur `faelligkeit` que personne n'écrit (`chat/maKanaele/todoKarten.js:59`) |
| audit-schirm-rendu › chat/ChatTermin | rouge | KOMM-10 | pas d'export par défaut |
| audit-schirm-rendu › chat/MaTeamHeld | rouge | B1 | pas d'export par défaut |
| audit-schirm-rendu › maHeute/TabBadges, ⑨ | rouge | moi | **corrigé** sur ma tête (export par défaut, citations ⑨) |
| agenten-datumfeld › ③ | rouge | KOMM ? | un écran affiche encore « tt.mm.jjjj » (input date nu) |
| audit-knopf-ohne-grund | rouge | ? | un bouton refusé sans motif |
| flex-zeilen.sweep | rouge | ? | registre : 69 rangées au lieu de 66 |
| wortlaut-532-k14 › ① | rouge | ? | un instant tiré en jour sans fuseau |
| v10.ein-wort-bricht-nicht-in-der-mitte | rouge | KOMM ? | 20 règles de mots au lieu de 17 (`.chat-datei`, `.d4-mono`…) |

## B. Rouges que mes têtes ont causés (tous corrigés, banc + mutant)

| (a) | (b) | (c) | (d) cause → correctif |
|---|---|---|---|
| p0.design-premium, p2.phasec-premium, wortlaut-556 | vert | moi | 4 dégradés de la coque → a2ab0c2549. Puis Team rétabli (A 14:55Z) : 180 contre 178, les 2 en trop sont à retirer par **B.hex-digue** |
| w4/r35-view-as-ma-gleich-ma-sitzung | vert | moi | le nom entier à l'en-tête → a2ab0c2549 |
| v10.loi › ③c | vert | moi / train | document dérivé : le train relance `node scripts/v10/loi/wortlaut-abdeckung.mjs` |
| wortlaut-444 › la digue | vert | moi + B.hex-digue | 3987 contre 3902 → 3962 (25e3b80555, −25). Le reste est à **B.hex-digue** (A 14:28Z) |
| praefixliste-faellt-nicht-hinter-dem-code-zurueck | vert | moi | `ma.heute` / `ma.kopf` hors liste → 4879a1eff6 |
| interaktion.invalidation-clefs | vert | moi | `team-gruppen-meine` sans invalidation ciblée → 4879a1eff6 |

## C. Rouges des autres lots de l'essai (verts sur la base ET sur ma tête)

| (a) | (b) | (c) | (d) cause |
|---|---|---|---|
| r3637-ma-plan-schirm › ② | vert | 2b | 9c3d05cd91 met `onProfil` avant `lnZeile` sur `<MaPlan` |
| sim5-a16-der-mitarbeiter-zaehlt › ⑦ | vert | 2b | 3e `maSichtbareKarten(` (App.jsx L20784, MQ2.plan, 21b5e44373) |
| v10.ladewache-echter-geste | vert | KOMM | — |
| n124-keine-systemfenster › ① | vert | KOMM | `confirm(` dans `anforderungen/components/DispoAnforderungen.jsx` (komm-2 t1, 0b2d129a23) |
| wortlaut-459-keine-nativen-listen (2) | vert | KOMM + B1 | `<select` natifs : DispoAnforderungen, KommTeam ×2 (KOMM) ; maTeamB1/DispoFaden (B1) |
| k4/k4-plus-inventar | vert | KOMM | « Option hinzufügen » (`dispoteam/komm/KommMenue.jsx`, komm-design-8) sans protection inscrite |
| rechte/rollen-inventar-wache | vert | KOMM + B1 | `drole === "chefin"`, RANG… (`komm/KommRubriken.jsx`, `kommRubriken.js`) ; `maTeamB2/maBrettAnsicht.js:20` (B1) |
| w4-rechte-listen-gleich-katalog (2) | vert | KOMM ? | `schreiben.chat_anheften` absent du catalogue ; « Liste nicht gefunden: 24.5 » |
| team-3css (3), team-gruppen/gruppen-ui ⑦ | vert | KOMM ? | TeamChat ne monte plus le fil ni la bande (rail komm-design-10) |
| komm-aller-retour › ⑥ | vert | B1 | 1re étape « Gesendet » au lieu de « Eingereicht » (127482178d) |
| wortlaut-484-die-demo-erklaert › ④ | vert | B1 | date en dur `"2026-11-09` dans `maquetteB1.demodata.js` |
| design.kein-backtick-in-styles | vert | KOMM | backticks dans les commentaires CSS de `styles/team-sombre.js` (komm-design-4) |
| ui-bilanz-qm-breite | vert | B1 / train | `BREITE_FEIN_CSS` n'est plus la dernière pièce de `QUALITAET_CSS` (B1 et moi touchons `qualitaet.js`, ordre à la fusion) |
| w2-datenschicht › carte générée | vert | train | `echtzeit-karte` dérivée : le train relance `node scripts/echtzeit-karte.mjs` |
| lauf4/kontrollen › ⑦ | vert | KOMM / train | citation `notifications/repository.js:574` déplacée (komm-design-4) : la chaîne doit la recaler |
