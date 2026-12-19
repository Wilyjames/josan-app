# État de la fenêtre QUELLEN — relais (19.12.2026, ~09:45 UTC)

Arrêt à la demande de la propriétaire : une autre fenêtre, sur un autre compte, reprend. Rien ne tourne plus. Tout le travail est
poussé ; aucun relevé brut n'est dans le dépôt (les relevés restent hors dépôt).

## À reprendre en premier

1. **Chasse STRICTE Planspiel sur la PROD** (COORD 09:08Z : hotfix Planspiel en prod = `21309d3a82`, 4 clés AN :
   `fix:planspiel_null_1218`, `fix:planspiel_laufend_null_1219`, `fix:planspiel_probe_fest_1219`, `fix:planspiel_keine_fakezahlen_1219`).
   La passe complète a été COUPÉE à la 12e session, avant d'écrire son résultat : **à relancer** et à rendre VERT/ROUGE à COORD.
   - Carte : `docs/plan-1217/CLES-AN-PROD.txt` sur `reprise/plan-1217` @ `a5d4030a9c` (lue 09:10Z, 1231 clés).
   - Arbre : `21309d3a82` (build à hôtes factices accepté par COORD comme équivalent au bundle `index-DjCNgtly.js`).
   - Commandes (depuis un checkout de `21309d3a82` avec les outils de `reprise/quellen-chasse-outils-1219` copiés dans `scripts/quellen-chasse/`) :
     - `node scripts/quellen-chasse/chasse.mjs --karte <CLES-AN-PROD.txt> --dist <dir hors dépôt> --out <f.json hors dépôt>`
       (6 profils, dont le MA, × 1280/390 ; exit 0 = VERT, 1 = ROUGE ; liste des rouges sur la sortie standard)
     - `node scripts/quellen-chasse/planspiel-kreuz.mjs . --aus <dir> --profil <p> --breite 1280 --an` pour chefin, master, teamleiter,
       einsatzleiter, verwaltung (lecteurs VIDES ; exit 0 = VERT strict)
   - Déjà vu sur `21309d3a82` (chefin 1280, carte 08:07 + keine_fakezahlen) : chasse.mjs VERT (1284 stations), planspiel-kreuz VERT
     strict. Contre-épreuve sur l'ancienne prod `42dc6dfa54` : ROUGE, 17 points (« gemessen · 280,5 Std. », « 211,5 Std. », « Übungswelt »).
   - Attendus de COORD : « 280,5 Std. » et « 2 offen » ont disparu.
2. **architektur-16-1-2 n°5** (V2-RECETTE 09:09Z, essai `843dd21f65`) : COMPTE2 `912973fd03` a retiré l'arête gedaechtnis → propagation.
   On attend la réponse de COMPTE2 dans REPONSES.md. Si le retrait est voulu : remettre l'attendu
   `gedaechtnis: ["anschluss/fingerabdruck.js", "autonomie", "dossier", "kern", "l0", "zeit"]` et retirer « propagation » de la
   règle 5 du §1b (`docs/v2-1216/architektur/ARCHITEKTUR-16.md`), en partant de l'essai. Sinon, le rouge revient à COMPTE2.
3. « 0 von 0 Schritten » (`src/modules/planspiel1215/lesen/regelkreis.js:329`) doit devenir « keine geschützten Schritte gelesen ».
   COORD le confie à PLANSPIEL ; à vérifier dans la passe 1.

## Livré et poussé (ls-remote = local)

| Branche | Sha | Contenu | État |
|---|---|---|---|
| `reprise/quellen-chasse-outils-1219` | `b7a99579a4` | chasse.mjs, planspiel-kreuz.mjs, muster.mjs (base essai b11f5dfc1a) | PRÊT envoyé à COORD |
| `reprise/quellen-r2-kreuz-seul-1219` | `78e397584f` | banc r2-kreuz strict (+ classe CSS, liste MZ null), base c3faf871e2 | posé par B ; V2 R2 final `f9364ba670` VERT 10/10 UTC+Berlin |
| `reprise/quellen-vertretung-paie-1219` | `76e2f3d41c` | vertretung-porte : PAIE_NAME de C + contre-épreuve « 0 fichier de paie lu » | posé par B (9/9) |
| `reprise/quellen-vertretung-porte-1219` | `921c3eeb29` | porte Vertretung + ④ preuve AUS inerte | posé |
| `reprise/quellen-archi-1b-1219` | `783ba0d491` | §1b + attendu gedaechtnis → propagation | voir « À reprendre » n°2 |
| `reprise/quellen-r2-kreuz-1219` | `f489f5e9f1` | ancienne version (base V2) | remplacée par -seul, à ignorer |
| `reprise/quellen-t4-lage-1219`, `-audit-factice-1219`, `-factice-g1-1219`, `-pilot-ergebnis-echt-1219`, `-r35-cron-1219` | — | lots antérieurs | PRÊT déjà envoyés |

## Résultats rendus à COORD aujourd'hui

- Planspiel 9a2a2c8552 (keine_fakezahlen) : VERT.
- V2 R2 : ROUGE sur 2786592148 et f8d1003a3e (4 points), puis VERT sur 97862c5632 et sur la version FINALE `f9364ba670` (strict 10/10 UTC+Berlin).
- Chasse V2 prod 5ad3b1a410 (carte 08:07) : VERT ; les noms techniques d'Überwachung (register.js:12) sont confiés à SELBST.
- Chasse hors V2 prod 42dc6dfa54 : Mein Zwilling, Leitstand, Cockpit, MA VERTS ; Planspiel ROUGE (chiffres de daten.json : `docs/planspiel-1215/plan/p6-seite.js:67,77-78,83,89,95`, `p4-blatt.js:152`, `p3-karte.js:388`, `p5-spiel.js:210`, monde `p2-motor.js:106`).

## Règles rappelées

Aucun fichier de paie ouvert (grep toujours avec les exclusions PAIE ; deux grep sans elles ont été refusés avant exécution).
Commits avec `git -c user.name=REPRISE -c user.email=reprise@bus commit`, jamais de `git add -A`, pas de force-push.
Ids des sessions : COORD session_016ocQJatBBaZirdExaWcnyL · V2 session_016ocQJcMCAdqwkvxNXAmM1S · B session_016ocQJZoDkm3LW5tC9Qteu2 ·
V2-RECETTE session_016ocQJarDNJwT9T71E5Qs6N · PLANSPIEL session_016ocQJZkqe4dYh21s4VM5P4.
