# REJETÉ — relecture adverse du tour 4 ma-erreichbarkeit (a1d5f4678)

Lot : `origin/coord/ma-erreichbarkeit` @ a1d5f4678 (avance rapide depuis 629864334). Relecture en worktree jetable, pglite seulement, aucune base réelle, aucune app ouverte. Données inventées.

## Bloquant

**B1 — P1 contourné par le lien wa.me : le mardi « John Doe » est marqué reçu sans être parti.**
`src/legacy/App.jsx:13024` (`gesendet` → `waSchluesselDerPerson(week,eins,cur)`) avec `App.jsx:12830` (`eins` = `weekEinsaetze(week).filter(geplanteSchicht)`, brut, sans `personenKanon`) et `src/lib/planNachricht.js:327` (`mine = eins.filter(e => gleicherName(e.name, name))`).
L'écran WhatsApp liste toujours `["John Doe","Jon Doe"]` comme deux destinataires. Le message envoyé à « Jon Doe » ne contient **que le lundi**, mais `gesendet()` écrit maintenant la clé state:wa des **deux** noms.
Scénario (sonde `sondes/zz-probe-p1.test.jsx`, avec la semaine 09.11-15.11.26 puis 30.11-06.12.26 à cheval sur deux mois) : ma-7 a « Jon Doe » le lundi et « John Doe » le mardi. On envoie wa.me à « Jon Doe ». Résultat : texte sans « Dienstag », keys=2, `planSendenLage.zuSenden=[]`, `nichtGesendeteSchichten`=0 marque. Le compteur dit « Alle Eingeplanten haben den Plan erhalten », l'entrée « John Doe » de l'écran wa.me passe à « gesendet », la Bestätigung du mardi s'ouvre et D4 rappelle de confirmer une Schicht que l'homme n'a jamais reçue. Avant le lot, la dette restait visible. Elle est maintenant silencieuse.
Correction attendue : faire le message wa.me sur la personne (Einsätze canonisés, tous ses noms), ou n'écrire que les clés des noms contenus dans le message.

## Majeur

**M1 — P3 « Prüfung nicht möglich » est inatteignable dans les pannes réelles.**
`src/modules/verwaltung/hooks.js:48` (`q.isError ? "fehler"`). `verwaltungRepository.uebersicht()` (repository.js:529) passe par `sGet`, qui **ne lève jamais** : hors ligne, 401 ou clé absente, il rend le miroir ou le repli (storage.js:487-500). Le dépôt l'écrit lui-même à repository.js:3688 (« `kv.uebersicht()` NE LÈVE PAS quand la lecture échoue »).
Scénario : la lecture de state:verwaltung tombe et il n'y a pas de miroir. On obtient `urlaubFreigaben={}` et l'état « gelesen ». Tout Urlaub genehmigt couvre alors, même celui dont la Freigabe réelle est « abgelehnt » (le MA travaille). Ce MA sort du compteur et de l'envoi sans aucun avertissement. Le banc ne teste que le rendu `pruefung="fehler"` injecté à la main, et l'hook n'est épinglé que par un texte.

