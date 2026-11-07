# LOHN-MINEURS — les mineurs paie de l'audit (compte B, relecteur C.aud-lohn)

Session `session_013TyqLHGbDdoe4MAxvei7pk` (B.paie), coordinateur `session_013TyqLHg7pupmaGcFQaNCwD`. Ordre de Wilfrid
« traite tout » (A, 20261107T064822Z-A-B-x577). Branche `coord/lohn-mineurs`, partie de `k3/deploy-t24d` 8b38f205d,
avec les trois lots lohn acceptés absents du train 24 (prévus au train 25) fusionnés d'abord : lohn-buero 9fc7764da,
lohn-droits cf8270e47, paie-reelle-prod 82484c68e. Migrations : 155000-157499 (155000 = B.lohn) ; ce lot : 155100.
Aucune donnée réelle (MA-1…), aucun SQL de paie.

## État
- 07.11 · 07:00Z · lot reçu. Fusions préalables : 1 conflit App.jsx:604/605 (deux ajouts disjoints, gardés tous deux).
- 07.11 · Wartezeit EFZG chantier ✓ · m1 Urlaub § 5 BUrlG ✓ · m2/m3/m12 Fixgehalt ✓ · m6 ÜZ par jour ✓ (jeton A
  071426Z, L290/16143/16597) · m8 banc de garde (aucune correction) ✓ · m11 deux Grundlohn, deux lignes ✓ ·
  L-D7 + fuite L-M8 (state:lohnfreigabe brutto) : migration 20261107155100 ✓ · vertragVerlauf depuis le journal ✓ ·
  PDF Büro et Verlauf-PDF joués ✓.

## Décisions (PROTOCOLE §0)
- m3 : le Fixgehalt couvre les absences PAYÉES (F0, R354) ; une journée NON payée (grille n°153/179, « Unbezahlt
  frei », Wartezeit) se retire au prorata des jours ouvrés. Le clic « unbezahlt » du Büro-Kalender n'écrit rien
  pour une journée pleine (session seule) : le chemin durable est l'Antrag « Unbezahlt frei ».
- m6 : PAR JOUR (KONFORMITAET 04.11, la plus récente ; type « nach X h/Tag » ; fiches réelles).
- m8 : aucune correction — l'Administrator voit tout (l.155, décision du 11.08) ; la chefin porte les droits Lohn ;
  aucun montant dans la cloche.
- m11 : esprit de la décision 39 (Wilfrid, 06.09) — « le papier dit ce que la paie a fait ».
- L-D7 : l'EL garde le suivi (aucun droit retiré) ; la seule clé qui portait un € par personne depuis L-M8
  (state:lohnfreigabe) passe à la projection, comme state:bueroabschluss.
- vertragVerlauf : rebâti seulement si la chaîne du journal est cohérente ; sinon `konflikte`. La jouer en prod : A.
