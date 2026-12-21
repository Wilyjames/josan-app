# fix:vertretung_recht_1217

**Clé** : `read_from["fix:vertretung_recht_1217"]` = "an" (AUS par défaut), serveur seulement.
Rückweg : clé AUS → `rollen_von` rend, pour chaque compte, ce que rendait le corps de 20261031123730 (c14) (banc ①) ; une
ligne du journal ne donne alors aucun droit ; `zwilling_vertretung_rechte_erteilen()` n'écrit rien. Inverse SQL :
`supabase/rollback/20261217200500_fix_vertretung_recht_inverse.sql` (rollen_von au corps de c14 à l'octet ; fonctions
retirées ; le journal `zwilling_vertretung_recht` reste, pour la trace). Aucun DELETE.

**Profil** : Vertretung (anwesendes Konto) erhält für den Tag die Rechte des abwesenden Profils — nie `lohn` noch `master`; die Leitung kann sie entziehen. Rechte: tageweise erweitert.

**Ce que fait la clé** (FIX-PROFILS lot 6, audit 2 B2) : le suppléant recevait l'étape du titulaire absent, mais ni l'écran
ni le droit d'écrire pour la faire. Sous la clé :
- `zwilling_vertretung_rechte_erteilen(p_tag)` (service_role, une fois par jour) : pour chaque profil absent ce jour
  (`zwilling_profil_abwesend`) qui a une Vertretung, chaque compte présent de la Vertretung reçoit les droits du profil
  remplacé **pour ce jour seulement** (von = bis = p_tag). Jamais `lohn` ni `master` : ceux-là restent des gestes humains
  (contrainte de table). Rejouable sans doublon ;
- `rollen_von` (donc `authorize`, `hat_recht_fuer` et les policies) ajoute ces rôles le jour dit (heure de Berlin), dans les
  deux branches (union des profils, et `rechte_nur_aktives_profil`). Les droits restent l'UNION des profils ;
- `meine_vertretung_rechte()` (authenticated) : ce que l'appelant tient aujourd'hui pour un autre, pour que l'écran le dise ;
- `zwilling_vertretung_recht_entziehen(id, grund)` (Leitung) : retire avant la fin ; la ligne reste (entzogen_am, grund).

**Audit** : chaque droit est une ligne de `zwilling_vertretung_recht` (konto, profil, von, bis, grund, erteilt_am,
entzogen_am, entzogen_von, entzug_grund) ; RLS fermée au client, rien n'est jamais effacé.

**Reste à faire (noté)** : appeler `zwilling_vertretung_rechte_erteilen()` chaque matin (cron de la Leitung) ; l'onglet du
profil remplacé dans le menu passe par App.jsx, où aucune ligne n'est ajoutée dans ce lot — l'écran lit
`meine_vertretung_rechte()` quand ce câblage sera fait.

**Mode d'emploi** : appliquer `20261217200500`, allumer la clé, planifier l'appel quotidien.
Banc : `src/__tests__/fix-profils-1216/6-vertretung-recht-pglite.test.js`.
