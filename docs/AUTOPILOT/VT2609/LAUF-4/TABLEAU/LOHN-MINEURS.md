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
- 07.11 · 09:15Z · décision B (a) : ce lot porte les mineurs paie au train 25, lohn-ouverts cfc21c8bb retiré.
  Wortlaut n°560 repris (copie de contenu, 09a68a27b) ; m8 → n°560 ② (LOHN_GLOCKE = dispo:lohn). VERDICT C.rel-lohn
  T1 (REJETÉ f60869b84, r35-g1 écran ≠ PDF) : NachweisTab parcourt `versionen`, r35-g1 le garde ✓. M5 ✓ · S2 témoin ✓ ·
  S3 Prüfassistent `schichten_ueberschneiden` ✓ · S5/S7/N4 en bancs ✓. C.aud-lohn 07:24 : n°1 taux explicite par
  fonction → une ligne par taux (e2b : 4e réécriture admise, nommée) ✓ · n°2 « Lohn ≈ » au jour civil (jeton A
  080620Z, L11197-11198) ✓ · n°3 décision, sans code ✓ · n°4 BueroTab détaille le retrait ✓ · n°5 Feiertag dans un
  Unbezahlt retiré ✓. Une seule migration lohnfreigabe : 155100. liens --plan --controle 0.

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
- S2 : la nuit 22–06 compte au jour de son DÉBUT (ligne du Nachweis, fiches réelles datées au début).
- S3 : un chevauchement ne se devine pas : la paie compte ce qui est écrit, le Prüfassistent le signale (hoch).
- Vorlauf du bulletin App (printLohnabrechnung) : `wirk.zaehlt`, l'ensemble payé du document lui-même ; l'aligner
  sur zaehltMit demande d'autres lignes App → RESTE à A.
- n°560 ③ (Krank après la Wartezeit) : la Wartezeit vaut des deux côtés (chantier et Büro), comme lohn-ouverts.
- C.aud n°3 : Wortlaut l.1032/1038 (ordre de l'Inhaber) : Teilzeit = 12 j ; la saisie par personne (`urlaubTage`)
  couvre déjà un Teilzeit sur 5 jours. Proposition à A : un champ « Arbeitstage/Woche » pour un plancher BUrlG.
- C.aud n°5 : EFZG § 2, Lohnausfallprinzip — un Feiertag DANS un Unbezahlt accordé n'est pas payé → retiré ; la base
  du retrait = lun.–ven. du mois, Feiertage compris (le Fixgehalt les paie). Krank en Wartezeit un Feiertag : payé.
- C.aud n°1 : un taux EXPLICITE par fonction est tout entier Grundlohn (satzHerkunft.grund) : une ligne par taux.
