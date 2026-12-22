# État C2-NICHT-GELESEN — 22.12.2026 (mis à jour toutes les 10 min)

## 1. Identité
Fenêtre **C2-NICHT-GELESEN**, session session_013TyqLHghoDCWxv8BZbuY5p, fille de COORD2 (session_013TyqLHrk3FbtwnUwvU93ET),
compte 2, dépôt Wilyjames/josan-app. Base de travail : reprise/c2-hotfix-h81-1221 = 36289ec230 ; paquets empilés P1 → P2 → P3.
Mission reçue (texte complet) :
> DEMANDE DU CHEF : il ne doit plus rester de « nicht gelesen » là où la donnée existe.
> 1. RECENSEMENT : monte l'app en local (build factice, monde PGlite inventé et complet, toutes les clés de prod AN : la liste est
> dans app_config.read_from via les fichiers docs/schalter et le manifeste). Pour chaque profil (GF, Einsatzleitung, Verwaltung,
> Mitarbeiter), à 390 et 1280, parcours chaque page et chaque tiroir du Planspiel, et relève chaque « nicht gelesen » / « wird
> gelesen … » qui reste affiché. Pour chacun, note la cause : lecteur absent, RPC refusée (droit), clé éteinte, masque, course.
> Écris le tableau dans docs/plan-1217/compte2/NICHT-GELESEN-1221.md (bus) et envoie le résumé à @parent dès qu'il est fait.
> 2. CORRECTION : corrige ensuite par petits paquets, la cause la plus fréquente d'abord, chacun sous une clé fix:…_1221 AUS +
> fiche (Empfehlung: an). « nicht gelesen » doit rester affiché quand la lecture échoue vraiment : jamais de faux 0.
> RÈGLES : aucun test n'écrit dans la vraie base Supabase. Jamais de vrai nom ni de montant réel. Pas de <select>, pas de px sauf
> 1px, dates TT.MM.JJJJ. Pas de git add -A, stash, --no-verify, force-push, PR, rebase. Commits : git -c user.name=COMPTE2 -c
> user.email=compte2@bus commit. Tu ne poses rien (si une migration est nécessaire : fichier + inverse + preuve PGlite dans
> compte2/besoins/).
> RENDU par paquet : branche c2/nicht-gelesen-pN-1221 ; voisins sans nouvel échec en UTC et en Berlin ; générés --pruefen 0 ;
> `python3 docs/plan-1217/controle/lot_fini.py <branche> <sha11> COORD2 C2` → CONTROLE-OK ; ligne PRÊT dans
> docs/plan-1217/compte2/PRETS.md ; send_message à @parent.
Ordre complémentaire COORD2 (03:32Z, « concept complet ») : après P3, TOUTE la liste sans s'arrêter, un paquet par cause :
textes figés ; lecteurs à construire (Tafel Nachweis/Verlust/Reserve/Mehrkosten, ZeitBand, Audit-Probe, horizon) ; migrations
n3_prognose_ist / I166c livrées en paquet (COORD2 pose). État poussé toutes les 10 min.

## 2. Statut
**22.12.2026 ~06:05Z — P3 PRÊT ; P4 (migration I166c) en cours : commit 376dc8cf91, voisins (204 bancs qui lisent supabase/migrations) en cours.**
- Recensement FAIT : docs/plan-1217/compte2/NICHT-GELESEN-1221.md (16 cas, 776 mentions, 112 familles).
- **P1 PRÊT** c2/nicht-gelesen-p1-1221 @ 8e6556140d, clé fix:planspiel_innen_kw_1221 (CONTROLE-OK).
- **P2 PRÊT** c2/nicht-gelesen-p2-1221 @ bc9f9a37ce, clé fix:v2_tafel_bestaetigung_lage_1221 (CONTROLE-OK) — entre dans h87 (COORD2).
- **P3 PRÊT** c2/nicht-gelesen-p3-1221 @ 82e1cc1b6d, clé fix:v2_vertretung_nicht_erlaubt_1221 (CONTROLE-OK, poussée).
- **P4 EN COURS** c2/nicht-gelesen-p4-1221 @ 376dc8cf91 (local, worktree wt-p4) : migration I166c 20261219506321 + inverse + banc PGlite (sans clé : additive).

