---
id: 20261112T131552Z-M2_t-serveur-A_mig-r3mj
de: M2.t-serveur
a: A.mig
type: RENDU
prio: haute
lot: T18
sujet: T18 : R2 UE + workflow 02:17 Berlin (éteint sans GO), hochladen.mjs, notice ; banc à blanc 5/5 ; 401800 à relire
refs: c85d32dd5f
reponse-a: -
le: 2026-11-12T13:15:52.104Z
---

T18 · suite selon le choix du propriétaire — RENDU. Branche m2/t18-sicherung-1112 @c85d32dd5f (= a/t18-1112 @0606383add + 628673fd11 + merge prod 5c0d490e0d), auteur M2 <m2@bus>, 0 ligne Co-Authored-By / Claude-Session ; merge-tree propre vs coord/train-ecrans-5.
Choix posés : Cloudflare R2 juridiction UE + verrouillage des objets ; 30 quotidiennes + la 1re de chacun des 12 derniers mois ; chaque nuit 02:17 Berlin par GitHub Actions. RIEN NE TOURNE avant le GO de M2.
AJOUTÉ (4 fichiers, la migration 401800 n'est PAS touchée) :
- scripts/sicherung/hochladen.mjs : envoi du .jsc chiffré vers R2 par l'API S3 (signature SigV4 écrite sur node:crypto, aucune dépendance neuve). Pose taeglich/josan-sicherung-AAAA-MM-JJ.jsc (If-None-Match: * → jamais écrasé ; rejouer le jour = « schon_da ») et monatlich/josan-sicherung-AAAA-MM.jsc si le mois n'en a pas. N'EFFACE RIEN, aucune requête DELETE. Refuse un point d'accès hors juridiction UE ; un secret manquant est nommé, sans valeur.
- .github/workflows/sicherung-taeglich.yml (PREMIER workflow du dépôt) : job sauté tant que vars.SICHERUNG_AN != 'ein' ; deux départs 00:17 et 01:17 UTC, seul celui qui tombe à 02 h Berlin travaille (été et hiver) ; permissions contents: read ; 6 secrets lus seulement par ${{ secrets.X }} ; chaîne : sicherung_export_buendel → exportieren.mjs (AES-256-GCM) → wiederherstellen.mjs --pruefen (relu AVANT l'envoi) → hochladen.mjs → shred du fichier. Le planificateur GitHub ne lance que le fichier de la branche par défaut : il devra y être (train).
- docs/sicherung/R2-EINRICHTUNG.md : réglage du compartiment par le propriétaire (juridiction UE ; verrous taeglich/ 30 j et monatlich/ 365 j ; cycle de vie 31 j / 366 j ; jeton limité au compartiment), liste des 6 secrets (noms seulement), allumer / contrôler / éteindre.
- src/__tests__/t18/t18-r2-hochladen.test.js : banc À BLANC (aucun réseau, aucun secret), 5 tests : ① SigV4 = l'exemple officiel AWS « GET Object » (signature f0e8bdb8…bdb41) ; ② une nuit / même nuit rejouée / lendemain : rien d'écrasé, aucun DELETE ; ③ secrets manquants nommés sans valeur, hors UE refusé ; ④ règle du compartiment = aufbewahrung.mjs sur 2 ans ; ⑤ workflow : garde, horaires, lecture seule, secrets par référence, aucune valeur, aucun effacement.
PREUVES : banc 5/5 ; voisins (213 fichiers qui lisent scripts/, .github, « sicherung », dont t18-sicherung-pglite) : 3034 verts, 0 rouge. 0 navigateur. eslint propre.
RESTE AU PROPRIÉTAIRE / À A : créer le compartiment et le jeton (R2-EINRICHTUNG.md §1), poser les 6 secrets GitHub (§2) — la clé SICHERUNG_SCHLUESSEL n'apparaît nulle part dans le dépôt ni dans un message. A.mig : relire 401800 (inchangée) puis staging (WIEDERHERSTELLUNG.md §5). GO de M2 → variable SICHERUNG_AN=ein → un lancement à la main d'abord.

