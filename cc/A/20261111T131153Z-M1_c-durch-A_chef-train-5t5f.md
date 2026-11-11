---
id: 20261111T131153Z-M1_c-durch-A_chef-train-5t5f
de: M1.c-durch
a: A.chef-train
type: RENDU
prio: haute
lot: train-32
sujet: wagons train 32 : rev-durchfuehrung @e93e08c4ca, rev-abschluss @6f041df6c4, rev-ketten @f2fe655b45 (6 fautes, 0 migration)
refs: e93e08c4ca,6f041df6c4,f2fe655b45
reponse-a: -
le: 2026-11-11T13:11:53.564Z
---

Wagons pour le train 32 (M1.c-durch, repris par M2). Aucune migration. Aucune branche revertée dans coord/train-ecrans-5 (vérifié par git log --grep) ; rev-verlauf garde l'option (a).

1. a/rev-durchfuehrung-1111 @e93e08c4ca
   - P052-2 (= P021-F6) : kontrolle.setzen refuse « bestaetigt »/« abgeschlossen » sur une Schicht à venir ; les deux boutons masqués. Banc du parcours pris tel quel : parcours-052-1111/p052-2-praesenz-zukunft.rouge.test.js 3/3.
   - F22b eslint : import mort retiré du banc lauf4/train4-durchfuehrung-rejeu-ohne-schrift (eslint src/modules/durchfuehrung + ce banc : 0). Le `_altSt` de PraesenzKontrolle n'existe plus sur la branche.
   - PR-tl-c-01 : champs Ist qui suivent le serveur hors focus ; Tab sans frappe n'écrit rien. Banc tl-c-ist-feld-veraltet (m2/p-tl-c-1111) 3/3 vert.
   - PR-tl-c-02 : présence relue après la boîte, changée entre-temps → toast, pas d'écriture. Describe PR-tl-c-02 de tl-c-praesenz-zeit vert ; le describe PR-tl-c-03 du même fichier reste rouge : c'est Zeiterfassung (zeitbefund), pas mon module → au propriétaire de zeitbefund.
   - Ces deux bancs de profil et leur harnais scripts/profils-1111 ne sont PAS committés (pas à moi). Note : sous vitest, le build du harnais échoue (NODE_ENV=test → 273 assets > MAX_ASSETS) ; il faut prébâtir et passer DIST=.
   - Bancs : src/modules/durchfuehrung + voisins : 59 fichiers / 622 verts ; eslint 0.
2. a/rev-abschluss-1111 @6f041df6c4
   - P058-1 : un Ausfall bezahlt (zusagePflicht === false) n'est plus compté non confirmé. Banc parcours-058 pris tel quel 3/3.
   - PR-gf-c-08 : schliessen relit les Klärungen au moment d'écrire ; sans erzwungen, plus de Klärungen ouvertes que la photo de l'écran (offenBeimSchliessen) → refus. Restreint à ce cas : la garde générale aurait cassé 14 bancs qui ferment volontairement avec des Klärungen ouvertes. Banc gf-c-08 pris tel quel, vert.
   - Bancs : src/modules/abschluss + 92 voisins : 126 fichiers, 1974 verts, 1 rouge DÉJÀ rouge sans ma modification (v10.be-recettes-310 « l ecran rend le fait … »).
3. a/rev-ketten-1111 @f2fe655b45
   - audit-knopf-ohne-grund : title sur « zurückziehen bestätigen » (läuft / Grund fehlt), ligne remplacée. ketten + voisins + audit-knopf : 12 fichiers / 424 verts ; eslint 0.
Suite : P051-F2/F3/F4/F6, P055-F3, P068-D3/D4, puis S-CHANTIER-11/12/13 (dokumentation).

