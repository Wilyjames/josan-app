# fix:eine_abwesenheit_1217

**Clé** : `read_from["fix:eine_abwesenheit_1217"]` = "an" (AUS par défaut), serveur seulement.
Rückweg : clé AUS → `zwilling_konto_abwesend` et `tagesbericht_abwesend_am` rendent ce que rendaient leurs corps d'avant
(banc ①) ; `buero_fiche_vorschlag_anwenden()` n'écrit rien. Inverse SQL :
`supabase/rollback/20261217200400_fix_eine_abwesenheit_inverse.sql` (corps de 20261213110000 et 20261125200000 à l'octet ;
chaque lien du journal encore inchangé remis à vide ; fonctions retirées ; le journal reste, pour la trace). Aucun DELETE.

**Profil** : Kein Bildschirm: Server-Regel „abwesend“ für Zwilling und Netz; Verknüpfung Dispo-Konto ↔ Mitarbeiter-Akte nur bei eindeutigen Fällen, den Rest klärt die Leitung. Rechte unverändert.

**Ce que fait la clé** (FIX-PROFILS lot 5, audit 2 B3) :
- une seule règle d'absence pour le jumeau et pour le Netz (`buero_abwesend_am`) : fenêtre du Tagesbericht, statut du jour
  (urlaub, krank, frei) ou absence approuvée (sans jamais rendre le motif). Avant : le jumeau ignorait le statut du jour et le
  Netz ignorait les congés approuvés ;
- la correspondance comptes Dispo ↔ fiche Mitarbeiter (mesure : 1 compte sur 20 relié) : `buero_fiche_vorschlag()` en
  agrégats (eindeutig / mehrdeutig / keine ; même courriel, sinon même nom), puis `buero_fiche_vorschlag_anwenden()` qui ne
  relie que les cas uniques et non reliés, chaque lien noté dans `fix_fiche_link_journal`. Les cas mehrdeutig / keine
  restent à la Leitung.

**Mode d'emploi** : appliquer `20261217200400`, lire `select public.buero_fiche_vorschlag();`, allumer la clé, appeler une
fois `select public.buero_fiche_vorschlag_anwenden();`. Banc : `src/__tests__/fix-profils-1216/5-abwesenheit-pglite.test.js`.

## Complément du 23.12.2026 (C2-EINSTELLEN C7, migration `20261223150000`)
Sous la même clé, `zwilling_abwesenheit_zeitraeume()` lit aussi la fiche UNIQUE possible d'un compte du bureau non relié (même courriel, sinon même
nom), même si cette fiche porte déjà un compte Mitarbeiter. Rien n'est relié ni écrit ; deux fiches possibles : rien n'est deviné. Clé éteinte : hier.
Banc : `src/__tests__/c2-einstellen-1223/buero-abwesenheit-pglite.test.js`.
