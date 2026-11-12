# SMART F2 : 20261112420100 (CH3) et 20261112420200 (CH6) — A.mig, 12.11.2026

Base : PG16, prod 33a + file du 34 + 402100 (T21). Pose et rejeu ×2 : rc 0, rejeu diff 0.

## 420100 smart_konto_ablage (m2/smart-ch3-1112 @3cfc13609b ; même fichier sur a/chef-uniques-smart-1112) : OUI
- Fichier additif : 1 table neuve (RLS active, aucun droit pour anon ni authenticated, classe betrieb), 5 fonctions.
- AUS : la garde lève 42501 (vérifié comme authenticated : « smart.auftragsbuch_server ist aus »). Le client garde le localStorage.
- Seul son propre compte (auth.uid) est lu ou écrit ; le contrôle de concurrence passe par stand (40001).
- Remarque : la FK profil → profiles est sans ON DELETE. Un profil qui a une ligne ne pourra plus être supprimé en dur. Précédent : 25 FK en NO ACTION existent déjà vers profiles (team_*). Pour une donnée purement personnelle, ON DELETE CASCADE serait plus juste. Non bloquant.

## 420200 audit_probe_ablage (m2/smart-ch6-1112 @1f334a016f) : OUI
- Fichier additif : 1 table neuve (RLS, aucun droit direct), 5 fonctions. AUS → 42501. anon : permission denied (vérifié).
- Ne range que le verdict des 6 points : ni nom de personne, ni pièce.
- Remarques (non bloquantes) :
  1. La garde juge sur six noms de rôle écrits en dur (rolle_aus_drole), pas sur un droit authorize(...) réglable dans le Rechte-Editor. Un droit dédié (ou ansicht.lage) alignerait le serveur sur l'éditeur.
  2. gemessen_von → profiles sans ON DELETE (même remarque que 420100).

## Numéros
420100 et 420200 sont uniques sur toutes les branches distantes, et postérieurs à la prod (20261111430100) comme à 402100.

## Têtes à jour (12.11 ~08:55Z) — après mes remarques
- **420100 CH3** @4a0fb8f2d2 : FK ON DELETE CASCADE. OUI.
- **420200 CH6** @def1395055 (plus récente que le @cca2d30741 annoncé) :
  - droit réglable sonder.smart_radar (hat_recht), semé une seule fois pour les six profils, master inamovible ;
  - gemessen_von ON DELETE SET NULL.
  - OUI. Les deux remarques sont levées.
- **420300 CH4 smart_relais** @94f5cba526 : OUI.
  - Additive. RLS sans droit direct. AUS → 42501 (vérifié). anon refusé.
  - FK CASCADE sur von_konto, SET NULL sur beantwortet_von.
  - Remarque non bloquante : la PK est (id, von_konto), mais smart_relais_beantworten met à jour `where id = rid` seul. Deux demandeurs avec la même id client seraient répondus ensemble. Sans conséquence si l'id est un uuid client ; sinon, ajouter von_konto à la réponse.
- Pose des trois ensemble sur prod 33a + 34 (q34b), rejeu ×2 : rc 0, rejeu diff 0.
