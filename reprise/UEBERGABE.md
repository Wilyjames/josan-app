# Passation — Simulation d'entreprise JOSAN (Schulung par profil)

> À coller tel quel comme premier message dans la nouvelle session Claude Code (dépôt `Wilyjames/josan-app`),
> avec le fichier `josan-sim-uebergabe.zip` joint. Répondre à l'utilisateur **en français**.

## 1. La mission (demande de l'utilisateur, inchangée)
Simuler la vie de l'entreprise dans l'application JOSAN Cockpit, sur la base du **code en production**, et en tirer une
**formation (Schulung) pour tous les profils** :
- **trois chantiers précis** (SIM-A, SIM-B, SIM-C) dont on voit l'effet sur tous les profils ; tous les workflows, modules et fonctions ;
- **paie simulée** pour le bureau et pour les chantiers ;
- des **étapes détaillées avec captures d'écran** ; **un PDF par profil** qui ne contient que ce que ce profil doit faire et
  **quand intervenir** (tout est synchronisé, numéros d'étapes communs) ; un PDF par salarié fictif ; un Regiebuch (meneur de jeu) ;
- « on ne va rien inventer, on doit tout lire sur le document » : chaque libellé `[[…]]` doit exister mot pour mot à l'écran ;
- la production contient déjà KW 43/44 : **ne pas fausser les chiffres** → la simulation se joue sur **Staging**, en KW 46 (09.11–17.11.2026) puis le 01.12.2026.

## 2. Règles impératives
- **Ne pas modifier le code de l'application** (exigence explicite de l'utilisateur, rappelée le 29.10) : le dépôt `/home/user/josan-app`
  reste sur `main`, sans fichier modifié ; ne **rien** pousser ni committer sans demande explicite.
- La seule exception tolérée jusqu'ici : une **copie locale jetable** (`SP/simapp`, worktree détaché) avec le patch « monde propre »
  (renommage des personnes de démo, données de démo de la simulation, 1 ligne d'amorçage active seulement si
  `sessionStorage.josan_sim_clean='1'`, fichier `simClean.js`). **Aucune règle de calcul, droit ou écran n'y est changé**
  (vérifié fichier par fichier) ; elle ne sert qu'aux captures, n'est jamais commitée/poussée/déployée. L'utilisateur en a été
  informé ; s'il refuse même cette copie, les captures restantes se font **directement sur Staging**.
- Ne jamais jouer sur la production (josan-cockpit.de). Staging : `josan-app-staging.josan-cockpit.workers.dev`.
- L'adresse e-mail de l'utilisateur sert uniquement à l'identifier ; ne l'envoyer à aucun service.
- Version de production de référence : commit **de20c45f** (bundle `index-CaC1xiJ8.js`), présent sur `origin/ext/train-r355`. UI en allemand.
- Dans la session d'origine, deux branches **locales** de lecture (`r34`, `release-2026-10-26`) restent dans le clone ; leurs commits sont
  sur GitHub. Sans objet dans une nouvelle session.

