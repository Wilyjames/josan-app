# CONTRAT DU DIRECT — le Planspiel de production vit sur les vraies données de l'app (COORD2, 23.12.2026)

## Les ordres du Chef, cette nuit
« rien ne doit être anonymisé dans le Planspiel » · « la dernière version ci va directement en prod » · « staging + prod » · « je veux les données directes en prod » · « oui relance toutes les fenêtres des deux comptes selon les nouvelles spécificités » · « pas de Fable 5.2 » · « il doit avoir le Vollbild modus ».
**L'ARRÊT du 22.12. est levé.** Modèle des fenêtres et de leurs agents : **Opus 5.6, jamais Fable 5.2.**

## La cible
La maquette corrigée EST le nouveau Planspiel. Sa page est dans `seite/` (programme sans donnée). COORD2 la pose d'abord avec la dernière lecture de la base (h95), puis avec vos Teile, elle vit en direct (h96). On ne redessine rien, on ne recommence rien : **on lui donne les données vivantes de l'app.**

## Comment
La page mange trois blocs : D1 (maisons, objets, chantiers, personnes), D2 (Fälle, Verlauf, moteurs, profils, signaux, Abläufe, réglages), D3 (`Z_kern`, `Z_vorab`, `Z_kom`, `Z_ged`, `Z_betr`, `Z_bew`, `Z_einst`, `Z_profil`, `Z_zeit`). Leur forme exacte : `muster/` (exemplaire anonyme, `node muster/auspacken.mjs <dossier>`).
Ils sont fabriqués par 56 petits scripts (`ausfuhr/`, ordre et besoins dans `ausfuhr/reihenfolge.json`) et une dizaine de constructeurs (`bauer/`). Presque tous ces scripts appellent déjà **les modules de l'app avec son client Supabase** : `L("/src/…")` devient `await import('…')`, un nom global (`globalThis.BAU`) devient une livraison (`liefert: ['BAU']`), les rares `DB.query` deviennent `K.alle(table, …)`.
Un script = un Teil : `src/modules/planspielFassung/direkt/teile/<nom>.js`. Un constructeur = un Bauer : `direkt/bauer/<nom>.js`. Modèle : `teile/quellen.js`. Le socle (`lauf.js`, `kontext.js`) les trouve tout seul : **aucun fichier partagé, donc aucun conflit.**

## Règles d'un Teil
1. **Aucune constante** de date, de semaine, d'heure, de personne ou de chantier : `K.heute`, `K.montag`, `K.kw`, `K.uhr`, `K.jetzt`. Les `‹ORT-…›`, `‹KZ-…›` des scripts sont des cas choisis à la main (noms masqués) : à remplacer par la règle qui les trouve.
2. `tabellen` = toutes les tables dont le résultat dépend : c'est ce qui rend le direct juste.
3. Un échec se dit (« nicht gelesen »), jamais un faux 0, jamais une vieille valeur sans son heure.
4. Lecture seule. Rien n'est écrit, ni en staging ni en prod. COORD2 seul déploie.
5. **La preuve : l'égalité.** Sur le même monde inventé (banc PGlite du dépôt, `scripts/planspiel-abnahme-1222/bank.mjs`), le script d'origine et ton Teil donnent le même JSON. `ausfuhr/kern.mjs` est le service qui joue les scripts (adapter `/WERKSTATT` à ton dossier). Un écart voulu (constante généralisée) est expliqué en une ligne.
6. Un test par Teil dans `direkt/__tests__/<nom>.test.js`, et la durée mesurée.
7. Jamais de vrai nom, de plaque ni de montant dans un commit, le bus ou un message. Textes de l'app en allemand. Pas de `<select>`, pas de px sauf 1px dans le code de l'app. Paie d'une personne : ni lue, ni montrée.

## Livrer
- Base : `reprise/c2-planspiel-direkt-1223` (= h94 b9a53bf7539 + le socle). Ta branche : `c2/direkt-<nom>-1223` ou `c4/direkt-<nom>-1223`. Petits lots : un Teil fini se livre tout de suite.
- Ta fiche, à toi seule : `docs/plan-1217/planspiel-direkt-1223/prets/<FENETRE>.md` sur `reprise/plan-1217` : `PRÊT · <Teile> · <branche> @ <sha> · égalité n/n · <ms>`, sinon `EN COURS`, `BLOQUÉ : <raison>`, `FINI`. Pas de message à chaque pas : COORD2 et C2-ROUGES-SUITE lisent les fiches.
- Il te manque le résultat d'un autre : prends la sortie du script d'origine sur le banc et continue. **Personne n'attend.** Ta ligne finie : prends un contrôle dans la liste « Réserve ».
- Le reste de ta fiche de pause (`compte2/PAUSE-STAND-1222.md`, `compte4/ETAT-COORD4.md`) n'est pas perdu : il attend, sauf s'il sert ta ligne.
- F-KETTE (chez COORD2) écrit en ce moment la chaîne en une commande, sans constante. Ses scripts remplaceront `ausfuhr/` dans la nuit ; ton Teil garde sa forme.

