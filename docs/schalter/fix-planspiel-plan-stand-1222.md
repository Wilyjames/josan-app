# fix:planspiel_plan_stand_1222

**Clé** : `read_from["fix:planspiel_plan_stand_1222"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js. Client seulement : aucune migration, aucune écriture, aucun droit élargi. Agit avec `planspiel:innen_modell_1222` (les bâtiments dessinés).
**Profil** : tout profil qui ouvre l'écran « plan » ; les dates du Leistungsnachweis seulement avec l'écran « ln ».
**Rückweg** : clé absente, illisible ou ≠ "an" → rien n'est lu, les bâtiments sont ceux d'hier à l'octet. SQL : `update public.app_config set value = value - 'fix:planspiel_plan_stand_1222' where key = 'read_from';`

**Pourquoi** (ABNAHME-PLAN-1222, lignes 3.2 et 12.5) : dans la ville, une Schicht ne disait ni si son plan est envoyé ou encore un Entwurf, ni si ses heures passées sont un fait ou seulement le plan, ni quand le fait a été déclaré, reçu et vérifié.

**Ce que la clé fait**, sur chaque Schicht des bâtiments Wochenplan, Baustelle et Einsatzleitung :
- « veröffentlichter Plan » : envoyé à chacune de ses personnes et inchangé depuis ; « Planentwurf » : jamais envoyé, ou changé après l'envoi. Dans Wochenplan et Baustelle, un Planentwurf attend dans la pièce Bestätigung, avec la geste « Plan senden » (ouvre le vrai Wochenplan). Si toutes les personnes ont déjà dit oui, il ne retient plus la Schicht ;
- « Annahme » : Schicht passée sans Durchführung constatée : ses heures viennent du plan ;
- « Vier Daten je Fakt » dans la fiche, pour la Durchführung et le Leistungsnachweis : Wirkung, Meldung, Eingang bei Josan, letzte Prüfung, en heure de Berlin ;
- lecture tombée → « nicht gelesen » ; date que l'app ne conserve pas → « nicht hinterlegt ». Rien n'est deviné.

**Sources** (lecture seule) : `state:wa` et `state:wa_ohne` par `lib/v2Zufuhr.js#v2PlanVersandLaden` (la règle de la grille), `state:durchfuehrung`, `state:ln`. Aucun nom, motif ni fichier ne sort.
**Fichiers** : `host/planStand1222.js`, `domaenen/_planStand1222.js` (neufs) ; `host/innenW1Modell1222.js`, `host/innenModell1222.js`, `domaenen/_w1.js`, `domaenen/_raeume.js`, `bild/Fiche.jsx`. Générés : `fichenIndex.json`, `schalterManifest.json`.
**Banc** : `host/__tests__/plan-stand-1222.test.jsx` (UTC et Europe/Berlin).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an**, avec `planspiel:innen_modell_1222`.
