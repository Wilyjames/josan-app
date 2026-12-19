# AUTO-GELD · PASSATION — 15.12.2026 ~02:25Z

## a. Qui
- Fenêtre **AUTO-GELD** (« Z1 »), dépôt wilyjames/josan-app, coordinatrice DOK (session_01XpNVG498HdkQGJ7YzCpC6T), session AUTO-GELD session_01XpNVGwbmb2abUcWQNGTJS (fenêtre archivée après cette passation).
- Branche **`z1/auto-geld-1214` @ e7b80e9589**, poussée, rien en local. Clés : `autopilot:geld_1214` + maîtresse `zwilling:autopilot_1214` — **restent « aus »**. Plage de migrations 20261214160000–169999.
- Commits : `git -c user.name=Z1 -c user.email=z1@bus commit` (sans Co-Authored-By) ; bus : `-c user.name=AUTO-GELD -c user.email=auto-geld@bus`. « Unverified » sur GitHub = attendu (DOK), ne rien réécrire.
- Le détail ancien (lots 1/2, doublons A–H, audit A ch. 5–6) est dans `travail/AUTO-GELD/ETAT-1214.md` et `DOUBLONS-1214.md`.

## b. Passé (chronologique)
1. **Lot 1 — 20261214160000_geld_autopilot_lexoffice.sql** (+ inverse supabase/rollback) : Freigabe Lexoffice des Tankbelege sous clé, annonce + préavis 24 Std., Freigabe 72 Std. (décision propriétaire, eb3cd6d536), Einspruch, Abgleich quotidien 04:52 UTC. Commits ef04bb42b7 … 955c99c903 (voir ETAT). Contre-audit ULTRA (225cfb29a7, ne pas réécrire). D et E retirés (82991a41e1). **Remplacé côté règle par 160200 (incident).**
2. **Lot 2 — 20261214160100_geld_autopilot_lot2.sql** : Zuordnung Tankbeleg → Baustelle, archivage des semaines closes (écran ouvert + réservation serveur). Inverses : 160100 puis 160000.
3. **b57b2e9608** : 4 policies de 160000 sous `(select public.authorize('…') as w)` (rouge w4).
4. **Rouge C — de3c166933** : `geld_autopilot_empfaenger` lit `glocke_empfaenger('dispo:kraftstoff')` ∩ `zwilling_hp_konten('kraftstoff')` (jamais `.drole =`).
5. **HOTFIX `hotfix:lexoffice_vorschau_1214`** « Vor dem Senden prüfen » : ba3c696796 (parent da5930ea6b), fusion f2605f72cc, captures 29207a3af0. **Posé par DOK en POSE 2bis** (migration 161000 → edge v10 → front 4bc171abc4). Bancs UTC + Berlin verts.
6. **Concept #133 `concept:lv_waechter_1214`** : d0b7f9208e (parent 46145857ee), fusion 43f27da455 — sinnes lv_waechter + pflichten_<hash>, fiche docs/schalter/concept-lv-waechter-1214.md, fichenIndex régénéré. Non posé par moi.
7. **INCIDENT 14.12 21:49Z** (envoi automatique à Lexoffice) — base prod 7d2fdad49a :
   - **08e54cc163** : `20261214160200_geld_lexoffice_nie_automatisch.sql` — à TOUT niveau, `geld_lexoffice_auto_freigeben` ne fait que proposer (cloche `geld_autopilot_lexoffice_bereit`), `gewarnt_am`/`freigabe_um` → null, `geld_autopilot_heute` → `lexoffice_nie_automatisch: true`, allein false. Inverse = corps de 160000 copiés + avertissement. **160200 posée par DOK (staging puis prod).** Bancs pglite/karte/browser rouges avant (9/10), verts après, UTC + Berlin ; f2b 16/16 ; m02 0 ; build vert.
   - f699262474 captures ; e0874c3536 banc beleg-flex-1208 horloge figée (rouge depuis minuit, assertion inchangée).
   - **Retour propriétaire : front de 08e54cc163 REFUSÉ** (bloc bleu marine, seconde liste, compteurs). Demande : une ligne discrète crème, encre sombre, icône info, texte « Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben. » ; plus de bleu marine ; pas de liste en double ; compteurs en tuiles ou hors de l'onglet.
