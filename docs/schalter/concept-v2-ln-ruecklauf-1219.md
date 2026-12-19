# `concept:v2_ln_ruecklauf_1219` — le retour des Leistungsnachweise : semaine de prestation, date de réception, délai habituel (K-LN-RUECKLAUF, compte 3)

**Clé** : `read_from["concept:v2_ln_ruecklauf_1219"] = "an"` — AUS par défaut (absente). Lue par le client
(`src/modules/v2/ln/ruecklauf.js#lnRuecklaufAn`, « an » strict) ET par le serveur (`public.v2_ln_ruecklauf_an()`, migration
`supabase/migrations/20261219693000_v2_ln_ruecklauf.sql`, **écrite seulement, jamais appliquée par K-LN-RUECKLAUF**).
« LN » = Leistungsnachweise, les pièces de prestation par Schicht — **pas la paie**.

**Profil** : Geschäftsführung, LN-Management, Teamleitung, Qualitätsmanagement und Statistik (wer heute `ln.select` hat) lesen alle
Nachweise; ein Sakra nur seine eigenen (bestehende Regel von `leistungsnachweise`, unverändert: die Lesefunktion läuft mit den Rechten
des Lesers, SECURITY INVOKER). Mitarbeiter ohne eigene Nachweise: nichts. Noch kein Bildschirm: Lese- und Rechenbaustein für die V2.

**Ce que fait la clé AN**
- Serveur : `v2_ln_ruecklauf_lesen(p_seit)` rend, par pièce, le jour de la Schicht, l'état, la version, la date de demande et la date de
  réception — aucun identifiant, aucune personne, aucun chantier, aucun montant ; au plus 5000 pièces depuis `p_seit` (12 semaines).
- Client (`lnRuecklauf`, pur) : la semaine de prestation (« KW 49/2026 », année ISO) et le jour de réception (heure de Berlin) ; le délai
  médian en jours sur la **première** remise (une pièce corrigée ne garde que la date de sa dernière remise : comptée à part, hors
  médiane) ; par horizon (7, 14, 28 jours) : pièces évaluables, reçues dans l'horizon, part. Non lu → « nicht gelesen » ; rien
  d'évaluable → « nicht messbar » ; jamais 0 inventé.

**Empfehlung: an** — après application de la migration par COORD2 : c'est la première tendance observable demandée par le concept
(13.4), et elle relie enfin les pièces à la semaine de prestation (15.1 point 5).

**Standardwerte** : horizons 7, 14 et 28 jours (`ruecklauf.js#HORIZONTE`) ; période lue 84 jours (12 semaines, migration) ; au plus
5000 pièces.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie ni de projet lue ou écrite.

**Rückweg** : clé ≠ "an" → aucun appel côté client (« nicht gelesen »), la lecture serveur répond 55000. Aucun fichier de l'app n'importe
le module (banc) : clé AUS = app identique. Inverse serveur : `supabase/rollback/20261219693000_v2_ln_ruecklauf_inverse.sql` (les deux
fonctions retirées ; aucune donnée touchée).

**Réserve (relecture A9)** : les LN « au Zeitraum » (`schicht_id` = null, migration p4korr_ln_zeitraum) ne sont PAS comptés : la lecture
passe par la Schicht (join `schichten`) pour trouver la semaine de prestation. À traiter dans un lot suivant (période du Zeitraum).

**Limites** : la date de la première remise n'est pas conservée quand une pièce est corrigée ; aucune comparaison à une référence simple
(dernière semaine comparable) ni erreur de prévision : à faire quand une prévision de retour existera.

**Banc** : `src/modules/v2/ln/__tests__/ln-ruecklauf-1219.test.js` (calcul, clé, app inchangée) ;
`src/modules/v2/ln/__tests__/ln-ruecklauf-1219-sql.test.js` (le SQL lu comme texte : additif, SECURITY INVOKER, champs rendus, inverse,
aucune paie). UTC et Europe/Berlin, sous le surveillant de paie. **Rejeu en base (PGlite) : NON PROUVÉ** — règle COORD3 12:13Z, les mondes
de banc appliquent des migrations « …lohn… » ; à rejouer quand COORD2 aura tranché.
