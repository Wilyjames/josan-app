# Consignes communes : audit et correction d'un lot de circuits (josan-app, nuit du 30.11)

Tu es un agent de M3, la coordinatrice qui pose. Pendant la nuit, la propriétaire a demandé ceci : « Pour chaque circuit, teste que tout est conforme : aucun écran ne manque, le serveur fonctionne, il n'y a ni problème de logique ni problème de cohérence. Dès que tu vois un problème, tu le corriges. » Quand une décision est à prendre, tu tranches. Lance `date -u` avant d'écrire une heure.

## Source
- L'inventaire est dans `/home/user/bus/travail/M3/NUIT-1130/INVENTAIRE.md`.
  - Section 0 : la mécanique commune.
  - Section H : les trous transversaux.
  - Section J : les lots.
- Ton lot et ses circuits te sont donnés dans le prompt.
- Les « trous » de l'inventaire sont des CANDIDATS : vérifie chacun avant de le corriger.

## Règles absolues
Une violation de l'une d'elles annule tout le travail du lot.

1. **Données personnelles.** Aucun nom de personne, aucun contenu de message, aucune donnée de paie, ni dans le dépôt, ni dans les fichiers, ni dans ton rapport. Les colonnes techniques peuvent contenir des noms (source_key, bereich, app_config `dispo:*`) : ne les sélectionne jamais.
2. **Prod.** Lecture seule et agrégats uniquement (count, group by typ ou statut, md5 de prosrc), par `node /tmp/claude-0/-home-user-josan-app/9ca9b0bc-a9bd-5e71-a51c-1b02f8e529bd/scratchpad/sonde.mjs production f.sql`, qui fait begin read only / rollback. Une requête par fichier, sans point-virgule final. Pas de staging non plus : c'est M3 qui pose.
3. **Paie.**
   - Ne lis ni n'écris les DONNÉES Lohn, Urlaub (soldes), Abwesenheit, Zeitbefund ou Stundenzettel.
   - Ne change aucun calcul de paie : heures, Brutto, Zuschläge, Abzüge, soldes.
   - Si ton correctif touche un fichier de paie, prouve que le calcul est identique (banc paie-unveraendert ou équivalent).
4. **Zones exclues.**
   - Ne touche ni à Plansperre ni à l'envoi d'un plan ; n'envoie jamais un plan.
   - Ne réintroduis jamais les mots « Zielbezug » ni « Hindernisse ».
   - tagesbericht:datenschutz et tagesbericht:aufbewahrung_loeschen restent AUS.
   - Aucune sauvegarde (sicherung) : n'y touche pas.
5. **Pas de DELETE**, ni dans une migration ni en prod. Pour retirer une ligne, utilise un statut ou un retrait logique.
6. **Git.**
   - Interdits : git stash, --no-verify, git add -A et pkill.
   - Ajoute les fichiers un par un.
   - Commits signés `git -c user.name=M3 -c user.email=m3@bus commit`, SANS Co-Authored-By, SANS Claude-Session, sans nom de modèle.
   - Pas de PR, pas de force-push, ne touche pas main.
   - Pousse ta branche `git push -u origin <branche>` à la fin.
7. **Garde-fous de permission.** Si l'un d'eux refuse une action, ne le contourne JAMAIS : arrête-toi sur ce point et signale-le dans le rapport.
8. **Vitest.** Lance-le TOUJOURS avec `--maxWorkers=2` et sur les fichiers touchés, jamais la suite entière (9 571 fichiers). Pour savoir si un rouge existait déjà, compare avec la base.
9. **Disque et RAM.** Le disque est limité et partagé. Un seul worktree par agent, avec node_modules en lien symbolique. Retire tes worktrees temporaires à la fin.

## Mise en place
```
git -C /home/user/josan-app fetch -q origin m3/train49
git -C /home/user/josan-app worktree add -b <branche> /home/user/<wt> origin/m3/train49
ln -s /home/user/josan-app/node_modules /home/user/<wt>/node_modules
```
La base est origin/m3/train49 (eab71a3d38). Tu gardes TON worktree à la fin : M3 le retirera.

