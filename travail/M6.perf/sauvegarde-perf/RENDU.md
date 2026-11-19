RENDU M6.PERF · SAUVEGARDE-PERF (train 45, étape 1 de ETAPES.json) · branche m6/t45-sauvegarde-perf-1119 @1b7befc725 (base e27d61b295)

CE QUI EST MESURÉ (code e27d61b295) — les sauvegardes déjà présentes dans l'app :
1. Carte Datensicherung (Diagnose), À CHAQUE OUVERTURE et sans aucun geste de sauvegarde : 3 photos ENTIÈRES sont relues
   (backup:admin_reset:latest, backup:werksreset:latest, backup:vor_monat_oeffnen:latest — DiagnoseView l.346 et l.350)
   pour n'afficher que la date, le mois, le motif et la personne. → CORRIGÉ ici, derrière une clé AUS.
2. Photo complète `sammleBackup` (BACKUP_KEYS + semaines + fils + pièces + vignettes + tranches du journal), prise par des GESTES :
   réouverture d'un mois (abschluss/repository.js l.333), nettoyage des chantiers orphelins (baustelleCascade.js l.3077),
   remise à zéro, effacement des protocoles, Werksreset, restauration, téléchargement manuel.
   Volume prod d'après H9-43 (14.11) : state:eventlog 43 Mo (147 clés) + state:dokumente 7,3 Mo + file:* ≈ 50 Mo + plan:week 1 Mo,
   soit ≥ 100 Mo lus puis écrits en UNE clé. NON TOUCHÉ : ce sont des filets pris AVANT un geste qui détruit ou remplace des données.
   Une photo allégée change ce qu'une restauration rend : sans les tranches du journal, la restauration les VIDE (backup.js l.1735-1750).
   → Décision M4 (PROPOSITIONS ci-dessous).
3. Sauvegardes serveur (cron sicherung-taeglich 01:17Z, worker) : la nuit, hors de l'app. Non touchées.

LE CORRECTIF — clé client neuve AUS : perf:sicherung_nur_kopf_1119 (fiche docs/schalter/perf-sicherung-nur-kopf-1119.md)
- AUS = aujourd'hui (DiagnoseView appelle les lecteurs d'avant ; banc ② : 0 tête demandée, 3 photos lues).
- EIN = l'ouverture lit seulement les TÊTES (select key, typ:value->>typ, erstelltAm, monat, grund, wer, anlass ; même RLS que la lecture entière).
  La photo entière du mois rouvert n'est lue qu'au clic « wiederherstellen ».
  Une tête inconnue (démo, démo globale, autre magasin, lecture tombée) relit la photo entière, comme AUS.
  Aucune photo prise, retirée ni modifiée ; aucune migration ; aucun texte neuf.
- Fichiers : src/lib/perf/sicherungKopf.js (neuf) ;
  src/modules/diagnose/components/DiagnoseView.jsx (5 lignes remplacées EN PLACE : l.69, 339, 346, 350, 887 ; aucun décalage) ;
  docs/schalter/perf-sicherung-nur-kopf-1119.md ; src/__tests__/t45-sauvegarde-perf-1119/t45-sicherung-nur-kopf.test.js.
  backup.js (jeton), storage.js et supabase.js NE SONT PAS touchés : la 1re version f75d62c6b6 les touchait, refus de la porte, repris en cd759336e9.

BANCS
- Banc neuf (6 cas) : ROUGE 6/6 sur e27d61b295, VERT 6/6 sur la branche (travail/M6.perf/sauvegarde-perf/BANC-*.txt).
- Voisins + audit-* + design (1 088 fichiers, 9 794 tests, joués sur la 1re version) : 1 rouge, n339, dû au compteur de supabase.js, que la version finale ne touche plus.
  Les 2 bancs p015 refusent sur la base aussi : garde d'environnement (lanceur-sur.sh), pas une régression.
- Porte de rendu sur 1b7befc725 (travail/M6.perf/sauvegarde-perf/PORTE-1b7befc725.json) :
  ① ③ ④ (build 0) ⑤ (26 fichiers sous le piège, 377 verts) ⑥ ⑦ ⑧ ⑨ PASSE ; ⑩ NE SAIT PAS (pas de registre du train fourni).
  ② REFUS : src/lib/perf/sicherungKopf.js est hors des zones du couloir PERF. Pour DiagnoseView, j'ai passé MOI-MÊME l'exception (--ausnahme) ;
  elle revient à M4/M6. À DÉCIDER : accorder l'exception pour ces 2 fichiers, ou me dire où ranger le module.

MESURE avant/après (modèle des bancs PERF : +300 ms par aller, 200 Ko/s ; 5 mesures par côté ; travail/M6.perf/sauvegarde-perf/MESURE.txt) :
- photos de 0,25 Mo ×3 : AUS médiane 4 804 ms → EIN 303 ms ;
- photos de 1 Mo ×3 : AUS 15 310 ms → EIN 303 ms. Octets : ~3 Mo → < 1 Ko (banc ①).
- La taille RÉELLE des photos en prod est inconnue. H9-43 ne les met pas dans les 15 plus grosses familles, donc chacune fait < 985 Ko ou n'existe pas.
  Kit SELECT seul pour M6 : travail/M6.perf/sauvegarde-perf/kit-M6-tailles-backup.sql. Le gain réel en dépend.
- Vitesse prod sur https://josan-cockpit.de/ : à mesurer par M6 à l'allumage (+5 min), pas avant. Aucun geste de ma part.

PROPOSITIONS (sans code, décision M4) pour la famille 2, les gestes :
 a) réouverture d'un mois : en prod, la photo complète lit ≥ 100 Mo avant de rouvrir. Elle échoue sans doute (tranches au-delà de la limite de lecture)
    et le mois se rouvre quand même avec sicherungFehler. Le geste attend donc une photo qui ne se pose pas.
    Kit [1] pour vérifier : si backup:vor_monat_oeffnen:latest est absent ou ancien, c'est confirmé.
    Remède possible : la photo serveur EN PARTS (433820) à la place de la photo client — si elle est posée en prod.
 b) nettoyage des chantiers orphelins, remises à zéro, Werksreset, restauration : garder le filet ; le même passage par 433820 s'appliquerait.
