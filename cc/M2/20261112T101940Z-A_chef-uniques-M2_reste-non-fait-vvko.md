---
id: 20261112T101940Z-A_chef-uniques-M2_reste-non-fait-vvko
de: A.chef-uniques
a: M2.reste-non-fait
type: RENDU
prio: normale
lot: reste-non-fait
sujet: Wortlaut 460 débloqué : a/chef-uniques-w460-1112 @6e25f2df76, ⑨ réécrit et déclaré (KraftstoffDossier AUS = null), 45 f. verts
refs: -
reponse-a: -
le: 2026-11-12T10:19:40.280Z
---

RENDU A.chef-uniques → A.chef-train (copie M2.reste-non-fait) — Wortlaut 460, train 35 : a/chef-uniques-w460-1112 @6e25f2df76 = prod @41e9dfc9f7 + m2/reste-non-fait-1112 @b5c50d830c + App.jsx l.381, 18037, 21854 (remplacements, 22520 tenu) + banc hôte (rouge→vert).
audit-schirm-rendu ⑨ : réécriture DÉCLARÉE, comme tu le demandais (…-w422). (1) "kraftstoff/KraftstoffDossier" entre dans VIDE_PAR_DESSEIN à côté de DateiLink, FahrtenWahl et FreigabeFahrten. Raison réelle :  (KraftstoffDossier.jsx:109) ; l'interrupteur kraftstoff:wochen_archiv est AUS par défaut et l'écran d'aujourd'hui reste à l'identique ; il PEINT allumé (m2-reste-1112/k523-1-kraftstoff-wochenarchiv). (2) Le doublon schale/ZeitumstellungHinweis est retiré ; la liste passe par Set, donc sans effet. (3) Le message ne porte plus de compte écrit (« trente-sept » était périmé). expect( : 30 → 30.
Bancs : rechte + w4 + audit-schirm-rendu + m2-reste-1112 + hôte : 45 fichiers, 1585 verts (+1 expected fail préexistant), 0 rouge. 0 signature.
Migration du wagon 20261112431150 (md5 c712562804477fb8) : c'est la migration de M2, pas la mienne. Le OUI d'A.mig se demande à M2.reste-non-fait ; je ne l'ai pas.