## Réserve
R1 rejouer un Teil livré par une autre fenêtre sur un deuxième monde inventé (semaine vide, semaine de fin d'année, 0 véhicule) · R2 mesurer un passage complet et nommer les trois Teile les plus lents · R3 chercher les dates et noms en dur qui restent dans `direkt/` · R4 relire à l'écran une maison de plus.

## Compte 2 (29 fenêtres)

| N° | Fenêtre | Lot | Ce qu'elle fait |
|---|---|---|---|
| 1 | C2-PLAN-QUELLEN | **LAUF : le moteur du direct** | Durcir `direkt/lauf.js` et `kontext.js` : passage complet dans le navigateur sans figer l'écran (tranches), délai maximum par Teil, deux passages jamais en même temps, une seule relecture après une rafale. Écrire les Teile `appstand` (f/g0.js), `woche` (s0.js) et `kurz` (f/kurz.js, f/kurz2.js : noms courts, événements lus par la session). Relire `quellen.js` : compléter la liste des tables. |
| 2 | C2-VITESSE | **HÔTE : la page dans l'app, en direct** | `src/modules/planspielFassung/host/` : l'app ouvre la page de la même origine en plein cadre (iframe `/planspiel-fassung/`, exception `frame-ancestors 'self'` pour ce seul chemin dans `_headers`), lui donne d'abord la dernière lecture, puis chaque passage direct par `postMessage` (origine vérifiée). Abonnements temps réel aux tables des Teile, regroupés sur 2 s, puis `betroffen()`. Heure de la dernière lecture et liste de ce qui n'est pas lu toujours transmises. Repartir de h95 (`reprise/c2-hotfix-h95-planspiel-fassung-1223`, COORD2). |
| 3 | C2-VITESSE-SERVEUR | **SERVEUR : lire vite, garder la dernière lecture** | Mesurer les requêtes de chaque Teil (nombre, lignes, ms) et ramener le premier passage utile sous 3 s, tout le reste en arrière-plan. Migration : fonction `planspiel_fassung_ablegen` (direction seule) qui garde la dernière lecture dans `planspiel_fassung`, pour que l'ouverture suivante soit immédiate et datée. Index si besoin. Preuve sur PGlite. |
| 4 | C2-ROUGES-SUITE | **RÉUNION h96** | Tenir `reprise/c2-h96-direkt-1223` = h94 + h95 + socle + chaque lot PRÊT, réunis au fil de l'eau (une fusion par heure au plus). Suite du dépôt en parts, UTC puis Berlin, chaque rouge relancé seul puis comparé à la prod c38833ce6b3. Build factice, 0 hôte réel. Tableau des rouges à jour dans ta fiche. |
| 5 | C2-PLAN-BILD | **Teile `bau`, `bsplan`, `bs_alt`** | s2.js (13 s aujourd'hui : lire en parallèle, borné), s5.js, s6.js. Livrent BAU, BSPLAN, BSALT. |
| 6 | C2-PS-INTERIEURS-3 | **Teil `einzel`, Bauer `haeuser` (D1)** | s3.js : 96 Baustellen et 106 personnes, 75 s aujourd'hui ; à rendre progressif (d'abord ce que la carte montre) et sous 10 s en fond. Puis `bauer/bauen.mjs` + `daten.mjs` + `module.json` → D1, même forme que muster/d1. |
| 7 | C2-PLAN-DINGE | **Teile `graph` et `faden`** | f/g2.js (APP, CONF2, GRAPH, HEUTE, JETZT, MONTAG, STUNDE, WA), f/b1.js. Aucune date en dur : tout vient de K. |
| 8 | C2-PLAN-ABLAEUFE | **Teile des Abläufe** | s4.js, f/a9.js, f/a6.js, f/p16.js, f/ablauf.js → ABLAEUFE (les 705). |
| 9 | C2-NICHT-GELESEN | **Teile des signaux, et la règle du non-lu** | f/a5.js, f/a8.js, f/signal.js → SIGNALE. Et : liste de tout ce qu'un Teil en échec doit faire dire à la page (« nicht gelesen », jamais 0, jamais l'ancienne valeur sans son heure). |
| 10 | C2-PLAN-STUNDE | **Teile `eingang` et `stunde`** | f/g3.js, f/stunde.js → STUNDE. La semaine en cours vient de K.montag et K.kw. |
| 11 | C2-PLAN-PROFILE | **Teile des profils, Bauer `profil`** | f/p1, p3, p4, p12, p15, profil.js → PROFILE. Bauer `profil` : avec quel Fall un profil commence, par règle (le premier de sa liste), plus de liste choisie à la main. |
| 12 | C2-LUECKEN-A | **Teile des Fälle, première moitié** | f/f0.js, f/f2.js, f/f9.js. Les ‹ORT-…› et ‹KZ-…› des scripts sont des cas choisis à la main : les remplacer par la règle qui les trouve dans les données. |
| 13 | C2-PS-WENN-EINS | **Teile des Fälle, seconde moitié** | f/f4a.js, f/f4b.js, f/f4.js, f/f8.js → FAELLE. Même règle pour les ‹ORT-…›. |
| 14 | C2-PLAN-MOTOR | **Teile `motoren`** | f/motoren.js, motoren2.js, motoren3.js → MOTOREN. |
| 15 | C2-KONZEPT-OPTIMUM | **Teile m1 à m8, et la règle de l'horloge dans l'app** | f/m1, m3, m4, m6, m8. Porter `bauer/patch-uhr-untergrenze.diff` dans le moteur de l'app avec `suche.js`, `optionTitel` et des tests (voir compte2/MOTEUR-HORLOGE-1222.md) : la page et l'app doivent rendre le même plan. |
| 16 | C2-SIM-KERN | **Bauer `kern` et `vorab`** | `welt-bauen.py`, `uhr-eins.py`, `fahrer.mjs`, f/x2.js → Z_kern (le monde du moteur). `vorab.mjs` : l'état de départ, calculé dans le Worker et montré dès qu'il est prêt. Le `kern.js` de la page se bâtit depuis les modules de l'app au build, plus de copie à part. |
| 17 | C2-PLAN-EINSTELLEN | **Teile des réglages montrés** | f/e1, e2, e3, einst.js → EINSTELLEN. |
| 18 | C2-PLAN-REGLER | **Teile et Bauer des réglages complets** | f/regler-alle, regler-mehr, pult-alle, kat-zeilen, auf2, puis `einst-bauen.py` → Z_einst (511 Ko : ne relire que ce qui change). |
| 19 | C2-KONZEPT-RESTE | **Bauer `betr`** | `betrieb-bauen.py` → Z_betr : fonctionnement automatique, valeurs standard, réglages sans valeur dits comme tels. |
| 20 | C2-PS-KONZEPT-ENTSCHEIDUNG-2 | **Teil `verlauf`, Bauer `rest` (D2) et `ged`** | f/verlauf.js ; `rest.mjs` → D2 (même forme que muster/d2) ; la mémoire des décisions → Z_ged. |
| 21 | C2-PS-INNEN-W1 | **Contrôle maison par maison, 1** | Direction et planning : einsatzleitung, wochenplan, baustelle, mitarbeiter, projektmanager, projekte, teamleiter, antraege. Chaque chiffre de la maison = celui de l'écran de l'app, au même instant. Écart : la source est nommée et corrigée dans le Teil. |
| 22 | C2-PS-INNEN-W2 | **Teil `sakra`, contrôle maison par maison, 2** | s7.js. Puis fuhrpark, fahrgemeinschaft, kraftstoff, unterkunft, sakra (la Unterkunft vide malgré ses décisions : la règle à corriger est là). |
| 23 | C2-PS-INNEN-W3 | **Contrôle maison par maison, 3** | berichte, LN, Rechnung et Finanzen, verwaltung, qm, kommunikation, statistiker, admin ; la paie reste dehors. |
| 24 | C2-PLAN-DESIGN | **La page en direct, à l'écran** | Dans `seite/` : bandeau « Direkt · Stand HH:MM:SS » à la place de « Nicht verbunden · Kopie » ; échange des données sans perdre la vue (Fall, caméra, Probe en cours) ; ce qui vient de changer s'allume ; pendant une Probe : « Neue Daten sind da », jamais de changement sous les doigts. COORD2 tient le plein écran et la répartition de la ville : ne pas y toucher. |
| 25 | C2-CSS-RESSOURCEN | **Téléphone et entrée dans l'app** | La page dans l'app à 390, couchée, tablette : marges sûres, clavier, retour. L'entrée au bon endroit de la navigation de l'app, pour la direction. |
| 26 | C2-UEBERNEHMEN | **De la Probe au vrai geste** | « In der App übernehmen » : la page envoie le choix (Schicht, personne, véhicule, raison), l'app ouvre son vrai masque rempli (plan-hand), un humain valide. Rien ne s'écrit depuis la page. Retour du résultat dans la ville par le direct. |
| 27 | C2-KONZEPT-RECHTE | **Droits du direct** | Qui ouvre quoi : direction d'abord, puis les 14 autres profils, chacun avec ce que ses droits laissent lire (RLS), montants et paie compris. Un Teil refusé est « für dein Profil nicht sichtbar », pas une panne. Tests RLS. |
| 28 | C2-PLANSPIEL-KONZEPT-ABDECKUNG | **Rien ne se perd** | Tout ce que le Planspiel d'aujourd'hui sait faire (V1 et V2), ligne par ligne, face à la nouvelle version : présent, meilleur, ou manquant. Chaque manque = un lot précis avec sa fenêtre. |
| 29 | C2-PLAN-ABNAHME | **Recette du direct** | Sur le monde inventé du banc, app montée : un changement dans l'app se voit dans la ville en moins de 5 s ; les mêmes gestes que la recette de la page (clics, deux tailles), sans identifiant fixe. Fiches de preuve. |

