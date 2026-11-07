# PREUVE-anc2-T1 — coord/l4-anc2-t24 f58844754 (première relecture)

C.rel-anc1, 07.11.2026. RENDU 20261107T093513Z-B_anc2-C_rel-anc1-6inv. Base 39f14f7cc + fusion coord/hotfix-accueil a9295e063 (consigne A ; a9295e063 = tête de hotfix-accueil, vérifié).

## VERDICT : ACCEPTÉ (f58844754). 0 bloquant, 0 majeur ; 2 mineurs.

## Identité, périmètre, invariants
- patch-id 39f14f7cc..tête d935c796d1a8… et net a9295e063..tête 2eab07c4e072… : conformes.
- Diff net sur a9295e063 : App.jsx (22 lignes, 0 ajoutée / 0 retirée), banc anc2-k16-identite, 3 tables du lecteur, TABLEAU/ANC2.md. Rien d'autre.
- Invariants : App.jsx 22520 ; roles.js 1901 ; styles.js 21440 (roles/styles non touchés par le lot).

## Portes (tête)
leser --pruefen 0, kontrolle 0, v3 0 ; k7 : 1 comme à la base, fautes 10 → 7 (retirées : statistiker-finanzen-rechnung, mitarbeiter-unterkunft, unterkunft-msgs ; aucune neuve) ; refus-motif-leer 0 ; eslint App.jsx + banc 0 ; build 0 ; liens --controle 1 (table fabriquée périmée, base 0 : même statut accepté que pour ANC1/ANC3).
Bancs : anc2-k16-identite, anc-decision-a-racines, anc-train20-citations, beiseite-verweigert-ui-angebot, agenten-konf2-S21, agenten-szenario-s21 = 6 fichiers, 126 essais, 0 rouge (les trois qui épinglent 19374 sont verts : l'échange 19374→19303 tient).

## Re-signatures (sonde sondes/resign-contre-src-anc2.mjs, base a9295e063)
21 décisions (K7 3, KONTROLLE 3, V3 15), toutes avec leur ancre réelle dans App.jsx (6436, 11164, 13817, 15291-15314, 15380, 15635, 15690, 15701, 15863, 15898, 17445, 19303, 19350, 20162). mitarbeiter-neue-version non posé, non re-signé (surface hors App.jsx, motif juste).

## Mutants (6) — banc / kontrolle / v3
S1 cockpit sans data-id 1/0/0 ; S2 retirer master-einladen 1/0/1 ; S3 whatsapp monat→woche 1/0/0 ; S4 bedarf data-id bi→0 1/0/0 ; S5 unterkunft-msgs remis en conditionnel 1/1/0 (confirme la décision 1 du lot : la forme conditionnelle faisait résoudre la racine « unterkunft ») ; S6 retirer mitarbeiter-unterkunft 1/0/0. **6/6 tués.**

## Fusions d'essai
anc1, anc3, 10 coord/*-t25, l4-k4/k12/k2/cet : propres. hotfix-schicht-mi5-t25 et ma-erreichbarkeit-t25 : conflit planSenden.js, HÉRITÉ de hotfix-accueil a9295e063 (même conflit sur a9295e063 seul), aucun fichier du lot. Arbre ANC1+ANC2+ANC3 fusionné : leser kontrolle 0, v3 0 ; bancs k16 anc1+anc2+anc3 83/83.

## Mineurs
- m-1 : identités positionnelles (data-id={bi}, {bi+":"+mi}, {r.wi+"_"+r.bi}) : c'est la convention de la maison (kasten.duplizieren data-id={bi} à la base), mais un index n'est pas stable si l'ordre des Kästen change ; à garder en tête pour le Drehbuch.
- m-2 : conflits planSenden.js hérités de la fusion hotfix-accueil : le train doit prendre hotfix-accueil d'abord (hors lot).
