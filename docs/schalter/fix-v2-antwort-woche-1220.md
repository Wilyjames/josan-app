# fix:v2_antwort_woche_1220

**Clé** : `read_from["fix:v2_antwort_woche_1220"]` = "an". Livrée AUS.
**Profil** : jedes Profil mit dem Recht „Plan“ — Wochenplan V2 / Zeit, Band „Echte Daten · nur lesen“ (Quellen-Zeilen, `concept:v2_quellen_zeit_voll_1219`).
**Rückweg** : clé absente, illisible ou différente de "an" → `quellenZeitVoll` n'appelle rien de nouveau ; le bandeau est celui d'hier, à l'octet (banc ①, 5 scènes × 2 profils comparés à la capture de la prod af681c95c5 faite avant le lot).

**Pourquoi** : concept V2 §13.6 (« réponse tardive d'une autre semaine ignorée »), lot 4 de `docs/plan-1217/compte3/CONCEPT-LOTS-1220.md` (ordre n°105). `zeit/zeitachse.js#antwortGilt` existait mais n'était appelé par aucun écran : quand la semaine choisie change (KW 52) et que le relais n'a encore que la réponse de la semaine d'avant (KW 51), le bandeau disait « Wochenplan: teilweise · gelesen am … » pour la semaine choisie — capture de la prod.

**Ce que fait la clé** :
- `anschluss/quellenZeitVoll.js` : la réponse du relais (les semaines déposées) ne vaut pour la semaine choisie que si elle la contient (`antwortGilt`, lundi de la semaine en heure de Berlin). Sinon la ligne Wochenplan dit « nicht gelesen · Antwort für Woche ab TT.MM.JJJJ gilt nicht für die gewählte Woche ab TT.MM.JJJJ », sans heure de lecture ni validité ; le résumé « n von 15 Quellen gelesen » suit.
- `zeit/zeitachse.js#antwortGilt` : la semaine d'une réponse peut être donnée par `zeitpunkt` (minute epoch), ramené au lundi de Berlin — bord dimanche 23:59 / lundi 00:00 Berlin juste en TZ=UTC comme en TZ=Europe/Berlin. Avec `montag` (la forme d'hier), le verdict est inchangé. Aucun export ajouté (la liste de `zeit/index.js` est figée par un banc).
- La bonne semaine : rien ne change.

**Ce que la clé ne fait PAS** : aucune lecture réseau, aucune écriture ; aucun montant ; aucun nom ; S−1 / S+1, les autres sources et les verdicts ne changent pas ; aucun fichier épinglé ; styles.js intact.

**Le lecteur asynchrone (Worker)** : `anschluss/laufHintergrund.js` (réponse par `nr`) et son appelant `rechnen.js#rechnenSchrittweise` (`neueAnfrage`) gardent déjà la semaine choisie : constat sur le code de la prod, AUCUNE ligne changée là. Le banc ④ le tient : un faux Worker répond à la demande de la semaine précédente APRÈS celle de la semaine choisie → chaque semaine garde son résultat, l'ancienne demande finit « veraltet » (non montrée). Ce banc passe aussi sur af681c95c5.

**Écart** : le relais du Wochenplan ne porte pas d'identifiant de demande ; `anfrageId` vaut « wochenplan » des deux côtés (une seule demande).

**Empfehlung: an** — après relecture. Lecture seule.
**À allumer avec** : `concept:v2_echte_daten_1217`, `concept:v2_quellen_zeit_1218`, `concept:v2_quellen_zeit_voll_1219`.
**Rückweg** : `update public.app_config set value = value - 'fix:v2_antwort_woche_1220' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune paie, aucun projet.

**Fichiers** :
- `src/modules/v2/zeit/zeitachse.js` : `antwortGilt` comprend `zeitpunkt` (lundi de Berlin).
- `src/modules/v2/anschluss/quellenZeitVoll.js` : la clé, `antwortFuerWoche`, la ligne Wochenplan.
- Banc : `src/modules/v2/zeit/__tests__/antwort-woche-1220.test.js` et sa capture `fixtures/antwort-woche-1220.vorher.json` (prod af681c95c5).

**Bancs** : ① AUS octet (5 scènes × 2 profils ; « aus », « AN », « 1 » = AUS) et `antwortGilt` sous la forme d'hier ; ② AN : réponse de la semaine précédente → « nicht gelesen » avec la raison ; bonne semaine inchangée ; ③ bord dimanche–lundi (Berlin), TZ=UTC et TZ=Europe/Berlin ; ④ Worker : réponses dans le désordre, la semaine choisie garde la sienne.

**Standardwerte** : clé absente = AUS ; aucune ligne dans `app_config` tant que la clé n'est pas allumée.