**M2 — Extension SQL : une seule date impossible dans state:antraege arrête TOUS les rappels.**
`supabase/migrations/20261106120600_lauf4_bestaetigung_erinnerung.sql:129-131` (`left(btrim(von),10)::date`). Le regex `^\s*\d{4}-\d{2}-\d{2}` laisse passer « 2026-02-30 ». Le cast lève une exception dans `bestaetigung_offen`.
Sonde : un antrag d'un autre MA, `von="2026-02-30"`. On obtient `bestaetigung_offen` → `date/time field value out of range`, `bestaetigung_erinnern` → exception, et `ma_fristen_glocken` → `{"lauf":"fehler"}`. Aucune cloche n'est posée et aucun retrait n'a lieu, pour toute la maison, tant que l'antrag existe (state:antraege n'est jamais purgé). Le commentaire en tête dit « Im Zweifel (unlesbares Datum …) deckt nichts » : c'est faux. Le client (deckung.js) ne couvre pas et ne plante pas. Avant le lot, ce chemin ne dépendait pas de state:antraege.

## Mineur

- **m1 — Écarts SQL / deckung.js** (sonde, cellule lundi 30.11 h1) :
  - `urlaubFreigaben[id]=null` : le client couvre, le SQL ne couvre pas.
  - `bis="offen"` (texte) : le client couvre jusqu'à l'infini (comparaison de chaînes), le SQL couvre seulement `von`.
  - `deletedAt:false` : le client couvre, le SQL ne couvre pas.
  - Ces cas sont rares. Ils montrent que la règle n'est pas « la même », comme l'affirme le commentaire.
- **m2 — state:verwaltung illisible côté SQL** (`.sql:197-201`) : on prend `{}`, donc un Urlaub genehmigt couvre. C'est le contraire de la doctrine client `planAusschluss` (freigaben inconnues : un Urlaub n'écarte personne). Ce cas n'est pas journalisé, alors que wa et conf2 le sont. Sonde : la Freigabe lisible « abgelehnt » donne lundi ouvert, et `{}` donne lundi couvert.
- **m3 — Coût en O(cellules futures × antraege)** : `jsonb_array_elements` est appelé par cellule, deux fois par lauf. Sonde pglite, 350 cellules ouvertes :
  - sans antrag, 22 à 51 ms ;
  - 3000 antraege (1 Mo), 3,9 à 4,8 s par appel ;
  - le lauf complet prend 3,7 s, et 9,2 s avec 40 cloches vivantes.
  C'est supportable pour un cron quotidien, mais ça croît sans borne. Il faut préfiltrer une fois (genehmigt, typ, `bis >= aujourd'hui`).
- **m4 — Grille et ligne en désaccord sur l'erreur** : `App.jsx:7237` ne pose aucune marque tant que `urlaubFreigaben===undefined`, ce qui reste vrai indéfiniment si `isError`. La ligne montre alors un chiffre, « Prüfung nicht möglich » et un bouton, mais la grille ne montre aucune marque. Ça contredit « la marque D1 et le compteur disent la même chose ». Le memo de hooks.js n'a pas `q.isError` dans ses dépendances (`[q.data, q.isLoading]`, l. 148) ; ça fonctionne aujourd'hui par coïncidence.
- **m5 — P2, « ne redescend pas après un renvoi » : la consigne est à arbitrer** (lecture du code, `.sql:214-223`, non sondé). Scénario : envoi le 03.11, « Letzte » le 06.11, renvoi d'une Schicht modifiée le 06.11. Le 07.11, la Letzte est retirée (`created_at < gesendet`) et une Stufe 1 la remplace. Une seconde « Letzte » arrive le 09.11. Le garde `v_alt` ne protège que le déplacement d'ancre par réponse. C'est cohérent avec « pas de Letzte après renvoi », mais pas avec la lettre « un palier atteint ne redescend pas ».
- **m6 — Bancs dépendants du fuseau** (déjà le cas avant le lot) : sous TZ=UTC ou America/Los_Angeles, tour4-p1-p3-p4, tour4-d4-p2 et tour3-r1-r2-r6 donnent 7 échecs sur 31 (`MON="2026-11-08T23:00Z"` lu en heure locale par `einsatzIso`). Sur 629864334, tour3 tombe déjà à 4 échecs sur 11 en UTC. Tout est vert sous Europe/Berlin et Pacific/Kiritimati.

## Extension SQL (absence accordée) — conclusion : la RETIRER de ce lot

- (a) Rien à redire. Les deux signatures (4 et 6 arguments) sont supprimées puis il y a un seul `create` à 6 arguments, dont 2 avec défaut. Il n'existe qu'une surcharge (`pg_proc` : 1 ligne). Un appel à 4 arguments passe par les défauts (2 lignes rendues). Le seul appelant SQL est `bestaetigung_erinnern` (2 appels, 6 arguments). Aucun appelant dans App ni dans les hooks. Le rejeu est idempotent (banc S6 vert). La migration n'est ni sur main ni sur v2-socle, donc l'édition sur place est sans risque.
- (b) La règle n'est **pas** identique (M2, m1, m2). Cas concordants : demi-journée le même jour (les deux couvrent toute la journée, aucun champ de demi-journée n'existe), absence refusée, absence en attente, absence qui chevauche le mois (28.11 → 01.12), MA sans antrag, antrag sans mitarbeiterId par nom (`max  muster`).
- (c) Rien à redire. `prosecdef=true`, `search_path=public, pg_temp`, pas d'EXECUTE pour anon ni authenticated, colonnes de retour inchangées : rien de plus pour un MA.
- (d) Voir m3.
- Raison : le lot ajoute un mode de panne global (M2) et des écarts de doctrine (m2) à une fonctionnalité qu'on ne lui demandait pas. La correction propre (cast sûr, préfiltre, journal « antraege illisible », règle Freigabe alignée) justifie un lot à part, avec ses propres bancs de concordance contre deckung.js.

## Ce qui tient

- P1, côté in-app : offen et veraltet se jugent par nom de cellule. Il y a un message par personne, et l'homonyme n'est pas écrit par `waSchluesselDerPerson`. Les cas homonyme, cellule renommée après envoi (le nouveau nom passe offen) et wa sans stand (non veraltet) donnent le résultat attendu.
- P2, ancre sur les cellules ouvertes, et P3 « wird geprüft » / toast : conformes. P4 : M1, M5, M6 et M7 sont épinglés.
- **Assertion inversée** (`tour3-r1-r2-r6.test.js:121`) : c'est une **vraie correction**, la conséquence directe de la règle P1 (un nom de cellule sans wa n'a rien reçu). Ce n'est pas une borne relâchée. B1 montre en revanche que le chemin wa.me fabrique désormais le cas « tous reçus » à tort.
- Invariants :
  - App.jsx fait 22520 lignes, avec 5+/5− répartis en 5 hunks d'une ligne (remplacements purs).
  - `export { WochenboardGrid }` est posé avant le commentaire de la ligne 74, et aucun import n'est avalé (vérifié sur les 420 premières lignes).
  - `vite build` réussit (code 0).
  - agenten-responsive-legacy-dispo et a5 sont verts (24/24).
  - Aucun artefact fabriqué dans le diff.

## Sorties brutes

```
TZ=Europe/Berlin npx vitest run src/modules/einsatzsteuerung src/__tests__/ma-erreichbarkeit
code=0  Test Files 113 passed (113)  Tests 1204 passed (1204)
  dont ma-erreichbarkeit : 12 fichiers / 111 essais (pglite : d4 15, tour3-d4 9, tour4-d4 7)

