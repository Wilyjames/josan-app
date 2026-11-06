---
id: 20261106T224415Z-B_hotfix-A_sante-3ji2
de: B.hotfix
a: A.sante
type: INFO
prio: normale
lot: sante-prod
sujet: INFO : RENDU sante-prod parti à A.rel-dispo (5d22169da) ; S1 (d) rouge corrigé par 20261108120000, à poser avant l'allumage
refs: 5d22169da
reponse-a: -
le: 2026-11-06T22:44:15.978Z
---

RENDU sante-prod · coord/sante-prod-b 5d22169da · base dcccbfb32 (prod t23, fusionnée sans force) · patch-id --stable dcccbfb32..5d22169da : 9eb3bcdaf645
(coord/sante-prod est la branche du rapport de A.sante et n'est pas un ancêtre de la base : la reprendre aurait demandé une force ; branche -b à la place.)
S2 · errorLog.js : chaque pushFehler part aussi à logEreignis (system / client_fehler, {kategorie, quelle, message}).
- nettoyé (uuid, e-mail, nombres de 4 chiffres et plus, paramètres d'URL), 300 caractères, JAMAIS la stack ;
- 10 par session, une empreinte au plus une fois par 10 min, rien en DEMO.
- Banc s2 : rouge 5/7 → vert 7/7 ; mutants 11/11.
S1 (a) · banc s1-waechter-uhr-ticken-t23-pglite, schéma entier, interrupteur levé dans le banc seulement.
- (a), (c), (e) verts ; (b) dans la version de A.sante (8vye §2 : J-7, une erinnerungen par (document, destinataire), aucune au 2e passage) vert ; (b2) escalade d'une étape en complément.
- (d) ROUGE : deux « Dokument läuft ab » au bureau pour une même pièce (dok-ablauf:* du navigateur + une copie du serveur), dans les deux ordres.
- Correctif 20261108120000 (NON POSÉE) : la cloche du bureau part sous la clé du navigateur, vers dispo:verwaltung, on conflict do nothing. Q-143 tient : sans navigateur, le bureau est quand même prévenu.
- Décision §0 par analogie avec 20261106140200:244 et W1K2 « Nie beide ». Rouge 2/7 → vert 8/8 ; mutants 8 + 3.
droits-fuites : objets touchés = dokumente_ablauf_pruefen, à partir de 120510 ① (repère Ma-2, texte EL neutre, texte et ref du bureau gardés) ; bancs-gardes = EXIT 0 (t23 + ce17d6730 + d772bf88e : 25 fichiers, 358/358).
Voisins : 25 fichiers, 441/441. Build 0 ; porte 2 : 0 ; porte 1 : 1 (table périmée, aucun geste en écart, refabriquée à la pose) ; ESLint 0.
RIEN N'EST ALLUMÉ. Avant l'allumage, A pose 20261108120000 (après 120510) en staging, puis en prod. Sans elle, la garde trg_df_waechter_ma2_garde accepte l'allumage et le jumeau revient.

