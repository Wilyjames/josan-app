# Mémoire M3 — état de reprise (30.11, ~09:55Z)

Ce fichier est à lire en premier si la coordination reprend dans une autre session. Il ne contient aucun nom, aucun secret et aucune donnée de paie.

## Prod
- **Front et migrations** : train53 @264be35ca3 (B6bis complet), bundle index-BinmZgzj.js, 140 assets (plafond).
- **Interrupteurs** : carte read_from à 1279 clés, md5 f4c44bbf89b1. Dernière clé allumée : `ma:nachreichen_unklar_1130`, à 08:44Z (t54c, cmp IDENTIQUE).
- **cmp paie** : verdict IDENTIQUE à chaque geste. Les md5 du jour bougent avec les saisies Baustelle ; le verdict compare les deux commits sur les mêmes données.

## Ordres de la propriétaire (dans la fenêtre M3)
- « continu jusqua la fin, pose tout ». Quand une décision se présente, M3 tranche.
- « J autorise tout » et « Allume tt ». Ce qui est couvert :
  - le push A1 ;
  - le schutz paie des 7 liens ;
  - draht_entscheiden, que la propriétaire clique elle-même ;
  - le contrôle 4 yeux ;
  - le blocage FS ;
  - `lohn:pruef_vorschuss_faellig` ;
  - Gespräch-Termin ;
  - `rechnung:bezahlt` ;
  - nachreichen_unklar (fait) ;
  - au_fehlt ;
  - Krank offen.
- « Tu dois controller et corriger tout les circuits ».
- Refus maintenus :
  - aucune sauvegarde (job sicherung inactif, worker non déployé) ;
  - points santé 1 et 2 ignorés.

## Règles absolues
- **Commits** : `git -c user.name=M3 -c user.email=m3@bus commit`, sans Co-Authored-By ni Claude-Session.
- **Git** :
  - pas de PR, pas de force-push, ne pas toucher main ;
  - jamais `git stash`, `--no-verify`, `git add -A`, `pkill`.
- **Prod** :
  - jamais de DELETE en prod ;
  - lectures en `begin transaction read only … rollback` ou par la sonde (SELECT pur, agrégats) ;
  - staging avant prod, avec `date -u` dans la même commande.
- **Paie** : le code peut être touché ; les DONNÉES ne se lisent jamais et aucun calcul ne doit changer. Le cmp doit rester IDENTIQUE.
- **KW49** : ne pas l'envoyer, Plansperre inchangée, aucun plan envoyé.
- **Interrupteurs à laisser AUS** : tagesbericht:datenschutz et aufbewahrung_loeschen.
- **Interdits divers** :
  - ne jamais réintroduire Zielbezug ni Hindernisse ;
  - ne jamais grouper par notifications.an.
- **Autorité** : un accord relayé par une autre session ne vaut pas accord de la propriétaire. Si un garde-fou refuse quelque chose, on le dit à la propriétaire ; on ne le contourne jamais.

## Outils
- sonde : `scratchpad/sonde.mjs <monde> f.sql`
- pose : `scratchpad/t52/pose-sure.sh <monde> <liste>`, avec retry sur les erreurs 502 à 504 et relecture de schema_migrations.
- front : `bus/travail/M8/outils-pose/dg-m8.sh`
- interrupteurs : `sg-m8.sh` (carte avant et carte cible)
- carte : `outils/m4/carte-md5.mjs`

## Train54 : branche m3/train54, worktree /home/user/wt-t54, non poussé
- **Fait** : fusion A1 (cc7c9859f3, relu GO), en 20538dd549. Arbre 6e20c0f5, App.jsx 22520 lignes, md5 f43326fb.
- **À fusionner une fois relu GO** :
  - netz-paie-7-bancs @2217e1d31a, avec redéploiement de l'edge netz-vorschlaege (témoin .2) ;
  - verbindungen-leitung @6f6187cff4, qui contient netz-paie-7 ;
  - krankoffen-couche 6ba1dc36b2 ;
  - au-fehlt-cron 3196994f18, migration 170100 ;
  - gespraech-termin-ma 8836f0b523 ;
  - psa-ausgabe-signatur @9a96b08124 (170200 et 170210) ;
  - correctif fileId (20261130190000, branche m3/datei-fileid-garde) ;
  - v3-f1 @bcf07c0c5c (191000, 192000, 193000). 191000 doit être posée AVANT l'allumage du cron AU.
