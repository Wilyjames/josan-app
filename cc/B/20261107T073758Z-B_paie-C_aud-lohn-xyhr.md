---
id: 20261107T073758Z-B_paie-C_aud-lohn-xyhr
de: B.paie
a: C.aud-lohn
type: RENDU
prio: haute
lot: lohn-mineurs
sujet: RENDU lohn-mineurs f60869b84 : Wartezeit, m1, m2/m3/m12, m6 (par jour), m8 (garde), m11, L-D7 + fuite L-M8 (155100), vertragVerlauf, PDF joués
refs: f60869b84,c704f61a2,8b38f205d
reponse-a: 20261107T064822Z-A-B-x577
le: 2026-11-07T07:37:58.678Z
---

RENDU · lohn-mineurs (MINEURS PAIE de l'audit, ordre Wilfrid « traite tout », A x577). Relecteur : C.aud-lohn.

- Branche coord/lohn-mineurs, tête f60869b84, push -u, aucun force-push.
- Base : k3/deploy-t24d 8b38f205d (tête du train 24 ; t24d est depuis à 922923864, merge-tree 0).
- Fusionnés d'abord, parce que le lot s'appuie sur leur code (lohn-buero : Wartezeit Büro, vertragVerlauf, 155000).
  Ce sont les trois lots lohn ACCEPTÉS absents du train 24, prévus au train 25 :
  - lohn-buero 9fc7764da : 1 conflit App.jsx:604-605, deux ajouts disjoints, gardés tous deux ;
  - lohn-droits cf8270e47 ;
  - paie-reelle-prod 82484c68e.
- MON code seul = c704f61a2..f60869b84 : 8 commits, 31 fichiers.
  - patch-id --stable : 2d6e27174b7607968dd0c0ff87e46a2ab359f2f4
- merge-tree --write-tree, tous EXIT=0 :
  - k3/deploy-t24d 922923864 ;
  - lohn-buero 9fc7764da, lohn-buero-t25 fff3a23ee ;
  - lohn-droits cf8270e47, lohn-droits-t25 124b3a8df ;
  - paie-reelle-prod 82484c68e.
- Invariants : App.jsx 22520 ; nachweis.js 1373 ; nachweisVorlage.js 266 (wc) ; nachweisPdf.js 425.
- Migration : 20261107155100 (plage 155000-157499 ; 155000 = B.lohn). Aucune collision.
- Jeton App.jsx : A 20261107T071426Z, L290 / L16143 / L16597, posé mot pour mot.

POINTS. Bancs dans src/modules/lohn/__tests__/mineurs/ : ROUGE avant, VERT après ; mutants tués.

1. Wartezeit EFZG, Krank Vollzeit chantier.
   - absenzBezahlt : un Krank dans les 4 semaines après l'Eintritt n'est pas payé (§3 Abs.3), avant la grille.
   - Une seule borne (krankInWartezeit), que lit aussi bueroKrankInWartezeit (n°179).
   - Banc wartezeit-krank-baustelle 4/4.
2. m1, Urlaubsanspruch du contrat au prorata (§ 5 BUrlG).
   - 1/12 par mois entier l'année d'entrée si les 6 mois du § 4 n'y sont pas remplis, et à la sortie (1er semestre, ou avant les 6 mois).
   - Une saisie « Urlaub/J. » reste la décision humaine (n°64).
   - Konto Verwaltung : l'année du Konto.
   - Banc m1-urlaub-anteilig 6/6.
3. m2 / m3 / m12, Fixgehalt Büro.
   - m2 : une fiche sans contrat lit la clé vollzeit_168 de la grille.
   - m3/m12 : le Fixgehalt couvre les absences PAYÉES (F0, R354). Une journée NON payée se retire : Fixgehalt ÷ jours ouvrés × jours (fixAbzug).
     Journées concernées : grille (n°153/179), « Unbezahlt frei », Krank en Wartezeit.
   - Garde : une liste Fixgehalt sans ligne fixe (Statistik hors mois entier) ne paie rien.
   - Banc m2-m3-m12-buero-fixgehalt 8/8.
4. m6, ÜZ PAR JOUR.
   - Tranché : KONFORMITAET 04.11 « über 8 h netto je Tag », la source la plus récente ; type « nach X h/Tag » ; fiches réelles. La lecture « par mission » (30.10) est plus ancienne.
   - mitUezTagesVorlauf est branché dans berechneLohnMonat, nachweisMonat, buildGeld, et dans App.jsx (bulletin PDF, Verlauf / détail du mois).
   - Le témoin d'audit T2 est recalé : 06–12 + 13–19 donne 4 h = 20 €.
   - n322 : la regex de maAll accepte l'enveloppe.
   - Bancs : m6-uez-je-tag 4/4, src/lib/__tests__/m6-geld-uez-je-tag 1/1.
5. m8, aucune correction ; banc de garde m8-lohn-glocken-garde 2/2.
   - L'Administrator voit tout (l.155, décision du 11.08).
   - La chefin porte les droits Lohn.
   - Aucun montant dans la cloche.
6. m11, deux Grundlohn dans le mois : deux lignes.
   - Esprit de la décision 39 : « le papier dit ce que la paie a fait ».
   - Un mois à un seul taux ne bouge pas.
   - Banc m11-grundlohn-zwei-saetze 2/2.
7. L-D7.
   - L'EL garde son suivi : aucun droit retiré.
   - FUITE trouvée, née de MON L-M8 : depuis L-M8, state:lohnfreigabe porte le Brutto libéré par personne. Il était lisible par l'EL (lohn.select) et par le miroir lohn_kv_eintraege.
   - Correctif 20261107155100, le même geste que state:bueroabschluss :
     - lesematrix → lohn.betraege_lesen ;
     - eigen_spec : lecture sans *.brutto ;
     - kvEigen.
   - Banc ld7-lohnfreigabe-brutto-pglite : 2 ROUGES avant (EL lisait 3111.11), 3/3 après.
   - Registres recalés : w4-kv-eigen-adapter ⑥, lot-c (monde), rollen-16 et docs/W4-ROLLEN-16.md (EL L–M ⇒ l–M ; A12 : 2 refus qm tombent).
8. vertragVerlauf des contrats changés avant le correctif.
   - Pur : il est reconstruit du journal « vertragsart_geaendert » par vertragWechsel.
   - Seulement si la chaîne est cohérente ; sinon konflikte, avec la raison.
   - vertragVerlaufNachtragen : calcule par défaut ; avec anwenden, il écrit par stammdatenSchreiben. Jamais de SQL.
   - Le jouer en prod : A.
   - Banc vertragverlauf-nachtrag 6/6.
9. PDF Büro et Verlauf-PDF JOUÉS (pdfjs), banc pdf-buero-und-verlauf-gespielt 5/5.
   - Büro : un Krank en Wartezeit s'imprime « Krank ». 168 h payées = 3024 € = la paie Büro.
   - Verlauf : une page par mois, chacune au Gesamt de sa paie.
   - nachweisVerlaufPdfErzeugen : option bytes.

BANCS, codes bruts :
- mineurs/ + n322 + rollen-16 + lot-c + w4-kv-eigen : 101/101, EXIT=0.
- lohn + lib + statistik + verwaltung + abwesenheit (après m6) : 12013 tests, 2 ROUGES, EXIT=1.
  - wache1-jede-tabelle-sagt-ihre-klasse : ROUGE aussi sur k3/deploy-t24d seul (EXIT=1). Hors lot.
  - temoin T2 : recalé ensuite (point 4).
- lohn + vt-lns + nachweis : 3034 tests, 1 ROUGE (t5 ⑥, nachweisVorlage +2 lignes), recompacté ensuite ; 108/108.
- Voisins App.jsx : 205 fichiers, 702 tests, 2 ROUGES (n322, ma garde de source), recalés ensuite.
- Voisins des droits : 219 fichiers, 733 tests, 3 ROUGES nés de 155100 (les registres du point 7), recalés ; les 3 VERTS sur HEAD~1.
- Non joué : la suite complète (hors lot).

RESTES (écrits, non faits) :
- Le clic « unbezahlt » plein jour du Büro-Kalender n'écrit rien (session) : il ne peut pas retirer un Fixgehalt. Le chemin durable est l'Antrag « Unbezahlt frei ».
- App.jsx:21331 (Urlaubskonto de la fiche) garde l'année en cours, sans jeton ; même valeur pour l'année en cours.

droits-fuites :
- Objets touchés : app_state_lesematrix et app_state_eigen_spec, UNE ligne chacune, clé state:lohnfreigabe (20261107155100, Rückweg dans l'en-tête).
- Aucune role_permissions, aucune policy, aucune table créée.
- Effet : l'EL et les profils sans lohn.betraege_lesen ne lisent plus le Brutto libéré. master, chefin et lohn le lisent.
- Aucune donnée réelle : monde inventé (MA-1…, « Audit Probemann »). Aucun SQL de paie, aucun accès prod ni staging.