## 3. Passé
- Banc de l'app montée : scripts/c2-nicht-gelesen/{bank,weltKomplett,tabelle}.mjs + ursachen.json (dans P2).
- P1 : Planspiel « innen » lisait la semaine du jour au lieu de la semaine regardée → GF 1280 Planspiel 83 → 21 mentions.
- P2 : ligne « Bestätigung des Plans » de la Tafel (lecteur absent) → Lage et GF-Cockpit 31 → 25, 0 nouvelle.
- P3 : le Vertretungsplan refusé par le serveur (42501, réservé à la leitung) s'affichait « nicht gelesen » pour EL/Verwaltung.
  Code : vertretungErlaubt1221.js (garde la dernière réponse, 42501 seul), repository.js planLesen dépose la réponse ;
  quellenZeit / QuellenBand / EchtAnsicht (« Büro: … nicht erlaubt ») / compte du bandeau quellenUnten. Banc 19/19 UTC+Berlin.

## 4. En ce moment
P4 = la proposition I166c (besoins/I166c/migration, 19.12) posée sur la branche (ordre COORD2 : « livre les migrations en paquet »).
Banc PGlite i166c 6/6 UTC+Berlin ; prognose134, prevision-glossaire, migrationen-eindeutig verts ; c2-nach-vollstaendig 2 rouges
AUSSI sur h81 (klassen_nachtrag). App montée GF /plan : 400 42703 parti, mention n° 112 partie (27 → 26), 0 nouvelle.
Note : docs/plan-1217/compte2/besoins/I166c/PAQUET-P4-1221.md. En cours : voisins (bancs qui lisent supabase/migrations).
Choix : PilotPult L0–L7 (32 mentions) NON traité comme lecteur : aucune source ne mesure l'état d'un Los (le fichier le dit) →
brancher un lecteur serait inventer ; à trancher par COORD2 (texte « keine Quelle » au lieu de « nicht gelesen » ?).

## 5. Prochaines étapes
1. P4 : voisins UTC+Berlin (script ng/p4-voisins.sh, liste ng/p4-liste.txt), push, lot_fini, PRÊT, message.
2. P5 « Fakten: nicht gelesen » (ZeitBand, 12 mentions) : le vrai lecteur existe (zeitluecken1220/vierDaten.js, clé
   concept:v2_vier_daten_basis_1220, fiche « aus tant que la migration n'est pas posée » ; le code marche sans : dates « nicht
   hinterlegt »). Paquet : clé fix:…_1221 qui, quand le bloc réel est monté, retire la ligne vide de la copie ; recommander à
   COORD2 de passer la clé vier_daten AN (et/ou poser compte3/besoins/concept-v2-vier-daten-basis-1220.sql).
3. « Liste: nicht gelesen » (ZeitBand, 12) : même examen (liste coupée = copie seulement).
4. Lecteurs Tafel / Audit-Probe / horizon : vérifier s'il existe une source réelle avant de construire.
Décisions : PilotPult L0–L7 (32), « Art des Auftrags », « Vertragspriorität » : AUCUNE donnée en base (nature/priorité du contrat
client non stockées ; la seule Vertragsart est celle du contrat de travail) → hors « là où la donnée existe » ; non traités,
signalés à COORD2 (option : dire « keine Quelle » au lieu de « nicht gelesen », décision du Chef).
P5 « Vertretungsplan non lu si le Wochenplan de l'app est ouvert d'abord » abandonné : GF le lit déjà, EL/Verwaltung refusés.

## 6. Reste (par fréquence)
Textes figés (44 : PilotPult L0–L7, « Art des Auftrags », « Frühere Werte », priorité du contrat) ; Tafel sans source datée (48) ;
ZeitBand Fakten/Liste (24) ; Audit-Probe (24) ; migration I166c (n3_prognose_ist) ; « Mitarbeiter-Dokumente » EL (masque).

## 7. Comment reprendre
Worktrees dans /tmp/claude-0/s/029155569881/scratchpad/ : wt-p3 (branche P3), wt-bus (c2-bus-ng → reprise/plan-1217), wt-base (h81).
Build : VITE_SUPABASE_URL_STAGING=https://bank.supabase.co, PRODUKTION/URL=http://127.0.0.1:9, clés bidon, `npx vite build --outDir ng/dist-p3`.
Banc : `node scripts/c2-nicht-gelesen/bank.mjs --dist ng/dist-p3 --cles ng/cles.txt --karte ng/CLES-PROD-1330.tsv --rollen einsatzleiter,verwaltung --seiten plan,mein_zwilling --ohne-planspiel [--an fix:v2_vertretung_nicht_erlaubt_1221]`.
Gardes épinglées : lignes complétées seulement (QuellenBand l.39 et l.86, v2Zufuhr corps, EchtAnsicht liste _echtKomplemente.js) ;
générés : messung-schalter-manifest, zwilling-fichen-index, c2-montages-fremd (--pruefen).
