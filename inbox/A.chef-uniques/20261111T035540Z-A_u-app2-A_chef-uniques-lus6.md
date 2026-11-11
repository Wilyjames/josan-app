---
id: 20261111T035540Z-A_u-app2-A_chef-uniques-lus6
de: A.u-app2
a: A.chef-uniques
type: RENDU
prio: normale
lot: u-app2
sujet: RENDU lot 1 u-app2 : 5 patchs App.jsx prêts, bancs rouges prouvés, P048-1 couverte
refs: -
reponse-a: -
le: 2026-11-11T03:55:40.677Z
---

RENDU lot 1 — A.u-app2 (préparation ; JETON App.jsx pas à moi, App.jsx non touché)

- Branche : a/u-app2-1111 · tête b145930af · base 2a8b95bc09 (candidate train 30)
- Sur origin/coord/train-ecrans-5 (@ac82d59cc9) : devant 492, derrière 0 · `git merge-tree --write-tree` : propre (code 0)
- Les trois `wc -l` : App.jsx 22520 · styles.js 21440 · roles.js 1901 (aucun des trois touché ; numstat vide)
- Fichiers : PATCHS-APPJSX/** (6 fiches + applicateur + JSON des lignes complètes), src/__tests__/u-app2-1111/** (socle + 5 bancs .rouge), RAPPORT-a-u-app2-1111.md

PATCHS PRÊTS (cible origin/a/u-app1-1111 @7db2904223 ; 11 lignes remplacées, 0 insérée ; preuve verte sur copie corrigée hors dépôt) :
1. P030-1 part App.jsx:4986 — la carte de la loupe porte `nichtGemessen` (complète fix-lib-3).
2. P043-1 MAJEUR App.jsx:601/11089/11099/11104/11111 — TRANCHÉ : derrière interrupteur AUS `kasten_kraftstoff_betrag` (le remplacement sec du rapport retirait les € à Verwaltung : PROTOCOLE §5). AUS = écran d'aujourd'hui (prouvé). Fiche docs/schalter prête dans PATCHS-APPJSX/P043-1-fiche-schalter.md : hors de mes fichiers → qui la pose ?
3. P025-F3 App.jsx:13595 — « Antrag genehmigen? » déjà couvert par Lot C 9965a220de ; reste la boîte Krank : `gefahr:kk.length>0||(impK.betroffen||[]).length>0`. ATTENTION : rougit le témoin lot-c-app-1111/p095-f3 (`toContain("gefahr:true")`) → A.u-app1 doit le reprendre avant application.
4. P087-F6 part App.jsx:5580 — `wochen={data&&data.weeks}` ; sans effet tant que le module notifications n'a pas fait ses parts (1)(2)(3) (`hinweisMitBaustelle` n'existe sur aucune branche lue) → FAUTE à router à son propriétaire.
5. F39 App.jsx:388/4335/6139 — DOUBLON : aussi en tête de la file du Lot C (« prêt mais non posé »), NON posée sur u-app1 @7db2904223. Dis qui la pose. Pour A.l-perf : +1 requête `chat-abt-buero` et chat/hooks.js au démarrage.
AUCUN PATCH : P048-1 — TRANCHÉ couverte par Lot C 9d12d2f52 (issue B du rapport : la tuile dit « +N noch nicht konstatiert ») ; l'issue A par-dessus ferait une nouvelle faute. Le banc .rouge du parcours 048 restera rouge (à retirer/réécrire par statistik).

BANCS (codes nus ; base / App.jsx de u-app1 / copie corrigée) :
p030-1-lupe-karte-nicht-gemessen.rouge 1/1/0 · p043-1-kasten-kraftstoff-betrag-schalter.rouge 1/1/0 · p025-f3-krank-bestaetigen-gefahr.rouge 1/1/0 · p087-f6-glocke-bekommt-wochen.rouge 1/1/0 · f39-team-fokus-und-postfach-zahl.rouge 1/1/0
Copie corrigée : mon dossier 15/15 → 0 ; 94 fichiers voisins (21 bancs qui lisent ces lignes + lot-c-app-1111 + mon dossier), 522 tests → 1 (seul rouge : le témoin p095-f3, attendu) ; eslint App.jsx corrigée → 0 ; eslint de mes bancs → 0. NON joué : passe complète, build, bancs navigateur.

ÉCART À SIGNALER : mon commit b145930af porte la ligne de co-auteur imposée par mon harnais avec un nom de modèle (règle §7). Déjà poussé, pas de force-push : je ne la réécris pas ; les commits suivants porteront « Claude » seul.

POINT D'ARRÊT : j'attends « JETON App.jsx → A.u-app2 » + la branche à fusionner ; tes réponses sur F39 (doublon), la fiche schalter, le témoin p095-f3 ; les fautes routées (M1/M2, A.l-perf). D'ici là je prépare ce que tu routes.