## 3. Restaurer l'environnement (≈ 5 min)
Les scripts contiennent le chemin absolu `/tmp/claude-0/-home-user/b89a03da-535a-536e-ba70-28b74df2138b/scratchpad` (appelé **SP**).
On le recrée par un lien symbolique :
```bash
NS=<votre dossier scratchpad>                      # celui indiqué par la session
cd "$NS" && unzip -q /root/.claude/uploads/*/josan-sim-uebergabe*.zip   # ou le chemin du zip joint
mkdir -p /tmp/claude-0/-home-user/b89a03da-535a-536e-ba70-28b74df2138b
ln -sfn "$NS/josan-sim" /tmp/claude-0/-home-user/b89a03da-535a-536e-ba70-28b74df2138b/scratchpad
SP=/tmp/claude-0/-home-user/b89a03da-535a-536e-ba70-28b74df2138b/scratchpad
cd /home/user/josan-app && git fetch origin ext/train-r355 && git worktree add --detach "$SP/simapp" de20c45f
cd "$SP/simapp" && git apply "$SP/simapp-patch/simapp.patch" && cp "$SP/simapp-patch/simClean.js" src/lib/
ln -s /home/user/josan-app/node_modules node_modules   # ou npm ci si les versions diffèrent
(setsid nohup npx vite --port 5174 --strictPort --host 127.0.0.1 > "$SP/sim/vite-sim.log" 2>&1 < /dev/null &)
```
Contrôle : `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:5174/` → 200.
Prérequis : Playwright + Chromium sont préinstallés dans les sessions cloud (`require('playwright')`, ne pas réinstaller) ;
Python Pillow pour `prep_images.py` (`pip install pillow` s'il manque). Le serveur Vite peut s'arrêter avec le conteneur :
le relancer avec la même commande (toujours en `setsid nohup`, jamais `pkill -f` large qui tue votre propre shell).
La copie `SP/simapp` = production de20c45f + patch « monde propre » (démo isolée en mémoire, `sessionStorage.josan_sim_clean='1'`,
lundi fixé au 09.11.2026, KW 46 déjà planifiée, véhicules et articles de la simulation, rien d'autre). Elle ne sert **qu'aux captures**.

## 4. Contenu du paquet (`SP/sim/`)
| Chemin | Rôle |
|---|---|
| `doc/s-t0t1.cjs … s-t7t8.cjs`, `doc/s-zusatz.cjs` | Les **213 étapes** (objets : id, tag, zeit, profil, person, baustelle, nach, titel, wo, tun, bilder, ergebnis, achtung, weiter). `[[…]]` = libellé exact, `{{…}}` = valeur à saisir. |
| `doc/welt.cjs` | Le monde : calendrier T0–T8, chantiers A/B/C, 11 salariés (pnr 9001–9011, taux, contrats), véhicules. **Manque `lohn` et `lohnHinweis`** (tableau de paie réel, voir §7). |
| `doc/content.cjs` | Assemble les étapes (tri jour/heure, numéros, renvois), 15 profils + salariés, noms de fichiers PDF, chapitres du Regiebuch (`KORREKTUREN`, `ANOMALIEN`, Rollenverteilung, Taktplan, paie attendue…). |
| `doc/build.cjs` | Génère les PDF (Playwright `page.pdf`) → `doc/out/`. `node build.cjs` = tout ; `node build.cjs regie,lohn,ma` = sélection (liste séparée par des virgules). |
| `doc/prep_images.py` | PNG `sim/bilder/*.png` → JPEG `doc/pdfimg/*.jpg` (menus recadrés). Le PDF lit `pdfimg` en priorité. |
| `doc/pdfimg/` | **Toutes les captures déjà faites** (JPEG). Une image est faite si `pdfimg/<nom>.jpg` existe. Les nouvelles captures vont dans `sim/bilder/<nom>.png`, puis `python3 doc/prep_images.py`. |
| `lib.cjs` | Outils Playwright : `open({clean:true, clock})`, `start`, `profil`, `view`, `tag` (avance l'horloge par pas ≤ 20 min), `mark/unmark`. |
| `cap/BRIEF.md` | Brief complet des agents de capture (règles de jeu dans la démo). `cap/G*/` : leurs scripts (rejouables). |
| `cap/anomalien-neu.txt`, `cap/todo-integration.txt` | Anomalies et points à intégrer (voir §6). |
| `verif/*.md` | Les 8 rapports de vérification du concept contre le code (A–H). |
| `mappe.cjs`, `uebungsmappe/` | Dossier d'exercice (35 fichiers MUSTER : AU, LN, Tankbeleg, Lohnabrechnungen…). `node mappe.cjs` le régénère. |
| `brouillon-utilisateur.pdf` | Le brouillon d'origine de l'utilisateur (à corriger/améliorer — c'est fait dans `content.cjs`). |
| `ETAT-CAPTURES.txt` | Liste exacte des captures manquantes au moment du zip (jour, id d'étape, fichier image). |
| `cap/prompts/NN-*.txt` | **Les prompts exacts des 6 agents de capture** (G1 T0–T1, G2a T2 personnes, G2b T2 moyens, G3 T3–T4, G4 T5–T6, G5 paie T7–T8). Les relancer tels quels (les chemins sont identiques grâce au lien symbolique), en ajoutant « continue : les images déjà dans `doc/pdfimg/` sont faites ». |
| `cap/report-G*.md` | Les rapports finaux des agents terminés (écarts écran ↔ texte, corrections faites). |
| `cap/G*/` | Scripts des agents : rejouer les prérequis au lieu de les réinventer. |
| `historique/messages-utilisateur.md` | **Tous les messages de l'utilisateur, verbatim** (dont la demande d'origine). |
| `historique/resumes-de-contexte.md` | Les résumés détaillés de la session (décisions, règles vérifiées, erreurs rencontrées et corrigées). |
| `historique/conversation-lisible.md` | Les textes échangés (sans sorties d'outils). |
| `historique/transcript-complet.jsonl.gz` | Le transcript brut complet (e-mail masqué) : `zcat … | grep` pour retrouver un détail exact. |
| `inv/inventar.json` | Inventaire des écrans/vues par profil relevé dans la démo. |
| `probe*.cjs`, `register*.cjs`, `patch-*.mjs` | Sondes et scripts qui ont produit le patch « monde propre » (pour mémoire). |

## 5. État au moment de la passation (29.10.2026, 15:30 heure allemande) — **TRAVAIL TERMINÉ, PDF FINAUX LIVRÉS**
- Les 6 groupes de capture ont fini : **181 / 181 captures**, toutes les étapes rejouées et corrigées d'après l'écran.
  Rapports : `cap/report-G1.md`, `G2a`, `G2b`, `G3`, `G4`, `G5` (détails : `cap/G3/notes.md`).
- **27 PDF finaux livrés à l'utilisateur** (Regiebuch 224 p. + 15 profils + 11 salariés, 70 Mo) + Übungsmappe (35 fichiers).
  Contrôles faits : aucune « Bild fehlt », aucun `[[`/`{{` brut, chapitre 6 (paie) rempli, coupures de page propres, titres lisibles.
- Chiffres réels intégrés : paie (tableau ci-dessous), logement (Statistik 98 € pour novembre : SIM-C 9,80 € · Leerstand 88,20 € ;
  196 € versés pour 2 contrats), panne 380 € répartie en « Pauschal-Umlage » sur 3 chantiers, LN = un Nachweis par chantier et période.
- Tableau `ANOMALIEN` du Regiebuch : 46 lignes (toutes les anomalies des 6 groupes).
- **Paie vérifiée par le moteur** (rejeu complet G5) et recalculée à la main : `welt.lohn` + `lohnHinweis` remplis (chapitre 6 du
  Regiebuch), totaux du jour 7 alignés (retenue carburant d'Ali incluse), bulletins MUSTER corrigés et Übungsmappe régénérée.
  | Salarié | Brutto | Abzüge | Auszahlung |
  |---|---|---|---|
  | Jonas Keller · Mihai Popescu | 504,00 | — | 504,00 |
  | Ali Demir | 504,00 | −5,70 Kraftstoff | 498,30 |
  | Emre Aydin | 455,00 (dont UP 35,00) | −150,00 Vorschuss | 305,00 |
  | Paul Wagner | 455,00 → 468,13 après Nachtrag | — | idem |
  | Jan Schulz | 492,00 | — | 492,00 |
  | Tomasz Nowak (Krank 16 h payées) · Kevin Brandt | 432,00 | — | 432,00 |
  | Lena Hoffmann (Urlaub 1 j) | 280,00 | — | 280,00 |
  | Felix Braun | 148,00 | — | 148,00 |
  | Sabine Kraus (bureau, 40 h × 19,00) | 760,00 | — | 760,00 |
  Total chantiers : Brutto 4206,00 → 4219,13 ; Abzüge −155,70 ; Auszahlung 4050,30 → 4063,43.

## 6. Ce qui reste à faire
Rien d'obligatoire. Selon la demande de l'utilisateur :
1. **Modifications des documents** : éditer `doc/s-*.cjs`, `doc/welt.cjs` ou `doc/content.cjs`, puis
   `cd $SP/sim/doc && node -e "require('./content.cjs')" && python3 prep_images.py && node build.cjs` (ou une liste : `node build.cjs regie,lohn,ma`).
2. **Refaire une capture** : rejouer le groupe concerné (`cap/G*/`, prompts `cap/prompts/`), image dans `sim/bilder/<nom>.png`.
3. **Préparer le jeu sur Staging** (chapitre 2 du Regiebuch) : comparer le bundle `index-….js` de Staging et de production,
   demander au développeur de publier de20c45f sur Staging si besoin, inviter les joueurs, remplir la Rollenverteilung.
4. **Points à contrôler pendant le jeu sur Staging** (§7, dernier point) et noter les écarts dans le tableau du chapitre 8.
## 7. Règles vérifiées dans le code (ne pas re-démontrer)
- Teamleiter : voit les boutons de décision des Anträge (Urlaub, Krank, Gespräch, Sonstiger Antrag, ☎) mais l'écriture est refusée
  (« Keine Berechtigung … Abwesenheiten ») → c'est la Geschäftsführung qui décide.
- Urlaub accordé par la Lohnbuchhaltung : compte non débité, pas de Freigabe → GF ou Administrator.
- « Ersatz vorbereiten » n'exécute pas ses étapes → remplacement en écrivant la personne dans « Abgerechnet als ».
- Einsatz-Freigabe : ne retire pas la personne du plan.
- « Plan an alle senden » obligatoire avant que les salariés puissent confirmer.
- Une Schicht passée n'est payée que si « Durchgeführt » est constaté ou si son Ist est freigegeben.
- Aufstockung : chaque jour travaillé est complété à 8 h. Une Klärung ouverte bloque la Freigabe de tout le mois.
- Bureau : Validieren → Büro-Monat schließen → « DATEV (Büro) ». Nachtrag après clôture : GF uniquement.
- QM sans droit « Dateien » ; clôture des cas QM : TL, GF ou Admin. Kraftstoff : pas de champ de référence de virement.
- Confirmation matériel par le salarié : seulement pour « Am Ausgabeort ablegen » avec photo.
- Fahrgemeinschaft : seules celles confirmées depuis une proposition préviennent les salariés.
- Panne chiffrée dans un Ereignis : coût immédiat (pas de double saisie), réparti en « Pauschal-Umlage » sur les chantiers actifs (pas dans les Kfz-Kosten).
- Check-in en retard → « Notenpunkt vorgeschlagen » pour l'EL ; accepter exige une Begründung, rejeter non.
- Congé de Lena : compte 24 / pris 1 / reste 23 (vu à l'écran par G2a). Le panneau « ⚠ Auswirkungen » n'apparaît pas sur un congé.
- Paie (code `modules/lohn/logic.js`) : une retenue Kraftstoff « bestaetigt » du mois entre dans les Abzüge (« Kraftstoff · … ») ;
  l'Auszahlung n'est arrondie que si un mode d'arrondi est réglé (défaut « none ») ; la VMA n'est versée que si sa règle est « Auszahlung ».
- Logement (code `statistik/sammler.js`, `unterkunft/logic.js` `sollKostenMonat`, `aufteilungJeBaustelle` méthode « naechte ») ;
  matériel (code `statistik/sammler.js`) : coût = sorti − rendu, à la valeur de l'article ; cassé ou refusé au retour = coût.
- **À contrôler sur Staging** : (1) après un Nachtrag ou un Ist validé, recharger la page — attendu Paul 468,13 € et
  « ⚠ Der Monat hat sich seit dem Abschluss verändert » (dans la copie de test, l'onglet ouvert ne relisait pas ces décisions) ;
  (2) heures des cases de Schicht affichées en UTC ; (3) taux « Std. » effacés après modification des fiches par la Verwaltung
  (vu en copie de test) ; (4) règle VMA.

## 8. Livrable attendu et ton
Réponse finale à l'utilisateur en français, courte : ce qui est livré (liste des PDF), ce qui reste ouvert, les anomalies de la
version actuelle qui gênent la simulation. Joindre les PDF et le zip de l'Übungsmappe.
