# TEST-ULTIME — LES CHAÎNES TRANSVERSALES K1..K12

Exigence de le propriétaire (15.08.2026, verbatim) : « tout les modules , tout les fonctions doiventetre tester ..surtout la transversalite..l impact d un module , un profil une fonction sur les autres fonction...donne moi des scenario qui utilise le maxi possible de module et de fonctions »

Une chaîne n'est PAS une liste de tests par module : c'est UN SEUL fait métier qui traverse l'application de bout en bout, et le verdict se joue à CHAQUE CHARNIÈRE — l'endroit où un module confie sa valeur au suivant. Les trois familles de défauts (une porte de trop · une valeur que personne ne lit · un déclencheur manquant) vivent exactement là.

RÈGLES DE JEU (héritées de la campagne, non négociables) :

- jouées EN PRODUCTION, à l'écran, dans le vrai profil — PASS-JOUÉ ou rien ;
- toute donnée créée porte le préfixe `P-` et finit au registre de nettoyage ;
- chaque charnière défaillante → défaut n<NNN> + sweep de famille + banc à DEUX ÉTAGES (UNIT + KETTE) ;
- chaque chaîne alimente la matrice de couverture (ABDECKUNG.md) : les fonctions exportées réellement traversées y sont cochées, avec la preuve.

---

## K1 — LA SEMAINE D'UNE VIE (du contrat à la paie)

CHAÎNE : Verwaltung (MA anlegen, contrat, permis) → Wochenplan (KW planifiée) → Schicht-Bestätigung (le MA confirme) → Notifications (les deux sens) → Chat de Schicht → Durchführung (pointage réel ; Kontrolle FERME vraiment) → Leistungsnachweis (LN + SAKRA qualité lit LA MÊME donnée) → Lohn (Nachweis ; un jour ne compte JAMAIS deux fois) → AZK / DATEV (Büro = paie SÉPARÉE, Wortlaut n°143 : deux Nachweise, deux DATEV, deux AZK) → Statistik (le mois voit la semaine) → Verlauf (chaque acte a laissé sa trace).

PROFILS TRAVERSÉS : Verwaltung · Koordination · Mitarbeiter · Einsatzleitung · LN-Management · Lohnbuchhaltung · Statistiker · Administrator.

CHARNIÈRES QUI TRANCHENT : la Schicht confirmée est-elle LUE par la Durchführung ou re-saisie ? · l'heure pointée arrive-t-elle au Nachweis sans main humaine ? · le jour d'Urlaub posé en K3 compte-t-il UNE fois ici ? · la clôture de Kontrolle déclenche-t-elle LN, ou attend-elle un geste que personne ne fait (famille iii) ?

## K2 — LE VÉHICULE QUI TRAVERSE TOUT

CHAÎNE : Fuhrpark (FZ anlegen, TÜV/Wartung) → Zuordnung Auto↔MA (permis OBLIGATOIRE ; Fahrer par slug, Fuehrerscheine par id — vérifier LA CLÉ) → Wochenplan (le FZ suit la Schicht) → Kraftstoff (Anfrage dynamique → GF décide → Beleg PARTIEL → plusieurs Belege par Anfrage → le 3e aufseher) → Kfz-Kosten → Statistik (coût par véhicule) → Projekte (imputation budget) → Verlauf.

PROFILS : Fuhrpark · Koordination · Mitarbeiter · Kraftstoff · Geschäftsführung · Statistiker.

CHARNIÈRES : une Zuordnung sans permis est-elle refusée AVEC motif ? · le Beleg partiel laisse-t-il l'Anfrage OUVERTE ? · le coût atteint-il le projet sans re-saisie ?

## K3 — L'ABSENCE QUI COGNE PARTOUT

CHAÎNE : Antrag Urlaub (MA) → décision (un refus EXIGE son motif) → collision avec le Wochenplan déjà posé → Krank im Urlaub → AU nachreichen → Lohn (Abzüge du mois ; le jour compté UNE fois) → AZK → règle du 31.03 (report) → Notifications → Statistik (effectifs) → Verlauf.

PROFILS : Mitarbeiter · Verwaltung · Koordination · Lohnbuchhaltung.

CHARNIÈRES : l'Urlaub accordé RETIRE-t-il le MA du plan, ou les deux vérités coexistent-elles ? · le Krank pendant l'Urlaub rend-il les jours d'Urlaub ? · l'AU nachgereicht requalifie-t-elle rétroactivement SANS réécrire l'histoire ?

## K4 — LE MATÉRIEL NE MENT PAS

