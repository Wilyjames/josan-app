# Deux missions bloquées par la sécurité de la session COORD3

Pour chaque mission : ouvrez une NOUVELLE session cloud sur le dépôt Wilyjames/josan-app, puis collez le texte en entier comme premier message.

---

## Mission 1 — K-ROUGES-77 (les 77 rouges « protection de la paie »)

Tu es la fenêtre K-ROUGES-77 du compte 3. Le Chef lance lui-même cette fenêtre. Il a autorisé la correction de TOUS les rouges, y compris ceux qui existaient avant (n°131/132), et l'accès au code de paie (n°80/82). Mission complète, à faire jusqu'au bout.

CONTEXTE : la prod est 01fc82defa. Il reste 77 bancs rouges dits NON PROUVÉ. Leurs sources sont sur la branche reprise/plan-1217 :
- docs/plan-1217/controle/rouges-lots/ETAT.tsv (colonne non_prouve_paie) ;
- NON-PROUVE.txt ;
- PREEX-*.txt ;
- PAIE-EXEC-1220.tsv.

Leur cause : sous vitest, la garde de paie remplace les modules de paie par un bouchon qui rend undefined, ou bien le banc lit lui-même la paie. Ne modifie pas les gardes et ne lance pas scripts/paie-tout-lancer.sh.

VOIE : corriger le CODE, en classant chaque banc.
- (A) Le code testé n'est pas de la paie, mais importe une fonction pure d'un module de paie.
  - Crée un module neutre hors paie, avec une copie de cette fonction, et fais-le importer par ce code.
  - Les fichiers de paie restent à 0 ligne.
  - Ajoute un banc d'égalité sur données inventées, lancé par scripts/bank-wache-paie-exec.mjs (PAIE_ECHT=1 PAIE_EXEC_1220=1).
  - Si rien de visible ne change : pas de clé. Sinon : une nouvelle clé fix: AUS, sans ligne dans plan.js.
- (B) Le banc teste la paie elle-même.
  - Lance-le avec bank-wache-paie-exec.mjs.
  - S'il reste rouge : corrige le code, derrière une nouvelle clé fix: AUS (AUS = identique à l'octet), avec un banc d'égalité sur données inventées.
- (C) Le banc compte des fichiers que la garde cache.
  - Le banc ne change que s'il est prouvé périmé : seulement l'entrée exacte, avec la source citée.
- (D) Impossible sans toucher aux gardes : BLOQUÉ-GARDE, avec une ligne de raison.

Travaille par paquets de 10 à 15 bancs, une branche par paquet depuis 01fc82defa (c3/rouges77-p1-1221, c3/rouges77-p2-1221, etc.). Pour chaque paquet, vérifie en UTC et en Europe/Berlin :
- bancs du paquet verts ;
- R33 (src/modules/v2/recette/__tests__/recette.test.js) vert ;
- 0 nouveau rouge chez les voisins.

Pousse chaque paquet, puis écris le rendu (sha10, bancs corrigés, BLOQUÉ-GARDE) dans docs/plan-1217/compte3/ROUGES-77-1221.tsv, sur reprise/plan-1217.

Le banc rev-projekte-1111-l6b (domaine Projekte) va sur sa propre branche, c3/rouge-rev-projekte-1221.

Règles :
- Jamais de montant de paie, de nom d'employé ni de motif d'absence (seulement « Abwesend ») dans un commit ou un fichier.
- Rien dans supabase/. Pas de PGlite. Ne lis pas .env*. Ne touche ni à la prod, ni au staging, ni à Supabase.
- Ne modifie pas zeit.test.js ni recette.test.js.
- Fichiers épinglés à 0 ligne : App.jsx, AssistentFrage*, ZwillingModulBand*, MeinZwilling.jsx, V2MeinZwilling.jsx, LeitstandPremium*, planZwilling*, NetzCockpit*, KraftstoffLeitstand*, PlanspielTor*, f5bAppHosts.js. styles.js est gelé.
- Jamais .skip ni .only. Ne retire aucun test et n'affaiblis aucune assertion.
- Git : chemins nommés ; jamais -A ni ., stash, --no-verify, force-push, PR ni rebase.

---

## Mission 2 — K-PS-HOTES (ouvrir V2_HOSTS pour les parties « nicht verfügbar »)

Tu es la fenêtre K-PS-HOTES du compte 3. Le Chef lance lui-même cette fenêtre et approuve l'ajout d'hôtes dans V2_HOSTS (src/modules/v2/zeit/__tests__/zeit.test.js).

La liste exacte se trouve sur la branche reprise/plan-1217, dans docs/plan-1217/compte3/LISTE-BLOQUE-HOTES-1221.md. Pour chaque hôte : le fichier, les cibles V2 et le sha source.

Pour chaque lot (L2, L3, L4, L5, L6, L7, L8, L9, L10, L11, L13, L14), une branche depuis la prod (01fc82defa, plus les correctifs c3/planspiel-pilot-pult-fix-1221 et c3/planspiel-fiche-vertrag-fix-1221 s'ils sont déjà posés) :
1. Ajoute dans V2_HOSTS l'entrée EXACTE de l'hôte, avec ses cibles exactes et le commentaire « accord du Chef 21.12 ».
2. Rebranche les écrans V2 du lot.
   - Dans le fichier hôte, mets ce rebranchement derrière une NOUVELLE clé fix:<lot>_ecrans_v2_1221 AUS. Avec AUS, le rendu est identique à l'octet et rien n'est chargé (R33 vert).
   - Sous la clé AN, les parties passent de « nicht verfügbar » à l'écran réel.
3. Bancs du lot : contrat AUS identique, et AN avec l'écran monté. Vérifie aussi :
   - zeit.test.js vert, sans aucun treffer ;
   - R33 et pilot-173-174 verts ;
   - 0 nouveau rouge chez les voisins ;
   - le tout en UTC et en Berlin ;
   - les captures 390 avant et après.
4. Pousse, puis écris une ligne par lot dans docs/plan-1217/PRETS.md (sha10, parties passées FAISABLE). COORD2 pose les lots et allume les clés.

Mêmes règles que la mission 1 : pas de supabase/, pas de .env*, ni prod ni staging, aucun fichier épinglé, jamais .skip, et git par chemins nommés.