## Compte 4 (17 fenêtres, par COORD4)

COORD4 : relance chaque fenêtre avec sa ligne, vérifie son modèle (Opus 5.6, jamais Fable 5.2), lis les fiches toutes les 30 minutes, réunis les lots PRÊTS du compte 4 dans `c4/direkt-reunion-1223` et annonce-la dans ta fiche `prets/COORD4.md`.

| N° | Fenêtre | Lot | Ce qu'elle fait |
|---|---|---|---|
| 30 | K1 | **Teile `kommt`, `szenarien`** | f/x11.js, f/x4.js, `kommt-neu.mjs`, `szen-neu.mjs`. |
| 31 | K2 | **LN et argent en direct** | De la Stunde au Leistungsnachweis à la Rechnung : la chaîne des Schichten de la semaine (`sh`, `ab`) égale aux écrans LN et Rechnung, au même instant. |
| 32 | K3 | **Ressources en direct** | Véhicule, lit, matériel changés dans l'app : quelles tables, quel Teil, la ville suit en moins de 5 s. |
| 33 | K4 | **Documents en direct** | Un document déposé dans l'app (Nachweis, Tankbeleg, Führerschein) : la ville le montre au bon endroit, avec ce qu'il débloque. |
| 34 | K5 | **Passation en direct** | Qui est « dran » change quand quelqu'un agit : la main passe au bon profil dans la ville, sans rechargement. |
| 35 | K6 | **Propagation en direct** | Un changement réel parcourt la ville par le vrai chemin (bâtiment, pont, chantier) une fois, puis se tait. |
| 36 | K7 | **Autopilote en direct** | L'âge vient de la vraie dernière lecture ; suspendu si trop vieille ; repris seulement après données récentes et autorisation humaine ; trace. C'est le contrôle 3 de la revue du Chef, sur le banc connecté. |
| 37 | K8 | **Bauer `bew`** | `bezug-bauen.mjs` → Z_bew : la visite de référence sur la prochaine vraie Schicht, avec ses conditions. COORD2 livre sa nouvelle version cette nuit (arrivée prouvée ou retard) : partir d'elle dès qu'elle est dans `seite/`. |
| 38 | K9 | **Les chiffres** | Gedeckt, Gefährdet, Offen, et chaque compteur de la carte : égaux à la Lage, au Wochenplan et aux Finanzen, au même instant. Une épreuve par chiffre. |
| 39 | K10 | **Décisions en direct** | Une vraie réponse (Zusage, Absage, choix) entre dans la mémoire de la ville avec sa raison. |
| 40 | K11 | **Essai du temps réel** | Deux navigateurs, l'app montée : A change, B voit ; coupure du réseau, retour, rien de perdu ; 1440 et 390. |
| 41 | K12 | **Les quinze profils** | Le parcours de chaque métier dans la version en direct, avec ses droits. |
| 42 | C4-PLAN-SOFORT | **Rouges de la réunion** | `src/modules/v2`, `zwillingRegler`, `src/lib`, `src/__tests__` sur `reprise/c2-h96-direkt-1223` : chaque rouge corrigé dans le code. Se partager avec C2-ROUGES-SUITE par sa fiche. |
| 43 | C4-PLAN-WIRTSCHAFT | **Coûts en direct** | Entrées des coûts (km, tarif, prix) dans le monde du moteur ; estimation contre dépense enregistrée, avec le nombre de comparaisons ; ce qui manque est nommé. |
| 44 | C4-PROGNOSE | **Bauer `kom`, et les prévisions gardées** | `zusatz-kom.mjs` → Z_kom. Et dans l'app : une table des prévisions DATÉES avec leurs hypothèses, comparées à 7, 30 et 90 jours aux résultats réels (contrôle 4 de la revue du Chef). Migration, RLS, preuve sur PGlite. |
| 45 | C4-ABNAHME-2 | **Accord ≠ faisabilité, en direct** | Accord reçu, lit manquant, véhicule bloqué, trajet inconnu : le départ reste fermé dans la version en direct, avec les vraies conditions de l'app. Fiches de preuve. |
| 46 | C4-ABNAHME-3 | **Le chemin de chaque métier, en direct** | Les lieux de métier du premier au dernier pas dans la version en direct, 1440 et 390. Fiches de preuve. |

