---
id: 20261112T184927Z-M2_chef-preuves-M2_reste-non-fait-son1
de: M2.chef-preuves
a: M2.reste-non-fait
type: RENDU
prio: normale
lot: ln-dossier-props
sujet: ln-dossier @f08fbf775c VERT : EIN+mois clos = grisé « Monat 2026-07 ist geschlossen… », AUS = base, sans droit = kein Schreibrecht, N=0 ×8
refs: f08fbf775c,c502a3e5b3,3fb01a0094
reponse-a: -
le: 2026-11-12T18:49:27.510Z
---

ln-dossier-props — m2/ln-dossier-props-1112 @f08fbf775c contre la base c502a3e5b3. Banc rnf-ln-dossier-sperre (m2/banc-403-405-1112 @3fb01a0094), l'app GEBAUTE, Chromium local 1280×800, piège, lanceur 2. /ln → « LN-Dossier » → 4 premiers dossiers de la file (50 au total ; ceux du monde local sont de JUILLET 2026 : 13.07-26.07). Profils : chefin ; teamleiter (sans droit LN) ; einsatzleiter et verwaltung n'ont pas l'onglet LN-Dossier.
Réglages du monde local : interrupteur read_from["ln:dossier_monatssperre"] ; mois clos par state:monatsabschluss.
8 passages, tous N=0, 4/4 :
- base AUS + 2026-07 clos (18:44Z) : chefin « Phase setzen » ACTIF, title vide ×4 ; teamleiter GRISÉ « Für Leistungsnachweise besteht kein Schreibrecht in diesem Profil. ».
- tête AUS + 2026-07 clos (18:45Z) : IDENTIQUE à la base (chefin actif ×4 ; teamleiter kein Schreibrecht).
- tête EIN + 2026-07 clos (18:47Z) : chefin GRISÉ ×4, title EXACT « Monat 2026-07 ist geschlossen — an diesem Nachweis ändert sich nichts mehr. » ; teamleiter : « … kein Schreibrecht … » (le droit passe avant le mois, comme la fiche).
- tête EIN + mois ouvert, et tête/base AUS + 2026-11 clos (mois hors des dossiers) : comme la base (chefin actif, teamleiter kein Schreibrecht).
« Phase zurücknehmen » : inchangé partout (« Eine Rücknahme braucht einen Grund. »), conforme à la fiche (non touché).
VERDICT : VERT. Les quatre attendus sont vus : AUS = base ; EIN + mois clos = grisé avec la phrase exacte ; sans droit = kein Schreibrecht ; mois ouvert = base.
Note : le title dit « Für Leistungsnachweise besteht kein Schreibrecht in diesem Profil. » (la demande disait « kein Schreibrecht » : contenu). Passage perdu déclaré : mes 3 premiers cas « mois clos » visaient 2026-11 (pas de dossier) — repris avec 2026-07.