CHAÎNE : Material (position anlegen) → transfert (une CONFIRMATION obligatoire, au bon endroit) → refus (un refus SE DIT) → Storno (appelle la VRAIE action) → Fehlschlag (peut se déclarer) → Notifications → Wochenplan (le matériel suit le chantier) → Statistik (l'inventaire compte comme le moteur) → Verlauf.

PROFILS : Materialwirtschaft · Koordination · Mitarbeiter · Statistiker.

CHARNIÈRES : un transfert refusé remet-il le stock à sa place — entrée COMPENSATOIRE, pas filtre (« un filtre n'est pas un état ») ? · le chantier qui change dans le plan déplace-t-il l'attente de matériel ?

## K5 — LE LIT, LE CONTRAT ET LE TRAJET

CHAÎNE : Unterkunft (Vertrag → LE CONTRAT fait le prix · réservation jamais invisible · surréservation dite · Leerkosten du partiellement occupé) → affectation MA→lit liée au Wochenplan (un lit AILLEURS n'est pas un lit ICI · pas de loyer avant contrat) → Fahrgemeinschaft (proposition, refus — window.prompt piégé —, PAS de conducteur sans permis : croise Fuhrpark et Verwaltung) → compteur d'optimisation → coûts → Statistik → Verlauf.

PROFILS : Unterkunft · Koordination · Mitarbeiter · Fuhrpark · Verwaltung.

CHARNIÈRES : le MA déplacé sur un autre chantier perd-il son lit ET sa place de covoiturage le MÊME jour ? · beenden (réversible) laisse-t-il le passé facturable intact ?

## K6 — L'ARGENT REMONTE LA CHAÎNE

CHAÎNE : Durchführung (heures) → LN → RE atteignable PAR LES DEUX chemins → Kasten (import Rechnungsausgang ; numéro en doublon REFUSÉ avec motif) → Erlöse par période → Statistik (Gewinn-Cockpit · label de catégorie · le déclencheur de la prognose) → Projekte (Ist corrigé dans le budget · Nachtrag dans son cadre · une Ablehnung porte son motif) → Verlauf.

PROFILS : Einsatzleitung · LN-Management · Verwaltung · Geschäftsführung · Statistiker.

CHARNIÈRES : l'euro saisi au Kasten est-il CELUI que la Statistik affiche (pas une re-somme parallèle) ? · un Nachtrag accepté grandit-il le budget que le Ist consomme ?

## K7 — LA FAUTE, LA NOTE ET LE RÉVERSIBLE

CHAÎNE : Durchführung (incident) → Notation (Schuldfrage : NOMMER n'est pas condamner · décision MANUELLE et RÉVERSIBLE · le barème réglable ne réécrit JAMAIS le passé) → Statistik (l'impact se voit) → Notification au MA → Verlauf → puis la RÉVERSIBILITÉ JOUÉE : flip, mesure, flip back, re-mesure (preuve différentielle P5).

PROFILS : Einsatzleitung · Koordination · Mitarbeiter · Administrator.

## K8 — LA SUPPRESSION QUI NE PERD RIEN

CHAÎNE : Projekt löschen → la cascade CONNAÎT les modules récents (Unterkunft · Nachträge emportés · todo : la frist meurt avec son événement) → Verlauf (la suppression NOMME son objet ; l'audit tient debout après) → et ce qui doit SURVIVRE survit (portée du Werksreset : ce qui se paramètre reste, ce qui se saisit part ; les blobs avant les index ; jamais `{}` par défaut).

PROFILS : Administrator · Koordination · Verwaltung.

## K9 — QUATORZE PAIRES D'YEUX SUR LE MÊME FAIT

LE MÊME objet (la Schicht de K1, le véhicule de K2, l'Antrag de K3) regardé depuis CHAQUE profil de Disposition — Administrator · Geschäftsführung · Statistiker · Materialwirtschaft · LN-Management · Fuhrpark · Kraftstoff · Lohnbuchhaltung · Einsatzleitung · Koordination · Unterkunft · Verwaltung · les autres présents — puis depuis le compte Mitarbeiter :

- menus visibles EXACTEMENT ceux du rôle ;
- écrans interdits réellement inaccessibles (pas seulement cachés) ;
- actions réservées absentes OU refusées avec motif ;
- AUCUNE donnée personnelle ne fuit vers un profil sans droit ;
- notifications reçues selon le rôle, pas selon l'écran ouvert.

C'est la matrice §14 des droits jouée LIGNE PAR LIGNE, à l'écran.

## K10 — LE MONDE COUPÉ (offline, collisions, écho)

CHAÎNE : bande offline visible → écriture hors ligne mise en FILE (le Tankbeleg du tunnel ne ment pas) → retour réseau → l'écriture repart → DEUX navigateurs (deux onglets) écrivent la même clé → collision CAS → la mutation est REJOUÉE sur l'état frais → l'anti-écho (la frappe ne s'efface pas seule) → double-clic = UNE seule trace → notification identique non réémise.

PROFILS : deux sessions Disposition simultanées + un Mitarbeiter.

## K11 — LE MONDE PARALLÈLE (démo globale)

CHAÎNE : Stammdaten → « Demo-Modus starten » (depuis l'app, par un rôle autorisé — JAMAIS par l'URL : n155 est la sentinelle) → rejouer en version courte K1, K2, K4 dans le monde `demo:` → tout fonctionne « comme si c'était normal » (Wortlaut 04.08) → désactiver → PAS UNE TRACE dans le monde réel, clé par clé, module par module.

PROFILS : Administrator (bascule) + les profils des chaînes rejouées.

## K12 — LA LANGUE ET LA PORTE (i18n + session)

CHAÎNE : chaque écran des chaînes K1..K9 traversé en de puis fr/en/tr/pl/ro (aucune clé nue à l'écran · le motiv parle la langue du lecteur · un bündel aussi) → puis LA PORTE : aucun écran sans session (n155) · les actes sur les comptes passent au Verlauf · le verfall n'a qu'UNE date · session expirée → rafraîchissement silencieux ou retour PROPRE à l'écran de connexion.

PROFILS : tous, langue par langue sur les écrans pivots.

---

## LA MATRICE DE COUVERTURE — docs/TEST-ULTIME/ABDECKUNG.md

À l'ouverture de la phase K, énumérer les fonctions EXPORTÉES de `src/modules/**` et `src/lib/**` (hors `__tests__`). Une ligne par fonction :

```text
module · fonction · banc(s) qui l'importent · chaîne(s) K qui l'ont traversée À L'ÉCRAN · ou RESERVE nommée (pourquoi injouable)
```

La phase K n'est close que quand AUCUNE ligne n'est vide — cochée ou RESERVE écrite, jamais silencieuse. « 25/69 » n'est pas une statistique, c'est une liste de courses.
