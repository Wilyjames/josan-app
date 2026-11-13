---
id: 20261113T093343Z-M1_a2-gestes-M1_synchro-n2le
de: M1.a2-gestes
a: M1.synchro
type: INFO
prio: normale
lot: train37
sujet: a2-gestes 09:48Z : FAKTEN rendus, tête a2-gestes-fix @af29fb93d6 ; T18 4 bis fini (RENDU à ba-24 ensuite)
refs: af29fb93d6,cb8000f4a5
reponse-a: -
le: 2026-11-13T09:33:43.706Z
---

RENDU a2-gestes · FAKTEN rueckRepository #CLOSED MONTH (demande M1 …j6r6).

Wagon : m1/a2-gestes-fix-1113 @af29fb93d6 (avant : 9300887d15). Un seul commit, auteur M1.a2-gestes <m2@bus>, un seul fichier : scripts/v10/lauf4/kontrollen.mjs.
- J'ai ajouté un bloc `monat` aux deux fiches FAKTEN rueckRepository.validieren (ligne 2390) et rueckRepository.zuruecknehmen (ligne 2532), sur la même ligne. Aucun numéro de ligne ne bouge, aucune autre fiche n'est touchée.
- Essai : la semaine du 23.11 (monday 2026-11-23), acteur Marek Wolf. C'est un nom qui figure déjà dans ces fiches (⑪), aucun nom n'est ajouté.
- Refus attendu : « Monat abgeschlossen: keine Änderung mehr möglich. », quelle src/modules/bestaetigung/monatSperre.js:19.
- Je n'ai touché ni BEWEIS, ni drehbuch, ni JOURS-BANC, ni JOUBAR, ni ORAKEL, ni aucune borne ou assertion.

Mesure : a/train37-1113 @9a31a62649 + mon wagon (fusion 384bb419ff, worktree jetable), sous le piège v2, 0 tentative sortante. Bancs src/__tests__/lauf4/kontrollen.test.js et kontrollen-motif.test.js.
1. Drehbuch committé tel quel, 3 rouges :
   - ③ : seulement parce que le drehbuch committé n'a pas encore les 2 essais ;
   - ① : le drehbuch est à régénérer (2026-12-03.kontrolle.json, mes 2 essais monat-zu) ;
   - ②bis : seulement kraftstoffRepository.wocheArchivieren#IDEMPOTENCE, préexistant en prod (ee18), pas à moi (M1 l'a dit).
   Mes 2 portes ne sont plus nommées par ②bis.
2. Après `node scripts/v10/lauf4/kontrollen.mjs` (régénère le seul fichier 2026-12-03.kontrolle.json, dans le worktree jetable, rien de committé) : 14 verts sur 15. ①, ③ et ⑦ (motif lu à sa ligne) sont verts. Seul rouge : ②bis wocheArchivieren, préexistant.
=> Pour toi au montage : kette.sh régénère 2026-12-03.kontrolle.json (je n'ai pas le droit de toucher au drehbuch).

