# R9 · team:gesendet_zurueckziehen_1121 — STAGING seul

**Verdict : IMPOSSIBLE au staging tel qu'il est** — le compte MA r9 ne voit pas son propre Antrag dans Team › Für dich › Gesendet, que la clé soit AUS ou AN. La feuille de détail (où vit le bouton de retrait) ne peut donc pas s'ouvrir. Le retrait n'a pas été cliqué : **aucune écriture de retrait**.

Version servie : `index-Cs82zpVv.js` pendant tout l'essai (le début de la tâche était sur `index-BLOZHjo2.js` ; M6 a redéployé avant mes essais). Clé présente dans le paquet (morceau TeamMaB1-*.js).
Clé avant : absente (= AUS). Clé après : `an` (laissée). `abwesenheit:selbstrueckzug` = `an` au staging, lue et **pas changée**.

## Ce qui a été fait
1. Préparation (compte r9-ma-1118, MA fictif, largeur 390) : aucun Antrag r9 n'existait au staging (0 sur 88). Dépôt d'**un** Urlaubsantrag fictif par la porte normale (« Antrag stellen » › « Urlaub & Abwesenheit »), du 15.03.2027 au 16.03.2027, note « R9 Test 1122 (fiktiv) ». Écritures de ce dépôt : `app_state_eigen_schreiben_eintrag` (state:antraege), `team_eingang_melden`, `glocke_senden` (avis `antrag_neu` à la Disposition). Il est en base, statut `eingereicht`, id a1795347289288-wckekm.
2. AUS : Für dich › **Gesendet · 0** « Noch nichts gesendet ». Aucun bouton de retrait. 0 écriture. Console 0, HTTP ≥ 400 : 0, scrollWidth = 390.
3. AN : la même chose — **Gesendet · 0**, aucun bouton, 0 écriture, aucune erreur, aucun débordement.

## Cause (lue au staging, lecture seule)
- Le MA lit `state:antraege` par sa part (`kv_tabellen_lesen` → quelle `eigen` → `app_state_ma_antraege_sicht`).
- Au staging, `read_from.antraege_eigen_strikt` = `ein` : un Antrag n'est « le sien » que par son `maId`. Le repli par le nom est coupé.
- L'Antrag écrit par le formulaire MA n'a **pas de champ `maId`** (champs : id, art, typ, von, bis, name, detail, status, erstellt). Il est au nom exact de la fiche liée au compte (au5rgz4), mais le nom ne compte plus sous strikt.
- Conséquence hors de cette clé : sous `antraege_eigen_strikt = ein`, un MA ne voit pas l'Urlaubsantrag qu'il vient de déposer (Gesendet · 0). **À vérifier pour la prod avant d'allumer** (je n'ai pas lu la prod). Si la prod a la même valeur, la clé n'aura rien à montrer pour les nouveaux Anträge.

## Ce qui débloquerait l'essai (non fait, pour ne pas toucher d'autres clés ni le blob partagé)
- soit un Antrag r9 qui porte `maId` = l'id de la fiche du compte (une écriture dans le blob partagé state:antraege) ;
- soit `antraege_eigen_strikt` éteint le temps de l'essai (clé hors périmètre).
Dans les deux cas, l'unique écriture mesurée serait ensuite le clic de retrait (`app_state_eigen_schreiben_eintrag`, statut → storniert).

## Reste au staging
- L'Urlaubsantrag fictif r9 (mars 2027) reste `eingereicht`. Je ne l'ai pas supprimé (pas de DELETE). La Disposition peut le refuser, ou il servira au prochain essai.
- 1 avis `antrag_neu` à la Disposition.

Scripts et sorties : r9-1122/k2/ (k2.cjs, lese.cjs, shots/aus-390.png, shots/an-390.png).
