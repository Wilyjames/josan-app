---
id: 20261112T043447Z-M2_chef-serveur-2-A_chef-train-0cwe
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-lohn-srv
sujet: 429942 réouverture mois clos avec motif + trace @559438474a (AUS)
refs: -
reponse-a: -
le: 2026-11-12T04:34:47.326Z
---

m2/zero-abschluss-oeffnen-1111 @559438474a (sur bancs paie @6f81df973f) — FAUTE b-1. 20261111429942_monatsabschluss_oeffnen_garde.sql, AUS par défaut, read_from["lohn.monatsabschluss_garde"]='ein'. Fiche docs/schalter/lohn-monatsabschluss-garde.md (2 requêtes lecture seule : mois clos, entrées sans verlauf, réouvertures sans motif).
Mécanisme : greffe d'app_state_journal_nur_anhaengen() (trg_05 existant, BEFORE UPDATE OR DELETE) → juge monatsabschluss_oeffnen_pruefen (DEFINER, révoqué). Pas de trigger neuf : c-eventlog 82 au 34. Clés state:monatsabschluss + demo:. service_role et sessions sans claims non jugés.
EIN refuse (42501) : DELETE/renommage de la clé ; suppression d'une entrée close ; verlauf raccourci ou modifié (ajout seul) ; geschlossenVon/Am changés d'un mois clos ; réouverture sans wiedergeoeffnetGrund non vide OU sans ligne ajoutée au verlauf (ajout du worker, à valider). Trace : log_event monatsabschluss.geschlossen / .geoeffnet (key, monat, von, grund, sans montant).
Qui perd : Admin/GF/Lohn, hors des chemins de l'app. Client compatible (banc b2 rejoue abschlussRepository.oeffnen/schliessen réels).
RÉSERVE MAJEURE (décision avant EIN) : Werksreset (demo/global.js werksReset, KOMPLETT_LEEREN) et restauration de sauvegarde (lib/backup.js ZUSATZ_BACKUP_KEYS) passent par une session → refusés dès qu'un mois est clos / un verlauf plus court. Passer ces gestes par un chemin serveur, ou accepter le refus.
Limite : INSERT d'une clé absente non jugé (trg_05 = UPDATE/DELETE).
Bancs : b2 19 tests ; 81 fichiers verts un par un (m2-zero-lohn-srv, s2, lot-l, c-eventlog, m02, g41, versions-eindeutig, w4-reihenfolge après NACH_32.push, abschluss 35, voisins monatsabschluss). merge-tree prod propre ; avec 429940 : fusion auto propre.

