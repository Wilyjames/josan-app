# ULTRA · mission 3 (14.12.2026, remplacée 08:45Z) — TRAVAIL DE CONSTRUCTION PROFOND : tous les uploads branchés au Zwilling

Ordre de la propriétaire : « un travail profond, pas seulement de la lecture ». Objectif de la propriétaire :
« tous les uploads et tout soit interconnecté… voir le jumeau numérique actif dans son plein potentiel ».
Durée : tout ce que ton usage permet. Pousse souvent, pour qu'aucun travail ne se perde.
(RENDU-2, déjà commencé : termine-le en 10 min au plus, puis passe ici.)

## ATTENTION — ne rien reprogrammer qui existe déjà
Beaucoup de choses sont déjà branchées en prod (dfa3a8d662). La propriétaire refuse qu'on refasse ce qui marche.
Tu branches seulement ce qui MANQUE, et tu passes par les mécanismes existants : zwilling_fakten / état unique
(zwilling:ein_zustand_1213), signaux du Netz (src/lib/zwilling/drahtVorschlaege.js, netzKern.gen.json), lignes de
zwilling_katalog. Pas de deuxième moteur, pas de nouveau ticker. Concept : docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md
(branche m3/zwilling-konzept-1213), ch. 7 (« une seule main »), ch. 13 (propagation).

## Étape 1 — relevé (30 min max), sur dfa3a8d662
Chaque endroit où l'on charge un fichier (input file, caméra, glisser-déposer, Storage upload, Edge Function) :
Tankbeleg, Rechnung, Lieferschein, LV/GAEB, Aufmaß, Bautagebuch-Foto, Nachweis/Zertifikat, Führerschein, TÜV,
Einweisung, Dokumente MA, Checkliste/Kontrolle QM, Mietvertrag, etc.
Pour chacun : fichier:ligne, ce qu'il crée en base, et s'il atteint déjà le Zwilling (quel fait, quel signal,
quelle ligne du catalogue), avec la preuve (fichier:ligne). Écris le tableau dans travail/ULTRA/UPLOADS-1214.md
sur coord/bus-1111 et pousse-le AVANT de coder.

## Étape 2 — construire, pour chaque upload NON branché
Branche `ultra/uploads-zwilling-1214` depuis dfa3a8d662, tout sous UNE clé neuve `zwilling:uploads_verbunden_1214`
(AUS par défaut ; AUS = comportement identique à la prod, prouvé par banc).
- l'upload produit son fait dans l'état unique (qui, quoi, quel objet : Baustelle / Schicht / MA / Fahrzeug / Projekt) ;
- le fait se propage par le chemin existant (ch. 13) : signal Netz → Ablauf / étape suivante / ligne du catalogue,
  au profil de métier (ch. 10), et déclenche ce qui attendait ce document (ex. Nachweis reçu → l'étape « Nachweis
  fehlt » se ferme ; Tankbeleg reçu → le rappel « Fehlender Tankbeleg » s'arrête) ;
- migration neuve 20261214180xxx + inverse dans supabase/rollback/, additive seulement ;
- bancs : pour chaque upload branché, un banc rouge avant / vert après ; PGlite pour le serveur ;
  TZ=UTC ET TZ=Europe/Berlin ; build vert ; captures 390 et 1440 si un écran change.
Exclus : tout ce qui touche la paie (Lohn, Abrechnung, Stundenzettel pour la paie) ; tout contenu de santé
(AU-Bescheinigung, Krankmeldung : rien, la clé santé reste éteinte) ; Projekte reste humain (le fait peut être
montré, aucune action automatique).

## Étape 3 — rendu
travail/ULTRA/RENDU-3.md sur coord/bus-1111 : uploads trouvés / déjà branchés / branchés par toi / laissés (raison),
sha, bancs (nombres UTC et Berlin), fichiers touchés. Même partiel si ton usage s'épuise.

## Règles DURES
- paie intouchable : lohn.js, lohnsaetze.js, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView.jsx — aucune ligne.
- App.jsx et AssistentFrage.jsx : aucune ligne ajoutée. Ne touche pas au bloc WORTLAUT 489.
- Pas de <select>, pas de type date/time, pas de px sauf 1px ; textes à l'écran en allemand, jamais de message technique brut.
- Aucun nom réel, aucun secret ; données inventées marquées « (erfunden) ».
- Jamais git add -A ni git add . ; pas de stash, pas de --no-verify, pas de force-push, pas de PR, pas de merge.
- Rien en staging ni en prod, aucune clé allumée : seule DOK pose.
- Ne jamais affaiblir une assertion, sauter un test, contourner une garde.
