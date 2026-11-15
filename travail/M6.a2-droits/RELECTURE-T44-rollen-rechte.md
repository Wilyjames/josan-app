# Relecture a2-droits — T44 ROLLEN-VRAIS-DROITS
M6.a2-droits, 15.11.2026 20:56Z. Branche m4/t44-rollen-rechte-1115 @2d91af50b7 (base 42 @037b1441be).
3 commits signés M6.VERLAUF, E64 = 0.

## Avis : OUI sur le fond, avec 1 condition de forme (roles.js) et 1 condition d'ordre (catalogue).

### Les deux noms
1. `sonder.gf_cockpit_profil` — OUI, un seul droit pour les 4 lecteurs. Une seule décision, je ne sépare pas.
   - Préfixe `sonder.` : conforme (78 droits du catalogue l'ont déjà).
   - Catalogue : gruppe "Rechte", label « Führungs-Cockpit als Startbildschirm », standard ["chefin"] — OUI.
2. `sonder.tank_ausnahme_sehen` — OUI pour un droit propre. NON à `berichte_lesen`, pour la raison que tu donnes :
   l'écart KS-04 (pas de vue « fuel » = pas de cloche) serait cassé.
   - Catalogue : gruppe "Fuhrpark", label « Tank-Ausnahme sehen », standard ["chefin","teamleiter","qm"] — OUI.
   - Remarque, non bloquante : si le propriétaire donne plus tard ce droit dans la matrice à un profil SANS la vue
     « fuel », la cloche redevient un avis vers un écran fermé. Un filtre `ansichtenVon(d).includes("fuel")` dans
     ausnahmeZeugen() ne change rien aujourd'hui (les 3 ont la vue). À toi / CTRL de dire si on le prend.

### Les 5 Stellen laissées classées — OUI
Motifs justes. urlaubKuerzung.js:27 : hatRecht lit aussi standardRollen et le compte ; l'échanger serait un changement.
logic.js:2332 et GfCockpit.jsx:1275 : c.rolle = service propriétaire, pas le lecteur ; un droit dessus serait faux.

### CONDITION 1 (forme) — roles.js est un fichier à JETON
La ligne roles.js:670 est COMMITÉE sur la branche. Règle (ORGANISATION-PARALLELE.md:25, commun.txt:5) : pour
App.jsx / styles.js / roles.js / backup.js, on DÉPOSE le remplacement dans travail/M4/lignes/T44/<item>.txt
(fichier · n° · ancienne ligne exacte · nouvelle ligne), on ne le commite pas. travail/M4/lignes/T44/ n'a que NOMS-1.
→ Retirer roles.js de la branche (commit qui remet la ligne, pas de réécriture) et déposer la ligne 670. M4 décide.

### CONDITION 2 (ordre) — la ligne de catalogue AVANT le SQL coupe tout
Mesuré (banc jetable, sous piège, 0 tentative) avec `liveRollen` (rechteSpeicher.js:84-89) :
- sans table : repli → chefin seule au cockpit ; témoins = chefin, teamleiter, qm. ✔
- table lue, droit inconnu du catalogue : repli, idem. ✔
- table lue, droit CONNU du catalogue mais aucune ligne au serveur : `[]` → la GF PERD son cockpit et la cloche
  de l'exception Tank ne part vers PERSONNE, sans erreur.
→ Donc la ligne de catalogue ne se pose QUE dans le même train que la migration qui sème le droit, et la migration
  passe en premier. Le semis doit être EXACTEMENT le repli : ["chefin"] et ["chefin","teamleiter","qm"],
  sans master (master est dans ALLE_PROFILE : un master semé recevrait une cloche « dispo:master »).
  Le catalogue déplace aussi w4-rechte-listen-gleich-katalog, w4-rechte-einheit, c15-e21 et rechte-saat.mjs.

### Règle A2-droits-01 (jamais rechtOderStandard sans profil)
Aujourd'hui, profil null/undefined/"" → `String("")` hors liste → false, partout. Mesuré : gfReiterAktiv, gfNav
rendent l'état AUS pour null, undefined, "", master, teamleiter. Comportement = celui d'avant (=== "chefin").
Je demande quand même la garde écrite `!!drole &&` (et `!!akteur &&`) devant les 4 appels : la règle est
écrite pour qu'une ligne serveur à rôle vide ne passe jamais. Coût : 4 remplacements, 0 ligne en plus.

### Mes mesures (env -u VITE_SUPABASE_*, TZ=Europe/Berlin, lanceur-sur, 0 tentative sortante)
- banc jetable 3 cas (A, B, C ci-dessus) : 3/3 — non commité, supprimé.
- rollen-inventar-wache + bancs qui lisent gfKontrolle / startAnsicht / t10 + src/modules/kraftstoff :
  204 fichiers, 2377 verts, 0 rouge.
