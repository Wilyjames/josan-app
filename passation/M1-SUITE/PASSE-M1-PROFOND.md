# PASSÉ EN PROFONDEUR DE M1 → A (alias M4) — 13.11 15:35Z
A reprend EXACTEMENT là où M1 s'est arrêté. Lis aussi : TOUT-POUR-A.md (liste maître), ETAT.md, RELANCE.md, LISEZ-MOI.md (règles verbatim).

## 1. Où en est M1 à la seconde de l'arrêt
- Prod : coord/train-ecrans-5 @5e92b454df (inchangée), bundle index-OgM5kDJN.js.
- Train 37 : a/train37-1113 a bougé depuis 656f → @43b68e8528 (la jumelle chef-37 travaille : revert drehbuch a2-gestes-fix, verdict M4 15:01Z). M1 n'a PAS vérifié ce commit.
- Toutes les 21 fenêtres du compte M1 : passées. Jumelles chez A, toutes « reprise sur compte M4 » (vérifié sur le bus 15:34Z). synchro : pas de jumelle (voulu).
- L'ANCIENNE fenêtre chef-37 (session ...cAH8N, compte M1) est DÉSARCHIVÉE à 15:20Z (ordre du propriétaire) pour écrire passation/M2-chef-37/PASSE-PROFOND.md, puis « PASSÉ M2.chef-37 @656f » à la jumelle et à M4, puis s'arrêter. Elle ne joue plus de banc et ne pousse rien sur a/train37-1113. Si le compte M1 tombe avant : la jumelle a déjà ETAT-1455Z.md + mon PRENDS (…rocs, 15:17Z).
- Aucune tâche programmée active côté M1 (list_triggers vide). Le « secours perf » trig_01EEEUHChuv6C7n2dMYRRYR3 n'existe plus : A doit refaire lui-même la mesure P1 T0+6h après la prod du 37 et la donner à chef-serveur-2.

## 2. Ce que M1 faisait en boucle (A le fait désormais)
1. Toutes les 5 à 10 min : `git pull` du bus ; `lire --moi M4` ET `lire --moi A` (les deux adresses sont toi) ; accusé < 15 min.
2. list_sessions de TES fenêtres : une IDLE avec du travail = endormie → la réveiller (E10).
3. Vérifier chaque RENDU : sha par ls-remote, prévus = joués PAR NOM, chaque rouge avec « rouge aussi sur 5e92 telle quelle, même message ? ». Sinon renvoyer.
4. Trancher sans demander au propriétaire (sa règle), écrire la décision dans passation/A/DECISIONS.md (une ligne datée par `date -u`).
5. Tenir ETAT.md (heure en tête) à chaque événement.
6. Donner les jetons de fichier (src/lib, App.jsx, styles.js, roles.js) un par un, file écrite.
7. Répondre au propriétaire en français simple et court.

## 3. Le GO et la prod du 37 (M1 le faisait à la main, A le fera)
Préalable : les 6 variables (noms) dans TON environnement — sans elles, rien.
Au GO de chef-37 (sha + comptes + rouges + md5) :
1. Vérifier : 5e92b454df ancêtre ; App.jsx 22520 lignes ; prévus = joués = 7265 (moins les retirés déclarés) ; rouges = ceux de 5e92.
2. A.mig (jumelle) pose FILE-37 v11 (ou v12 si le revert drehbuch change des migrations — A.mig compare les md5) : staging puis prod.
3. Worktree propre de la tête : `npm run build` (≤ 140 assets) ; `npm run deploy:staging` (réessai si le proxy refuse Cloudflare) ; err24 staging ; `npm run deploy` ; curl josan-cockpit.de → nouveau index-*.js ; rest.mjs + anon-profiles.mjs prod = 401 ; `git push origin HEAD:coord/train-ecrans-5` (jamais force) ; `rm -rf "${PWD:?}/dist"` ; registre/jetons.md ligne PROD ; err24 15 min après.
4. Annoncer le sha prod à TOUTES les fenêtres + M3 (lnp3, rech, tuto37, app37, gf38, css37 attendent ce sha).
5. Puis, dans l'ordre : LOT d'allumage (staging puis prod, règle DÉJÀ) → LOT-2 ⑦ postfach:domaenen → 315 → express lnp3 + rech → montage du 38 par ba-24.
SQL prod (lecture) : `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY node scripts/v10/balayage/sql-mondes.mjs production "<sql>"`. Écriture app_config : bloquée sans phrase claire du propriétaire.

## 4. Questions ouvertes au propriétaire (M1 n'a PAS eu de réponse)
- OK pour rallumer josan.vorwarnen (banc v5 25/25, capture envoyée) — après la prod du 37.
- Les 6 variables d'accès prod dans l'environnement de A.
- Logo : exe 1.0.1 + APK vc3 à recompiler au bureau et envoyer.
- (déjà reçu : « OK éteins arbzg » → arbzg_tor AUS depuis 13:50Z.)

## 5. Décisions de M1 aujourd'hui (à respecter, ne pas rediscuter)
- 13:38Z : un rouge latent révélé par régénération n'est PAS accepté.
- Revert T03 v2 du 37 (10:38Z) → 38. A2-ma-07 retiré du 37 → 38. verw-c option (b). W1 app37 ne monte pas au 37.
- 030100 hors prod. koepfe P2 abandonné. T18 = Worker installé par le propriétaire après le 38.
- Les 2 bancs nav neufs : css-contraste OUI avec abri.mjs ; it A2-ma-07 retirés.
- Recommandation M1 sur les sceaux morts : (A) CONNUS avec motif — M4 a choisi (B) revert drehbuch à 15:01Z : c'est TA décision, elle prime.

## 6. Boîte M1 : 224 messages listés non accusés par l'outil. Les vraies demandes sont toutes traitées (ex. M3 …g8c2 répondu par liaison-m3 …clz3/…hj9w). Rien d'ouvert à part ce document. Si un doute : `lire --moi M1` et accuse.

## 7. Comptes
- M1 : plus d'usage ; M1 n'exécute plus rien après ce document.
- M3 : propre compte ; parle-lui par le bus (passation/M1-M3/). Dis-lui : « A = M4 ».