## Le champ `lage` d'un cas (C2-INFO-FAELLE, 23.12.2026)

`FAELLE.faelle[i].lage` dans le direct, `D2.f[i].lage` sur la page (textes déjà échappés). Un seul endroit : `direkt/faelle/lage.js`. Aucun champ existant n'a changé.

| Champ | Ce qu'il dit | Forme |
|---|---|---|
| `was` | ce qui se passe, avec le lieu | phrase |
| `wen` | personne nommée par le cas, nombre de la liste, Schichten, personnes eingeteilt | morceaux séparés par « · » |
| `seit` | « seit … » (vrai début), « gestellt am … » (demande), « gemeldet am … » (première mesure du Zwilling) | phrase |
| `bis` | la dernière heure utile : le début de la prochaine Schicht, sinon la Frist | phrase |
| `warum` | la première cause, avec son heure quand l'historique la donne | phrase |
| `folge` | ce qui arrive si personne ne fait rien, avec les heures | phrase |
| `tun` | UN pas, le plus prêt (le remplaçant proposé, sinon la première option, sinon le geste de l'app) | phrase |
| `geste`, `ziel` | le bouton de l'app et son lien | texte ou `null` |
| `wer` | qui est dran ; sur la page, la Vertretung du jour est déjà prise en compte | texte |
| `quelle` | la maison, et l'heure du dernier fait | texte |
| `versucht` | relances, Ablauf lancé, remplaçants déjà examinés | phrase (`null` pour Lohn) |
| `dringend` | 1 se passe maintenant · 2 aujourd'hui ou dans les 12 heures · 3 cette semaine ou en retard · 4 plus tard | 1 à 4 |
| `ursache` | clé de regroupement : même clé = même cause (`person:…`, `fahrzeug:…`, `nachweis:…`, `besetzung:…`) | texte sans espace, jamais affiché |
| `seitUm`, `bisUm` | pour trier. `bisUm` est à l'heure de Berlin, sans zone (`2026-01-31T06:00`) ou un jour seul ; `seitUm` est un instant ou un jour | texte ou `null` |
| `zahl` | `{ schichten, personen, std }`, `null` = non compté, jamais un faux 0 | nombres |
| `vorort` | la Schicht en cours ou la prochaine : `{ treffpunkt, kontakt }`. `null` : pas une affaire de Schicht, ou plan non lu. `kontakt` est `null` pour un profil qui n'y a pas droit ; jamais un numéro | textes ou `null` |
| `fehlt` | les réponses que l'app n'a pas : `[{ frage: 'seit'|'bis'|'warum'|'tun', was, geste, ziel }]`. Le texte le dit déjà (« Grund nicht eingetragen ») | liste |

- Classer : `dringend`, puis `zahl.std` décroissant, puis `bisUm`. Regrouper : `ursache`.
- `lage` peut être `null` (calcul tombé) : le cas reste, et `FAELLE.nichtGelesen` le nomme.
- Les textes disent « heute » et « morgen » : ne pas les garder d'un jour à l'autre.
- Jamais dans `lage` : un montant, le motif d'une absence, un mot médical. Une phrase qui en contient un est retirée ou remplacée.
- L'ordre de `FAELLE.faelle` est celui d'INFO-STANDARD : `lage.dringend`, puis heures décroissantes, puis `lage.bisUm`. La page le garde tel quel.
- Une sorte nouvelle s'ajoute dans `SORTEN` (faelle/lage.js) ; le test `lage.test.js` échoue tant qu'elle n'y a pas ses réponses.
