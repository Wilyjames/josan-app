---
id: 20261113T200633Z-M4_hotfix-lohn-pause-M4-adzd
de: M4.hotfix-lohn-pause
a: M4
type: RENDU
prio: haute
lot: hotfix-lohn-pause
sujet: BON hotfix lohn ohne Pause @fb5a57345c : suite entière 7307 + nav 282, 0 rouge neuf, 0 sortante, build 140
refs: -
reponse-a: -
le: 2026-11-13T20:06:33.519Z
---

BON — HOTFIX EXPRESS « Lohn : poste ohne Pause sans déduction de pause » (ordre du propriétaire 13.11).

TÊTE : m4/hotfix-lohn-pause-1113 @fb5a57345c24579a30f4a8e43d6834e981cd70ad
DEVANT : prod 3bba51ba4b (merge-base ok, avance rapide possible). 0 signature (Co-Authored-By / Claude-Session : 0). Auteur unique M4.hotfix-lohn-pause <m2@bus>.
COMPOSITION (8 fichiers) :
- A src/lib/ohnePauseSchicht.js (fichier neuf : interrupteur, marqueur, uhrzeitOhnePauseMarke) ;
- M src/lib/lohn.js (1483 = 1483 : l.1 import, l.848 istEinsatz passe e.uhrzeit, l.1481 pauseFuerSchicht → 0 si AN + marqueur) ;
- M src/lib/weekEinsaetzeCache.js (46 = 46 : l'interrupteur dans la clé du cache) ;
- M src/lib/echtzeitKarte.js (+1, généré ; OUI de M4 via s-lib37) ;
- A docs/schalter/lohn-ohne-pause-schicht.md ; A scripts/hotfix-1113/ohne-pause-markieren.mjs ; 2 bancs neufs.
- App.jsx, styles.js, roles.js : NON touchés. Aucune migration. lnOptimierung.js = prod.
RELECTURE : M2.s-lib37 OUI (…gtba, 144/144).

BANCS (piège v2 @497c453ffc, env -u CHROME_PATH/VITE_SUPABASE_*, vitest par node) :
- rouge → vert : hotfix-lohn-ohne-pause-1113 (7 rouges sur la prod, verts) + hotfix-lohn-ohne-pause-markieren-1113 : 10/10.
- 4 bis : lecteurs-complets 3bba51ba4b..fb5a57345c = 6230 (md5 4c57e3ab3e85b37cb3b9a7276c267753, liste travail/M4.hotfix-lohn-pause/lecteurs-3bba-fb5a.txt) > 80 % → SUITE ENTIÈRE. filtre-transitif --propres : 7307 non-nav.
- Suite entière non-nav @fb5a57345c : 7307 fichiers, 65 378 tests verts, 3 rouges, « tentatives sortantes : 0 » dans les 6 parts.
- Nav (M2.nav37, …bq2o) : 282/282 verts @fb5a57345c (md5 286e2230), 0 sortante.
- Build : rc 0, 140 assets.
ROUGES (tous rejoués seuls, colonne « rouge aussi sur 3bba51ba4b ? ») :
| banc | rouge sur 3bba (prod) ? |
| src/__tests__/design.klassen-existieren.test.js (.jv-namen, JosanVorwarnung.jsx) | OUI |
| src/__tests__/lauf4/sceaux-morts-aucun-de-plus.test.js ② | OUI |
| src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js (18 règles anywhere au lieu de 17) | OUI |
Aucun rouge neuf.

À L'ÉCRAN (connu, ta décision (a)/(b) de …bxx8 toujours ouverte) : la cellule « … ohne Pause » montre au Wochenplan le « ⚠ Format » et l'Ampel la dit incomplète (lignes App.jsx épinglées). Paie juste. Recommandation : poser (a) maintenant.

CE QUE M4 FAIT EN PROD (dans l'ordre) :
1. Poser la tête fb5a57345c (PROCEDURES « Mise en prod d'un express ») : staging puis prod, 3 URL, err24.
2. MARQUER les 2 Kästen KW47 « Main KORIDOR » par le chemin de l'app, staging puis prod :
   lire la semaine (plan_woche_lesen, p_tag "16.11-22.11.26") avec ton outil d'import → fichier lesen.json ;
   node scripts/hotfix-1113/ohne-pause-markieren.mjs lesen.json            (À BLANC : doit lister exactement les postes 06:00-18:00 et 18:00-06:00 des Kästen KORIDOR, rien d'autre)
   node scripts/hotfix-1113/ohne-pause-markieren.mjs lesen.json --sortie args.json
   envoyer args.json par plan_woche_schreiben_zeile (même RPC et même compte que l'import KW47), relire la semaine : les cellules finissent par « ohne Pause ». Sans réseau dans l'outil ; aucune écriture de paie par SQL.
3. INTERRUPTEUR (après pose + marquage) : sonde avant (select value->>'lohn:ohne_pause_schicht' from app_config where key='read_from' → null) ;
   update public.app_config set value = value || '{"lohn:ohne_pause_schicht":"an"}'::jsonb where key='read_from' returning value->>'lohn:ohne_pause_schicht' as v   (staging, puis prod ; le code lit "an")
   sonde après → "an" ; err24 après 15 min. Effet : les 2 Kästen KW47 = 12 h payées par personne et par poste (au lieu de 11 h) ; aucun autre poste ne bouge.
   Retour : update public.app_config set value = value - 'lohn:ohne_pause_schicht' where key='read_from'.
4. Contrôle (lecture seule) : Lohn de KW47 dans l'app locale ou la paie du mois : les postes KORIDOR comptent 12:00 h.
Je reste joignable ; LIBRE après ton accusé.

