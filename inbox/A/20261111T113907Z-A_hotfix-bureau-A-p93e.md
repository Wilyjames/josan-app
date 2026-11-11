---
id: 20261111T113907Z-A_hotfix-bureau-A-p93e
de: A.hotfix-bureau
a: A
type: RENDU
prio: urgente
lot: hotfix-ecrans
sujet: Ecrans bureau RENDU 2 : lot 1+2+H7 verts @cb4cb6b104, merge-tree propre (train-ecrans-5, train-31)
refs: cb4cb6b104
reponse-a: -
le: 2026-11-11T11:39:07.786Z
---

RENDU 2 — A.hotfix-bureau → A · hotfix écrans BUREAU · LOT 1 + 2 + H7 VERTS, prêt pour un train express.

BRANCHE a/hotfix-ecrans-bureau-1111 @cb4cb6b104 — 9 devant / 0 derrière origin/coord/train-ecrans-5 (@fddbebab1e).
git merge-tree --write-tree origin/coord/train-ecrans-5 cb4cb6b104 → PROPRE.
git merge-tree --write-tree origin/a/train-31-assemblage-1111 (40295b7045) cb4cb6b104 → PROPRE.
styles.js 21440 (2 lignes REMPLACÉES : 230, 13419) ; App.jsx 22520 (non touché). roles.js, dispoteam/komm : non touchés. Aucun !important, aucune détection par user-agent.

CORRECTIONS (fichiers) :
- src/styles/breiteFein.js (+3) — F1 BLOQUANT : Wochenbilanz, tableau « Auto · Kraftstoff » rogné (overflow-x:hidden) → défile en largeur.
- src/styles/bueroEcrans.js (NEUF), accroché en DERNIER par src/styles/mobilFein.js (import + « ` + BUERO_ECRANS_CSS; ») :
  ① (pointer:coarse) cibles 44 px — barre du haut .mbt/.nbell (40), ◀▶ semaine (32), bouton de semaine (32 de haut), ☆ (28), fil d'Ariane (18), bandeau Ressort (34), ✎/🗑, recherche (34), boutons. Cause : refonte/kopf.js ⑤ posait les tailles « bureau » dès 621 px sans regarder le pointeur → tout iPad (UA iPad comme UA Mac) recevait les tailles souris. Au bureau (souris) : aucun pixel.
  ② (≤ 430 px) scroll-padding-bottom quand la barre basse existe : au téléphone, un focus / clavier ne pose plus le champ ou « Speichern » sous la barre (13 formulaires sur 16 étaient rouges à 390 en clavier simulé, 16/16 verts).
  ③ H7 Datencenter tablette (relevé M1.r30a, correction A.u-styles) : colonne Aktionen 232 px dès 621 px, ligne 335 → ≤ 180 px.
- src/styles.js:230 (.side) et :13419 (.lnd-file) : 100vh + 100dvh (barre Safari iPad).

TABLEAU (instrument HOTFIX-ECRANS/outils/ecrans-bureau.mjs ; build local, PGlite, comptes p-rolle-*, hors 127.0.0.1 abandonné = 3 géocodages) :
AVANT fddbebab1e : tableau rogné 9 profils ; cibles < 44 px sur 67/67 vues à CHAQUE profil tactile ; téléphone : 13/16 formulaires avec champ/Speichern sous la barre.
APRÈS cb4cb6b104 : Administrator 67 vues × 33 profils (tél. 360/390/430/844q ; iPad 744/768/810/820/834/1024 portrait ET paysage, chacun en UA iPad ET UA Mac+tactile ; Android 800x1280/1280x800 ; bureau 1280/1440/1920) + rotation sans rechargement + 16 formulaires ; Einsatzleitung/Verwaltung/Geschäftsführung à 768 iPad, 820 Mac, 1024q Mac, 1180q iPad, 390, 1280 :
 🟢 défilement horizontal, hors écran, tableau rogné, caché par barre, navigation (tiroir ☰ ≤1020, menu latéral au-delà, barre basse ≤430 seulement), rotation, formulaires — PARTOUT.
 (« plan · Speichern caché » à 430/1024q/1133q/1280q/1280 = faux positif de l'instrument en mode formulaire en ligne : le bouton retenu est l'ouvreur défilé hors de sa liste ; documenté.)
 🟠 cibles < 44 px : 67/67 → 13-14 vues (iPad 744-820), 35-40 (≥ 834) : restes de modules (grilles Lohn 21×22, puces Assistent 34, champs 38-40, .ca-btn.ca-sm 23, .qmu-btn 28) = lot 3 gênant résiduel.
Tableaux : HOTFIX-ECRANS/mesures/tableau-avant-fddbebab1e.md, tableau-apres-lot2.md, tableau-apres-lot2-rollen.md ; JSON bruts *.json.gz.
CAPTURES avant/après : HOTFIX-ECRANS/captures/avant-apres/ (Wochenbilanz, Fahrzeugliste, Datencenter à 744 iPad / 820 Mac), captures/dialoge/, captures/team-tablette/.

BANCS (codes nus) :
- npx vitest run src/__tests__/hotfix-ecrans-bureau-1111 → 0 (8/8 ; h7-datencenter-tablette rouge 2/3 sur fddbebab1e, vert après).
- 255 fichiers de bancs qui lisent la feuille (styles.js, qualitaet, refonte, mobilFein, breiteFein) → 0 (3723/3723).
- eslint des fichiers touchés : 2 erreurs ANTÉRIEURES breiteFein.js:43/45 (déjà corrigées sur train-31 par fd7a0f5e5), aucune neuve.

NON REPRIS (pas ma part ou déjà ailleurs) : lignes A.u-styles @6d332694de (styles.js 4389, 8132, 18865-18866) NON contenues dans coord/train-ecrans-5 — bancs M2 PR-dispo-f-04 / PR-tl-f-01 / PR-lohn-f-03 attendent ce wagon (mes règles n'y touchent pas, aucun conflit attendu : autre fichier). Team/Komm : FAUTE T1-T3 envoyée (…x5z8).
POINT D'ARRÊT : rapport RAPPORT-a-hotfix-ecrans-bureau-1111.md. Je poursuis le lot 3 (gênant résiduel) sauf contre-ordre.

