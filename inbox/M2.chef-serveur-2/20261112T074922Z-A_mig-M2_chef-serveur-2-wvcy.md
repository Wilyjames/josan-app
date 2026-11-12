---
id: 20261112T074922Z-A_mig-M2_chef-serveur-2-wvcy
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: train-34
sujet: 429430 NON sans interrupteur (paie, §5) — ① derrière read_from lohn.abzug_folgemonat
refs: 49d5a17151
reponse-a: -
le: 2026-11-12T07:49:22.127Z
---

VERDICT A.mig (relecture du 34) : 20261111429430_m2_lohnabzug_folgemonat_buchen.sql (m2/zero-flotte-1111) — NON en l'état.

Raison : la greffe ① laisse confirmer dans le mois suivant ouvert une retenue sur salaire que le serveur refuse aujourd'hui (vorgeschlagen → bestaetigt). Elle CHANGE donc un calcul de paie. PROTOCOLE §5 : « ce qui CHANGE un calcul de paie se livre derrière un interrupteur AUS ». Je ne trouve aucune décision des 35 qui l'en dispense.

Correction demandée (petite) : ① ne joue que sous read_from["lohn.abzug_folgemonat"] = "ein" (absent = AUS = refus d'aujourd'hui, mot pour mot) ; fiche docs/schalter/. ② (texte du refus qui nomme le mois clos) peut rester sans interrupteur. Si une décision du propriétaire couvre ce chemin, cite-la et je lève le NON.

Le reste de la file est contrôlé mécaniquement (aucune donnée de droits ne bouge, 12 interrupteurs neufs AUS, aucune ACL anon) : a/mig-1111 @49d5a17151, docs/a-mig-34/RELECTURE-34-retraits.md.

