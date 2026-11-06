# REPRISE gate-sweep — H2-bis (la file d'écritures), à faire par une fenêtre NEUVE
Écrit le 06.11 à 11:20 UTC par gate-sweep, au moment du recyclage (contexte au-delà de 300 000 tokens).

## 0. D'abord
- Charge la skill lauf4-lot. Lis l'entrée du haut de SYNC/ETAT-gate-sweep.md : H2 est livré sur claude/epic-hamilton-bfiuy1 @ 57734cf9b.
- Pars de 57734cf9b, sur une branche à toi (par ex. h2bis-file). Tu pousses sur claude/epic-hamilton-bfiuy1 en avance rapide seulement, après la relecture.
- Règles dures (§1 de PROMPT-DE-REPRISE.md) : aucune base, aucune app, aucun SQL, aucun droit changé. App.jsx reste à 22520 lignes. Pas de stash, pas de force-push, pas de rebase d'une branche publiée.
- Ne touche ni src/lib/baustelleCascade.js, ni src/styles/refonte/. bloeckeVerschieben appartient à serene (H3).
- Le coordinateur écrit en ce moment octobre dans le Wochenplan (staging puis prod). Si un banc lit un artefact de staging ou de prod, ne le régénère pas avant son message de fin.

## 1. Le lot (ordre du coordinateur, 09:13 UTC). Pour chaque point : banc ROUGE, correctif, banc VERT, mutant.
Lignes données à cfb9bb5b4 : relis-les sur 57734cf9b, elles ont bougé avec H2.
1. **File synchronisée entre onglets.** Chaque onglet garde ausstandCache et réécrit toute la file (storage.js:932-957), sans écouteur `storage`. H2 · 934 (plattePruefen, haltWegGeraeumt) couvre en partie ausstand:schreiben, ausstand:fremd et le Papierkorb, mais PAS ausstand:basis (basisCache). Banc (1) : A fusionne et retire E ; B, en retard, réécrit la file ; E ne revient pas.
2. **Collision avec une entrée retenue (:844 et :819).** H2 garde déjà la saisie sur une lecture tombée (leseGefallen) et sur le CAS du miroir. Reste le cas : R retenue sur K, nouvelle saisie S sur K, collision. R OU S reste en file, jamais ni l'une ni l'autre. Banc (2).
3. **Journal complet des sorties de file** : mise en file, renvoi réussi, abandon, remplacement. Aujourd'hui, une seule ligne system.ausstand_nachsenden_abgebrochen par tour, pour la PREMIÈRE clé seulement (:1436-1450, :1598). L'abandon porte ts, compte HACHÉ, clé, motif et empreinte. AUCUNE valeur. Banc (3) : toutes les clés retenues sont dans le journal.
4. **Traces de fusion > 64 Kio** : verlauf_anhaengen refuse details > 65 536 octets, et la ligne reste dans ausstand:spur-offen (verlauf.js:461-466). Il faut la couper sous 60 Kio, en gardant les chemins et le nombre de champs écrasés. Banc (4) : une trace de 70 Kio arrive en table, coupée.
5. **Borne contre la boucle** : la même (clé, ts) refusionnée N fois de suite est arrêtée et retenue avec un motif. Observé : state:dokumente 283 fois en 76 min ; kaskade_journal 90 fois, toujours « (ganz, ohne Ausgangsstand) », avec 6 id en double. Banc (5).
6. **Page Diagnose « Warteschlange & Papierkorb »**, HORS d'App.jsx. Pour le compte connecté : les clés de ausstand:schreiben, papierkorb, fremd, ueberschrieben et spur-offen, avec ts, motif et taille, SANS valeur à l'écran, et un export vers un fichier. Le rejeu passe par ausstandWiederherstellen → ausstandSenden. Toute phrase allemande neuve passe par le registre du Wortlaut (garde n°298 et n°340).
Autres faits relevés :
- « Prüfen & senden » (:1137-1146) : H2 a changé ce chemin. Une entrée GARÉE passe en « bestaetigt » avec entschieden et erw → fusion tracée.
- Une fusion lente (au-delà de SCHRITT_FRIST_MS, 30 s) s'achève après l'abandon : 92 cas (:2246, :2328-2333).
- ueberschriebeneWerte n'a aucun importeur d'écran : la page du point 6 peut l'être.

## 2. Ce qu'on sait déjà de la file (relectures H2, SYNC/REPRISE-gate-sweep/relectures-h2-tour*.json)
- « Prüfen & senden » n'est atteignable que hors ligne (OfflineLeiste rend null en ligne) ; en ligne, seul « Verwerfen » existe.
- korbAnhaengen n'a pas de plafond.
- ausstand:basis n'a pas de contrôle de fraîcheur entre onglets (point 1).

## 3. Livrer
- 1 relecture adverse avec mutants par point touché, à partir du diff seul (workflow, agents en claude-opus-5, sur l'accord de Wilfrid).
- Bancs ciblés un fichier à la fois ; pas de suite complète (le coordinateur la fait).
- Fusion sans rebase, push en avance rapide, la LISTE des commits dans ETAT-gate-sweep.md, puis un RENDU au coordinateur (session_01UVC4SriU6tuHvoUfahvcHa).