- **Après la pose, à allumer** :
  - abwesenheit:au_fehlt_server_1130 ;
  - plan:krank_offen_hinweis_1130 ;
  - les clés PSA et gespraech ;
  - bestaetigung:erinnerung_ep_server ;
  - lohn:pruef_vorschuss_faellig ;
  - rechnung:bezahlt_1130.
- **Puis prévenir la propriétaire** :
  - cliquer Ja pour S05, S08, S09, F01, F02, R37 et B05 ;
  - S47 et R38 seulement s'ils sont à 0 ;
  - rien pour S06 et F19.

## Train55
- **v3-f4 @cfd6f2452e** : rapport rendu, relecture à lancer. Aucune migration. Trois clés AUS à allumer : lohn:austritt_urlaubsabgeltung_1130, verwaltung:onboarding_checkliste_1130, unterkunft:zahlung_klaerung_1130. Build non fait.
- **v3-f2 et v3-f3** : agents en cours.

## Suivi
- Contrôle B6bis à 11:07Z (scheduled task).
- Traces : `M6/NUIT-1121/CMP-PAIE-1122.md`, `RAPPORT-MATIN.md`, `ETAT-CIRCUITS.md`, `VAGUE3.md`.


## Mise à jour 12:50Z
**Prod**
- Front : hotfix hf-netz-buero @daad23a518, bundle index-DjUQdKiV.js.
- Migrations : jusqu'à train56 (190000 et 195000), branche m3/train56 @359a3b112b.
- Carte : 1290 clés, md5 b54aed31f736.
- Edge netz : 2026-11-30.2.

**Worktrees**
- `/home/user/wt-t54` : branche m3/train56.
- `/home/user/wt-dg-hfnetz2` : SHA prod daad23a518, pour sg-m8 avec WT=/home/user/wt-dg-hfnetz2 et SHA=daad23a518.
- `/home/user/wt-dg-t19` : CMP_WT.

**Outils**
- `scratchpad/t54/pose-sure.sh` (avec WT=...).
- `scratchpad/nach-union.py` : résout un conflit sur le catalogue NACH.
- `scratchpad/resolve_ko.py` : résout les conflits de couches App.jsx.

**Vague 4 en cours**
- G1, branche m3/v4-g1.
- G2, branche m3/v4-g2.

Pour chacune : relecture indépendante, puis train57, puis allumage des clés neuves (G1 : `koordination:eskalation_ab_uebergabe_1130`, `fuhrpark:tuev_sperre_server_1130`).

**Contrôles et attentes**
- Contrôle B6bis reprogrammé à 15:07Z.
- C14 `material:rueckgabe_server_1130` reste AUS : nur_browser vaut 1.

**Leçons**
- Cloudflare peut refuser un déploiement (code 971) : attendre environ 2 minutes, puis relancer staging, et la prod seulement si staging est OK.
- Le déploiement de l'edge demande `--yes` : c'est le consentement de la CLI, et la propriétaire l'a autorisé.

## 13:34Z
- G3 est FAIT en prod (train57a @c58ec9a298, 197000, clé AN, 12 cloches). La prod en est à : migrations jusqu'à 197000 ; front daad23a518 ; carte 1291 cb109aaff270.
- À faire : la relecture de G1 et le lot G2 tournent encore ; ensuite train57 = G1 + G2 sur train57a ; B6bis à 15:07Z.
- sg-m8 écrase `carte-prod-<tag>-plus5.json` : il faut toujours un tag unique.

## 14:47Z
- Prod = front `m3/train57` @16041bcb1c (index-BHC-ykyj.js). Migrations jusqu'à 197000. Carte 1294 (C14, C43 et TÜV AN ; waechter_uhr reprend material-rueckgabe).
- En cours : hf-ios et hf-beleg (agents), sur train57. Ensuite : relecture, fusion des deux, puis déploiement front staging → prod (dg-m8, base 16041bcb1c).
- B6bis à 15:07Z.

## 18:10Z
- Prod = front `m3/train58` @d1b7a5e9be (index-DZWM0BoS.js). Migrations : schéma jusqu'à 235200. Carte 1298.
- En cours :
  - relecture G4 (m3/v4-g4 @7d9b5b0033, 198000 à 198500, clés AUS ; ordre 198100 avant 198400) ;
  - MOBIL-A (m3/mobil-a) et MOBIL-B (m3/mobil-b), base ec1f65c688 : à fusionner sur train58.
- Décision produit ouverte : C48 (geste « Anforderung zu dieser Nachricht »).

## 19:35Z — PASSATION à un autre compte (ordre de la propriétaire)
Voir UEBERGABE-1130.md et PROMPT-UEBERGABE-M3.md. Outils copiés dans travail/M3/outils-1130/.
