RENDU M6.PERF · SAUVEGARDE-PERF (train 45, étape 1 de ETAPES.json) · branche m6/t45-sauvegarde-perf-1119

CE QUI EST MESURÉ (code e27d61b295) — les sauvegardes déjà dans l'app :
1. Carte Datensicherung (Diagnose), À CHAQUE OUVERTURE, sans aucun geste de sauvegarde : 3 photos ENTIÈRES relues
   (backup:admin_reset:latest, backup:werksreset:latest, backup:vor_monat_oeffnen:latest — DiagnoseView l.346, l.350),
   pour n'afficher que date / mois / motif / personne. → CORRIGÉ ici, derrière une clé AUS.
2. Photo complète `sammleBackup` (toutes les clés BACKUP_KEYS + semaines + fils + pièces + vignettes + tranches du journal),
   prise par des GESTES : réouverture d'un mois (abschluss/repository.js l.333), nettoyage des chantiers orphelins
   (baustelleCascade.js l.3077), remise à zéro, effacement des protocoles, Werksreset, restauration, téléchargement manuel.
   Volume prod d'après H9-43 (14.11) : state:eventlog 43 Mo (147 clés) + state:dokumente 7,3 Mo + file:* ≈ 50 Mo + plan:week 1 Mo
   ⇒ une photo complète lirait ≥ 100 Mo, puis l'écrirait en UNE clé. NON TOUCHÉ : ce sont des filets AVANT un geste qui
   détruit ou remplace des données ; les alléger change ce qu'une restauration rend (une photo sans tranches du journal
   VIDE ces tranches à la restauration, backup.js l.1735-1750). Décision M4 nécessaire, voir PROPOSITIONS.
3. Sauvegardes serveur (cron sicherung-taeglich 01:17Z, worker de sauvegarde) : la nuit, hors de l'app. Non touchées.

LE CORRECTIF — clé client neuve AUS : perf:sicherung_nur_kopf_1119 (fiche docs/schalter/perf-sicherung-nur-kopf-1119.md)
- AUS = aujourd'hui, octet pour octet (les lecteurs d'avant sont appelés).
- EIN = la carte ne lit que les TÊTES des photos (select key, typ:value->>typ, erstelltAm:value->>erstelltAm, monat, grund, wer, anlass) ;
  la photo entière du mois rouvert n'est lue qu'au clic « wiederherstellen ». Tête inconnue (démo, poste seul, lecture tombée)
  ⇒ la photo entière, comme AUS. Aucune photo prise, retirée ni modifiée. Aucune migration, aucun texte neuf.
- Fichiers : src/lib/backup.js (2 imports + fin du fichier), src/lib/storage.js (fin : sFelder), src/supabase.js (fin : felder),
  src/modules/diagnose/components/DiagnoseView.jsx (5 lignes remplacées EN PLACE : l.62, 339, 346, 350, 887 ; aucun décalage),
  docs/schalter/perf-sicherung-nur-kopf-1119.md, src/__tests__/t45-sauvegarde-perf-1119/t45-sicherung-nur-kopf.test.js.