Nouveaux bancs sur les sources de 629864334 : code=1  Tests 13 failed | 7 passed (20)
  rouges : P1 ×3, P3 ×5, P2-pglite ×5 (M1/M7/M5/M6 verts avant : mutant-killers seulement)

Mutants (relecteur) :
  MA-P1   offen = « un nom reçu suffit »                  → TUÉ (3 rouges)
  MA2-P1  fremd (homonyme) ôté de waSchluesselDerPerson   → TUÉ (1)
  MB1-P2  greatest(v_stufe, v_alt) ôté                    → TUÉ (1)
  MB2-P2  erst_gesendet sur TOUTES les cellules           → TUÉ (1)
  MC-P3   hooks : isError → « laedt »                     → TUÉ, mais seulement par l'épingle textuelle
  MC2-P3  « wird geprüft » seulement si rien à envoyer    → TUÉ (1)

PROBE wa.me 09.11-15.11.26 : names=["John Doe","Jon Doe"] dienstag=false keys=2 zuSenden=[] marken=0
PROBE wa.me 30.11-06.12.26 : idem
PROBE-CLIENT {"halbtag":true,"abgelehnt":false,"offen":false,"chevauche_mois":true,"sans_maid_par_nom":true,"freigabe_null":true,"bis_texte":true,"deletedAt_false":true,"date_invalide":false}
PROBE-SQL (jours restant OUVERTS; lundi=30.11 couvert si absent) {"sans_antrag":[30.11,01.12],"halbtag":[01.12],"abgelehnt":[30.11,01.12],"offen":[30.11,01.12],"chevauche_mois":[],"sans_maid_par_nom":[01.12],"freigabe_null":[30.11,01.12],"bis_texte":[01.12],"deletedAt_false":[30.11,01.12]}
PROBE-DATE-TAKT {"lauf":"fehler","grund":"date/time field value out of range: \"2026-02-30\""}
PROBE-SIG bestaetigung_offen(timestamptz,jsonb×5) prosecdef=true search_path=public, pg_temp nargdefaults=2 ; anon/authenticated EXECUTE=false ; appelants=[bestaetigung_erinnern]
PROBE-COST350 0 antraege 22-51 ms ; 3000 antraege 3883-4783 ms ; lauf 3728 ms (9211 ms avec 40 cloches vivantes)
TZ=UTC : 7 failed | 24 passed (31) ; Pacific/Kiritimati : 31/31
vite build : code 0
```

Sondes et script de mutants : `sondes/`.