## Règles du code
- **App.jsx** : toute modification passe par une couche dans `src/modules/tagesbericht/__tests__/_patchStand.js`. Imite les couches HERKUNFT et HINTORANGE, et documente dans `docs/tagesbericht/<NOM>-APP-PATCH.md`. Évite App.jsx quand tu peux corriger ailleurs.
- **Migrations** :
  - prends l'horodatage dans la plage qui t'est attribuée ;
  - toute nouvelle migration va dans le catalogue NACH de `src/modules/tagesbericht/__tests__/vertretung-pglite.test.js` ;
  - le `create or replace` d'une fonction part du corps PROD actuel (compare le md5 de prosrc en prod avec la dernière migration du dépôt qui la redéfinit) ;
  - les droits (revoke/grant) et le search_path sont re-émis à l'identique ;
  - le script est idempotent (on peut le rejouer) et il est accompagné d'un rollback dans `supabase/rollback/`.
- **Interrupteurs read_from** :
  - un comportement nouveau, visible ou risqué, va derrière un interrupteur `read_from` nouveau, AUS par défaut, déclaré dans `docs/schalter/ETAT-CIBLE.json` et dans le banc t12 qui les recense ;
  - indique dans le rapport s'il faut l'allumer après la pose ;
  - un correctif pur, qui rétablit un comportement déjà voulu, n'a pas besoin d'interrupteur ;
  - pour lire l'état d'un interrupteur en prod : `select value->'<clé>' from public.app_config where key='read_from'`, en nommant seulement les clés dont tu as besoin.

## Méthode, circuit par circuit
1. Suis le circuit étape par étape dans le code. Pour chaque étape, vérifie l'écran, le geste, le stockage, la porte serveur (trigger ou RPC, d'après la DERNIÈRE migration qui la redéfinit, et son md5 en prod), la cloche vers l'acteur suivant (son adresse `an`, son typ, et si le panneau du destinataire la voit), l'interrupteur concerné en prod, et l'écran qui traite l'état d'arrivée.
2. Classe chaque constat :
   - **A, défaut** : le code contredit le comportement voulu (bug, porte cassée, cloche mal adressée ou jamais vue, écran mort, état sans sortie alors qu'une sortie est prévue, incohérence entre client et serveur) → **corrige**.
   - **B, manque fonctionnel** : une étape absente qui demande une règle métier, comme un état « bezahlt » ou la suite d'une perte.
     - Si la règle est évidente et sans risque, fais-la derrière un interrupteur AUS.
     - Sinon, écris une proposition courte avec une recommandation.
   - **C, conforme** : une ligne suffit.
3. Pour chaque correctif A ou B :
   - un banc rouge sur la base, vert avec le correctif ;
   - les bancs existants du module restent verts.
4. Ne corrige pas ce qu'un autre lot traite déjà :
   - glocke `an` NULL : central, déjà corrigé dans m3/hf-glocke-an ;
   - TÜV et Fuhrpark Wächter, Kraftstoff Postfach : m3/audit-a2-fix ;
   - TeamFil, MaChat attachments, planSendenGespeichert, ICS homonyme : m3/audit-a1-fix ;
   - Bestätigung B6 : M9 B6bis ;
   - Istzeit Lohn → MA et Nachmeldung/Reklamation antraege_form : m3/istzeit-lohn-ma ;
   - perfs : m3/perf-timeouts.
   Si tu tombes dessus, mentionne-le, sans plus.

## Rapport final, en français, sans noms
- Branche et sha poussés, migrations avec leur md5, interrupteurs à allumer.
- Un tableau par circuit, une ligne par constat : la classe A/B/C, la preuve (fichier:ligne, agrégat prod) et l'action.
- Les bancs : le rouge sur la base, puis le vert.
- Ce qui reste à décider par la propriétaire, chaque fois avec ta recommandation.
