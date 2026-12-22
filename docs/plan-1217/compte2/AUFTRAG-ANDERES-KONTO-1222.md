# Travail pour l'autre compte du Chef (« Compte 4 »), 22.12.2026 — COORD2
Ordre du Chef : tout le concept (V1, V2, Planspiel) dans la VILLE ACTUELLE du Planspiel, en parallèle au maximum. Une fenêtre par paquet, en Opus 5.6.

## À lire d'abord (branche `reprise/plan-1217`)
1. `docs/plan-1217/compte2/CONTRAT-PLAN-1222.md` : les encadrés en tête (ordres du Chef) priment.
2. `CONTRAT-INNEN-1222.md`, `ABNAHME-PLAN-1222.md`, `ABNAHME-V1-V2-1222.md`, `ZUTEILUNG-LUECKEN-1222.md` (même dossier).
3. Concepts : `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` (V1), `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` (V2), `docs/planspiel-1215/konzept/1-KONZEPT.md`. Ils disent ce qu'il faut ; l'état actuel se lit dans le code du jour (117 signaux, plus de 700 Abläufe).

## Les paquets (au compte 4 SEUL à partir de maintenant)
| N° | Paquet | Lignes | Branche |
|---|---|---|---|
| K1 | Ce que le Zwilling fait dans chaque module, dans la ville : Planung et Terrain (V1 ch. 6) | 9.1 | c4/ville-module-planung-1222 |
| K2 | Idem : Abläufe, LN, Projekte, Geld | 9.1 | c4/ville-module-ln-geld-1222 |
| K3 | Idem : Ressourcen, Verwaltung, Kommunikation | 9.1 | c4/ville-module-ressourcen-1222 |
| K4 | Uploads, Belege, Fotos, documents d'aujourd'hui, du téléphone au bureau, avec leur état, dans les bâtiments | H.4 | c4/ville-uploads-1222 |
| K5 | Passation et retour du titulaire ; une responsabilité par résultat ; reprise d'une opération partielle | G.12, G.16, V2 11.1, 14.4, 14.6, 14.7 | c4/ville-passation-1222 |
| K6 | Propagation en direct : brancher `src/modules/v2/propagation` (17 événements) dans la ville, un seul dossier par incident | M.3, G.5, G.13, 5.6 | c4/ville-propagation-1222 |
| K7 | Autopilote évolué : ce qu'il a fait, pourquoi, résultat, historique, montée de niveau proposée | M.9, 3.8, 3.9 | c4/ville-autopilot-1222 |
| K8 | L'employé et le Sakra : leur propre chaîne et une seule prochaine action | G.7, 2B.2, V2 10.5 | c4/ville-terrain-1222 |
| K9 | La vérité des chiffres : heures distinctes (jamais comptées deux fois), en attente ≠ en retard, fiabilité de la source | V2 5.2, 5.3, 6.2 à 6.7, 13.3 | c4/ville-chiffres-1222 |
| K10 | Les quatre décisions (accepter un marché, tenir le service…), l'équipe entière, degré de certitude (le justificatif remis à la Disposition est déjà fait par C2-KONZEPT-RECHTE : ne pas le reprendre) | V2 1.2, 7.3 à 7.6, 7.9, G.8, G.9 | c4/ville-entscheidungen-1222 |
| K11 | Options qui expirent, règles de notification, nouvel accord quand quelque chose change | V2 8.4, 12.3, 14.3, 16.8, G.15 | c4/ville-fristen-1222 |
| K12 | Quatre modes de l'écran Zwilling et poste de direction, retrouvés dans la ville | V2 10.1 à 10.4, 10.7 | c4/ville-modi-1222 |

## Comment
- Base : `reprise/c2-hotfix-h92-1221`. La ville actuelle est complétée ; rien n'est retiré ni remplacé.
- Code neuf : `src/modules/planspiel1215/host/plan1222/<paquet>/` avec `teil.js` exportant `montieren(app)` ; réutiliser d'abord les moteurs existants (`src/modules/v2/`, `src/modules/zwillingRegler/`).
- Une clé par paquet, `planspiel:<paquet>_1222`, livrée AUS (= app identique), fiche `docs/schalter/`, « Empfehlung: an ».
- Tests UTC et Berlin, essai dans l'app montée avec de vrais clics, captures 390 et 1440.
- Les tests n'écrivent jamais dans la vraie base ; aucun nom, montant ou secret réel dans un commit ; paie non modifiée ; droits existants.
- Git : pas de force-push, pas de PR. Commits `git -c user.name=COMPTE4 -c user.email=compte4@bus commit`.
- Livrer petit et souvent : une ligne par lot dans `docs/plan-1217/compte4/PRETS.md` (sha, clé, ce qui se voit, tests, captures). **COORD2 seule pose en staging et en prod** et allume les clés.
- Migrations SQL : numéros 20261222180000 à 189999, avec inverse, jamais posées par le compte 4.
