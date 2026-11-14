# REPRISE — couloir a2-droits (M2.a2-droits) — 14.11.2026, écrite à 17:19Z
Faite à partir des lignes de travail/M4/plan/registre/TRAIN-40..43.txt. Les états sont vérifiés par git sur les candidats :
- train40-cand-v2-1114 @ea65521fc4 ;
- train41-cand-v2-1114 @de9ab99c9b.
Pour chaque item, la présence au candidat a été cherchée par marqueur de contenu (git grep).

## Items
| item · train | état | prochaine étape | rouges connus |
|---|---|---|---|
| P1 P04 · 40 (L-D7 v2, lohn.freigabe_brutto_lesen) | FAIT au candidat 40 @ea65521fc4 (de m4/t40-ld-P04-1114 @07f078f1b2 ; zurueck l.190 + kvEigen UK-01 en union ASM-40) | — | zurueck ③ venait de 433000 (épinglé, OK) |
| P1 P05 · 40 | FAIT au candidat 40 (de m4/t40-ld-P05-1114 @0519ec8548, entrée ETAT verlauf:austritt_satz_maske) | — | — |
| P1 P06 · 40 | FAIT au candidat 40 (de m4/t40-ld-P06v2-1114 @48a561f659 : fiche lohn-abschluss-journal-nur-anfuegen + ETAT). L'ancienne m4/t40-ld-P06-1114 @683d82f4e5 est REMPLACÉE, ne pas la prendre | — | — |
| P1 P07 · 40 | FAIT au candidat 40 (de m4/t40-ld-P07-1114 @03422e8e51, ancre conf2 antwort({tag:week.tag,name:) | — | — |
| P4 UK-01 · 40 (part kvEigen) | FAIT au candidat 40 (kvEigen.js l.38 state:unterkunft_probleme + w4-kv-eigen-adapter l.227/229) | — | — |
| correction P2 A3 (39) · 40, vollzugriff (TRAIN-40 l.57) | FAIT au candidat 40 : m4/t40-droits-1114 @8c50aedc34 dans ea65521fc4, relecture tierce CTRL OUI. m4/t40-vollzugriff-1114 @12f56a1883 est REDONDANTE, ignorée | — | — |
| P2 A6 · 41 (DROITS-LIB) | FAIT au candidat 41 (rechteMaSpalte.js ; de m4/t41-droits-1114) | — | — |
| P2 A8 · 41 (SQL + DROITS-LIB) | FAIT au candidat 41 (rechteKatalog.js:105 + chefin ; recapture e2 avec clause A8 : m4/t41-e2-a8-recapture-1114 @2ce86650c2, dans le 41 via f7b74b10ed) | — | e2-stammdaten : le 41 nu a eu 4 rouges avant la recapture (fait) |
| P2 A15 · 41 (DROITS-LIB) | non porté par cette fenêtre dans cette session : pas de commit de moi trouvé, à vérifier par la reprise | vérifier le porteur au registre | — |
| P2 C6 · 41 (jeton) | FAIT au candidat 41 (fiche auth-passwort-zehn + banc T-02 ; lignes App.jsx dans bus lignes/T41/C6.txt, posées par le porteur jeton) | — | — |
| P4 GF-11 · 41 (part client catalogue) | FAIT au candidat 41 @de9ab99c9b (de m4/t41-reparatur-katalog-1114 @d9ab1b3156 : entrée + NACH_W4/SERVER_VORHANDEN + clause e2 GF-11, +749) | — | — |
| P4 KS-12 · 41 (C5, geld.js) | PAS COMMENCÉ (quatre yeux seulement ; l'écrivain est M5 chef-serveur-2) | relire dès que M5 rend | — |
| P1 P47 · 42 (Teamleiter paie, LD) | RENDU : lignes roles.js l.570 v2 dans bus travail/M4/lignes/T42/P47.txt (lecteur SCHALTER_KARTE "lohn:teamleiter_lesen") ; code m4/t42-droits-1114 | pose par le porteur jeton (roles.js) | v1 masquait les vues en prod (corrigé en v2) |
| P1 P48 · 42 (GF dans le droit Urlaub, LD) | RENDU @m4/t42-droits-p48-1114@ad2f158a84 (sommet c69231f4d5 avec la recapture e2), sur 9982329b92 | POSÉ au 42 @30d8f7acd0 (OUI SOCLE 18:04Z, 52/52) | — |
| P2 A12 · 42 (jeton) | RETIRÉ : bus lignes/T42/A12.txt dit « RETIRÉ — NE PAS POSER » (m4/t42-droits-1114 @fc7e71c1b4) | — | — |
| P2 A18 · 42 | A18 : remplacé par P52(2) au 41 (VERLAUF), décision M4 16:33Z. Mon 2eb7146154 (variante B, écrit avant la décision) est entré au 42 par le squash f37b0824cd ; ASM-41-42 le remplace à la cascade 41 → 42 | RIEN à poser | — |
| P2 A22 · 42 (motif 23505, part client) | RENDU : m4/t42-droits-1114 @0804b25aff (fehlerKlartext.js : VORAB G38 + hint akte_hat_konto) | assemblage du 42 | — |
| P2 B14 · 42 → VW-04 · 41 (M4 17:32Z, 17:42Z, décision (b) 17:52Z DECISIONS @577ea7a15) | RENDU @m4/t41-vw04-maske-1114@21791cbf0d : masque client (nom du prüfer, notes) sous la clé AUS personal:medizin_dokument_maske, SANS entrée catalogue (décision (b)). m4/t41-vw04-maske-v2-1114 @4c353e2e69 est REMPLACÉE par (b), à ignorer (pas de force-push). Les 2 commits locaux catalogue + recapture e2 sont jetés, rien de poussé n'est réécrit. Part serveur couverte par 20261106120500. Au 42, B14 côté client se ferme par la preuve « couvert par VW-04 » | relecture SOCLE puis ASM au 41 | sim5-t6u ⑨ (épingle unterkunft/repository.js) existait déjà, pas moi |
| P3 P94 · 42 (part catalogue client) | RENDU @m4/t42-droits-p48-1114@fae223cdbe (sommet c69231f4d5, recapture e2 commune +1433) | POSÉ au 42 @30d8f7acd0 (OUI SOCLE 18:04Z) ; le lecteur sakraAendern.js (C-LN) n'est pas encore dans la tête | — |

## Branches (git ls-remote origin, 17:19Z)
- m4/t39-rollen-1114 158a2eebc2
- m4/t40-ld-P04-1114 07f078f1b2
- m4/t40-ld-P05-1114 0519ec8548
- m4/t40-ld-P06-1114 683d82f4e5 (remplacée)
- m4/t40-ld-P06v2-1114 48a561f659
- m4/t40-ld-P07-1114 03422e8e51
- m4/t40-droits-1114 8c50aedc34
- m4/t40-vollzugriff-1114 12f56a1883 (redondante)
- m4/t41-droits-1114 638b68a7ad (porte aussi la fixture e2 A8 sans clause ; 2ce86650c2 la remplace)
- m4/t41-e2-a8-recapture-1114 2ce86650c2
- m4/t41-reparatur-katalog-1114 d9ab1b3156
- m4/t42-droits-1114 0804b25aff

## Relectures (quatre yeux), faites par cette fenêtre — fiches dans bus travail/M2.a2-droits/
- porte-escalier (PERF) : v1 À REVOIR (3 trous) ; v2 @1667b3d8b4 ACCEPTÉE. Fiche RELECTURE-porte-escalier.md.
- P49 (433315, paie) : v3 REFUSÉE (le renommage de la clé contournait trg_17) ; v4 @89d92b94da ACCEPTÉE. Fiche RELECTURE-P49v3-433315.md. paiea39-r fait le quatrième œil.
- P76 unterschrift.js @ceea07c9c5 : OUI, avec 3 remarques transmises à M3.lnp3. Fiche RELECTURE-P76-unterschrift.md.
- P94 sakraAendern.js @a13287cd65 : NON en l'état (1 rouge neuf, le catalogue ; il se lève avec l'entrée P94 ci-dessus). Point ② « sans drole → kein_recht » envoyé à M3 par M4, à faire avant l'allumage. Fiche RELECTURE-P94-sakraAendern.md.
- Plus tôt : E3 v2 (433660), 432970 v3, 432590, H7, 433735, A16 (433610/433615), P101 (433745), D8, src/lib de M3 (P18, P27, P49-client, plan-a). Toutes rendues.
- Attendue : KS-12 (geld.js, M5 chef-serveur-2).
- Relecture tierce de MES livraisons : vollzugriff faite par CTRL (OUI) ; les autres passent par CTRL à la réception.

## Décisions appliquées
- M4 : A8 voulu, recapture e2 avec une clause nommée, 0 assertion retirée.
- M4 : correction de P2 A3 au 40 (vollzugriff).
- CTRL 17:11Z : d9ab1b3156 accepté tel quel, avec e2.
- CTRL 17:17Z : l'entrée P94 et P48 se posent au 42, ensemble, avec UNE recapture e2.
- La GF n'a le droit Urlaub (P48) que sous l'interrupteur de B5 (lohn:urlaub_kuerzung_entscheidung = "an"), comme 433790.

## Pièges du couloir
- **rechteKatalog.js.** Tout droit ajouté ici bouge trois bancs :
  - w4-rechte-listen-gleich-katalog : la liste de repli de chaque rechtOderStandard doit être égale au standard ;
  - w4-rechte-einheit : un droit sans migration est rouge, et ce banc ne s'assouplit pas, donc on pose sur le train qui a la migration ;
  - c15-e21 : SERVER_GEPRUEFT doit contenir exactement les droits que le serveur juge.
  Il faut aussi tenir à jour rechte-saat.mjs (NACH_W4, et SERVER_VORHANDEN seulement s'il y a un semis).
- **e2-stammdaten (t36).** La fixture est un sha et une longueur des 4 rendus master. Toute ligne neuve de l'éditeur de droits la change (A8 +18, GF-11 +749, P48 +714, P94 +855).
  - Recapturer avec T36_FIXTURE=schreiben sur la BONNE base, celle de l'assemblage. La base e0744362ca seule avait déjà +2090, sans rapport.
  - Ajouter une clause nommée, et vérifier par un mutant.
- **Standards conditionnels.** Le modèle est sonderStandard (fin de rechteKatalog.js), avec un lecteur schalterKarte.schalterAn qui retombe sur AUS si le lecteur jette.
- **Interdits :** jamais hatRecht ou rechtOderStandard sans profil (règle A2-droits-01) ; aucun droit retiré sans interrupteur AUS.
- **Fichiers à jeton** (App.jsx, styles.js, roles.js, backup.js) : seulement des lignes REMPLACÉES, dans bus lignes/T4x/.
- **Bancs :** toujours sous le piège v2, avec une liste filtrée par filtre-transitif --propres. Jamais vitest avec une liste vide.
- **Fusions d'essai :** une fusion normale, jamais -X theirs (cela a déjà écrasé des lignes d'A.mig).

## FINAL 18:06Z (GEL a2-droits, M4 18:03Z)
**Branches d'origin (git ls-remote, 18:05Z)** — toutes égales au local, git status propre partout (dépôt et worktrees) :
- m2/a2-droits-a8-1114@332ede1036 · m2/a2-droits-d4-39-1113@c7f7bbaece · m2/a2-droits-d6-1113@891df8c8d3 · m2/a2-droits-d6app-1114@ede743d3c6 · a/d8-1114@0c43792ded
- m4/t39-rollen-1114@158a2eebc2
- m4/t40-ld-P04-1114@07f078f1b2 · m4/t40-ld-P05-1114@0519ec8548 · m4/t40-ld-P06v2-1114@48a561f659 · m4/t40-ld-P07-1114@03422e8e51 · m4/t40-droits-1114@8c50aedc34 · m4/t40-vollzugriff-1114@12f56a1883
- m4/t41-droits-1114@638b68a7ad · m4/t41-e2-a8-recapture-1114@2ce86650c2 · m4/t41-reparatur-katalog-1114@d9ab1b3156 · **m4/t41-vw04-maske-1114@21791cbf0d (= la livraison VW-04)**
- m4/t42-droits-1114@0804b25aff · m4/t42-droits-p48-1114@c69231f4d5 (POSÉE au 42 @30d8f7acd0, OUI SOCLE 18:04Z)
- REMPLACÉES, à ne pas prendre ni réécrire : m4/t40-ld-P06-1114@683d82f4e5 (→ P06v2) ; m4/t41-vw04-maske-v2-1114@4c353e2e69 (contient l'entrée catalogue personal.gesundheit_lesen refusée par la décision (b) 17:52Z, DECISIONS @577ea7a15).
- Aucune branche v3 : demandée puis annulée par CTRL 17:57Z, jamais poussée.

**Geste en cours et point d'arrêt** : aucun geste ouvert. Dernier geste fini : r33-qm-sieht-keine-untersuchungsart sur VW-04 v1 @21791cbf0d = 6/6 (avec vw04 18/18), tentatives sortantes : 0.

**Prochaine étape** :
1. VW-04 v1 @21791cbf0d : verdict SOCLE puis ASM au 41. Rappel : personal.gesundheit_lesen N'ENTRE PAS au catalogue client (aucune clé) ; le repli liestGesundheit est master/chefin/verwaltung. Au 42, B14 côté client se ferme par la preuve « couvert par VW-04 ».
2. P94 client (lecteur sakraAendern.js) : après le passage « sans drole → kein_recht » de M3 @608dcaaa49 ; le catalogue P94 est déjà posé au 42. Relire @a13287cd65 rebasé : le rouge catalogue doit se lever.
3. KS-12 : relecture quatre yeux de la part de M5 chef-serveur-2, quand elle arrive.

**Messages reçus non traités** : aucun.

**Attentes** : SOCLE (verdict VW-04 v1) ; M3 (kein_recht @608dcaaa49 → P94 client) ; M5 chef-serveur-2 (part KS-12).

**Outils locaux** : copiés sous travail/M4/outils-a2-droits/ (bancs à blanc, patches, piege/ avec lanceur-sur.sh, filtre-transitif.mjs, proxy-piege.mjs).