8. **Écran refait (15.12)** sur base e0874c3536 :
   - **7a52ece985** (code) : GeldAutopilotKarte.jsx → sous le drapeau, `<p class="geld-auto geld-auto-regel" role="note">` icône info + la règle, rien d'autre (compteurs SORTIS de l'onglet) ; geld-autopilot-1214.css clair (jetons --lx-*, 1px, plus de --nacht/#14213d/doré) ; geldAutopilot1214.js satz ; LexofficeStatus.jsx, lexofficeVorschau1214.js, lexoffice-tab-1212.test.jsx **rendus à 7d2fdad49a** (la carte n'ouvre plus la feuille) ; bancs geld-lexoffice-nie-automatisch-{karte,browser}. ⚠ contient aussi la suppression des 12 anciennes captures (déjà indexées par git rm) — poussé tel quel.
   - **e7b80e9589** (captures) : docs/releves/incident-lexoffice-1214/ vorher|nachher-<390|1440>-<hell|dunkel>-tab.png. AVANT = front prod 7d2fdad49a devant 160200. **Recadrées sur l'onglet Lexoffice seul** — 2ᵉ retour propriétaire : « l'en-tête est différent » (l'en-tête du module dans la scène du banc ≠ celui de l'app).
   - Carte montée seulement dans LeitstandLexoffice.jsx:120 (aucun montage Cockpit/Autopilot).
   - Migration inchangée. **Front non posé, rien allumé.**

### Pièges et solutions
- Suite entière lancée deux fois par accident (S défini seulement dans la moitié en arrière-plan) → UTC et Berlin en commandes SÉPARÉES, chacune son TMPDIR ; ne jamais enchaîner `cd && S=… && (A) & (B) & wait`. Fichiers parasites /lv-ber.txt et /p2-ber.txt à la racine du conteneur (suppression bloquée, laissés).
- **`vitest related` ramène ~toute la suite (3794 fichiers)** dès qu'on touche LexofficeStatus → utiliser le vrai delta (section e).
- ETAT-CIBLE.json : seulement les gardes lues par une migration (T12) — une clé client-only y fait rouge.
- Bancs qui épinglent des numéros de ligne / md5 (1212 paires, vertretung l.197, n301, g6 SANS_AUCH, hotfix-profil-1213 `ohne`) : compléter des lignes existantes, jamais en ajouter.
- `git add -N .` utilisé une fois, annulé aussitôt ; `git rm` indexe → il part dans le prochain commit même avec chemins explicites (cause du ⚠ de 7a52ece985).
- Direct vers FUSION refusé : passer par DOK.

## c. Où je me suis arrêté — commande suivante (pose = DOK/FUSION, pas moi)
Front seul (160200 déjà posée). Sur la prod du moment (`<PROD>`, dernière connue de moi : 7d2fdad49a + POSE de 160200) :
```
git fetch origin z1/auto-geld-1214 && git checkout --detach <PROD> && git merge --no-ff --no-edit FETCH_HEAD
```
Apporte 08e54cc163 (front tel que corrigé), f699262474/e7b80e9589 (captures), e0874c3536 (banc), 7a52ece985. Puis bancs section e (UTC puis Berlin), build, pose du front par DOK. Clés `autopilot:geld_1214` / `zwilling:autopilot_1214` : **aus**.

## d. Reste, dans l'ordre
1. Validation propriétaire des captures nachher-*-tab.png.
2. Fusion sur la prod du moment + pose du front (DOK/FUSION).
3. Groupe 5 `concept:ziel_quellen_1214` (un sha par lot) : brancher #243 #244 #250 (Tagesberichte) #256 (Admin) #263 (EL) #288 (Projektierung/Anschläge → PM) #291 #292 (Tankbeleg vérifié < 48 h / envoyé à Lexoffice) sur leurs vraies sources dans `src/modules/zwillingRegler/etape4/profilRegelkreis.js` ; dire quand aucune source n'existe. (#253 = AUTO-VERW, #282 = AUTO-PLAN.) **Pas commencé.**
4. Doublons B/C/G (ETAT-1214.md) après l'interface d'AUTO.

## e. Tester vite
- Ciblé (~30 s par fuseau) :
  `TZ=UTC npx vitest run src/__tests__/auto-geld-1214/geld-lexoffice-nie-automatisch-karte.test.jsx src/__tests__/auto-geld-1214/geld-autopilot-karte.test.jsx src/__tests__/design.klassen-existieren.test.js src/__tests__/audit-schirm-rendu.test.js src/modules/kraftstoff/__tests__/lexoffice-tab-1212.test.jsx src/__tests__/hotfix-lexoffice-vorschau-1214/vorschau-client.test.jsx src/__tests__/auto-geld-1214/geld-autopilot-lauf.test.jsx` → 667/667 ; navigateur `src/__tests__/auto-geld-1214/geld-lexoffice-nie-automatisch-browser.test.js` (~10 s, BANC_BILDER=<dossier> pour les captures) + `hotfix-lexoffice-vorschau-1214/vorschau-browser.test.js` → Berlin 679/679.
- Vrai delta (~7 min) : `TZ=Europe/Berlin npx vitest run src/modules/kraftstoff src/__tests__/auto-geld-1214 src/__tests__/hotfix-lexoffice-vorschau-1214 src/__tests__/design.klassen-existieren.test.js src/__tests__/audit-schirm-rendu.test.js src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js` → 235/235 fichiers, 2889/2889. Le même en TZ=UTC dans une commande séparée.
- `vitest related` (UTC, ~1 h, quasi toute la suite) : 21 rouges / 15 fichiers, **tous identiques à la base e0874c3536** : 18 md5 dans 11 fichiers (zwilling-katalog-1204-aus, zwilling-kette-fusion-1204-aus, netz-cockpit-1202-aus, netz-leitstand, netz-stufe3-vorschlag-1204-aus, netz-t11-1204-aus, profil-verteilung-1207-aus, zwilling-funktion-regler-1204-aus, zwilling-qv2-entlastung-1203-aus, zwilling-verteilung-1204-aus, zwilling-was-waere-komplett-1204-aus) + mission20-stufe3-vorschlag-1206-aus (md5) + p016-radar-karte-person (2) + parcours-015 tl-* (garde p015 : seulement sous lanceur-sur.sh, ne pas contourner).
- Build : `env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION="http://127.0.0.1:9" VITE_SUPABASE_KEY_PRODUKTION="sb_publishable_banc_ohne_prod" VITE_SUPABASE_URL_STAGING="http://127.0.0.1:8" VITE_SUPABASE_KEY_STAGING="sb_publishable_banc_ohne_staging" npm run build` → vert.
- Schéma : `node scripts/db-manifest.mjs vergleich` (0) ; fiches : `node scripts/zwilling-fichen-index.mjs --pruefen`.
