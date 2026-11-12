# FILE DE TRAVAIL COMMUNE (voir REGLE.md) — tenue par A
| id | compte | prio | état | prérequis | concept |
|---|---|---|---|---|---|
| SMART-* | M2 | haute | PRIS par M2 (propriétaire 07:25Z) | — | plan docs/PLAN-SMART-1112.md |
| H-MAT-VERLUST | M1 (ba-05) | URGENT hotfix | PRIS par M1.ba-05 @07:06Z | — | concepts/H-MAT-VERLUST.md |
| H-CSS-POSTFACH | M3 (chef-css) | URGENT hotfix | LIBRE | — | concepts/H-CSS-POSTFACH.md |
| T01 | M1 | URGENT | RENDU m1/ba-04-t01-1112 @8d15ab7aaa (418460) + hors ligne m1/ba-04-t01-ohne-netz-1112 @db2c8225ea (M1.ba-04) | — | concepts/T01.md — Arbeitsunfall melden (MA) + case Krankmeldung |
| T02 | M1 | haute | PRIS par M1.ba-05 @07:31Z | — | concepts/T02.md — Dégât ou Unfall sur tout véhicule (pool, Fahrgemeinschaft), avec photo et date |
| T03 | M1 | haute | RENDU @1340945cc7 (M1.ba-01) | — | concepts/T03.md — Signalement Unterkunft avec suivi, réponse et photo |
| T04 | M1 | haute | RENDU m1/ba-12-t04-1112 @076b4221b4 (M1.ba-12, 418410) | — | concepts/T04.md — Kraftstoff côté MA : ticket d'urgence, corriger ou retirer une demande, ticket perdu |
| T05 | M1 | haute | RENDU @bed76aabdd (M1.ba-13) | — | concepts/T05.md — Heures : jour non planifié et réclamation |
| T06 | M1 | normale | RENDU m1/ba-02-t06-1112 @c328204190 (M1.ba-02, migration 418450) | — | concepts/T06.md — Urlaub accordé : raccourcir ou annuler |
| T07 | M1 | normale | RENDU @9e3b839ff1 (M1.ba-14) | — | concepts/T07.md — Bußgeld + conducteur à la date + retenue sur paie |
| T08 | M1 | normale | RENDU m1/ba-13-t08-1112 @c2dcd679f8 (M1.ba-13, 418510) | — | concepts/T08.md — Protocole véhicule daté après coup |
| T09 | M1 | normale | RENDU @30ffa7dd36 (M1.ba-02) | — | concepts/T09.md — Imputer un coût à une Baustelle archivée |
| T10 | M1 | normale | RENDU m1/t10-1112 @9f2c7fae89 (M1.ba-01) | — | concepts/T10.md — Unterkunft : Kaution, clés, état des lieux |
| T11 | M1 | basse | RENDU m1/ba-12-t11-1112 @53d41a7fe6 (M1.ba-12 ; migration 418440 à poser) | — | concepts/T11.md — Chat d'une Baustelle terminée : écrire encore 30 jours |
| T12 | M2 | haute | RENDU @fdb80d19f1 | — | concepts/T12.md — État cible des interrupteurs de sécurité + alarme de dérive |
| T13 | M2 | URGENT | RENDU @bcf6e6d236 (déjà fait, reste staging+comptage A) | — | concepts/T13.md — Compte désactivé : fermer vraiment l'accès |
| T14 | M2 | URGENT | RENDU @be29245819 (m2/t14-1112) | — | concepts/T14.md — Mois clos du planning bloqué côté serveur |
| T15 | M2 | haute | RENDU @490d171f08 (m2/t15-1112) | — | concepts/T15.md — Anträge et « Woche abrechnen » vérifiés par le serveur |
| T16 | M2 | haute | RENDU @bcf6e6d236 (déjà fait, reste staging A) | — | concepts/T16.md — Mois clos de l'Unterkunft côté serveur |
| T17 | M2 | haute | RENDU @0ca01e469e | — | concepts/T17.md — Tables miroir et création de clé sans droit |
| T18 | A.chef-lib | URGENT | RENDU @0606383add (a/t18-1112 ; 3 choix propriétaire) | — | concepts/T18.md — Sauvegardes automatiques et hors de la base |
| T19 | A.chef-lib | haute | LIBRE | — | concepts/T19.md — RGPD : concept d'effacement des salariés partis (DOCUMENT seulement) |
| T20 | A.chef-lib | haute | RENDU ACCEPTÉ @3323a2f4f9 (a/t20-1112), A.mig relit 402120 | — | concepts/T20.md — Journal Verlauf : sortir les archives du stockage général |
| T21 | A.chef-lib | haute | RENDU ACCEPTÉ @ecc2f8daef (a/t21-1112, m02 corrigé) ; entre au 34 ; extension 431170 (M2) OUI pour le 35 | — | concepts/T21.md — Archiver les semaines de planning |
| T22 | M2 | normale | RENDU @4a64486034 | — | concepts/T22.md — Fin des doubles écritures (bascule vers les tables) |
| T23 | A.chef-lib | normale | RENDU ACCEPTÉ @76272f15cc (a/t23-1112 v2), A.mig relit 402160 | — | concepts/T23.md — Fonctions serveur : limite d'appels, versions, erreurs |
| T24 | A.chef-lib | normale | RENDU ACCEPTÉ @c7645b0644 (a/t24-1112 v2), A.mig relit 402170 | — | concepts/T24.md — Notifications : envoi groupé, sans doublon |
| T25 | A.chef-lib | basse | PRIS par A.chef-lib (M2.chef-lib-a) @12:55Z ; lot 1 RENDU a/t25-1112 @a789292b53 (431300 + 431310 v3 finale), attend A.mig + choix d'écran M2 | — | concepts/T25.md — Une seule façon de marquer « supprimé » |
| T26 | A.chef-lib | normale | RENDU ACCEPTÉ @37e43016ae (a/t26-1112), A.mig relit 402190 | — | concepts/T26.md — Seuils de rentabilité invisibles aux salariés |
| T27 | M3 | haute | RENDU @80b2064f98 (m3/t27-1112) | — | concepts/T27.md — Statuts en clair (fini « in_pruefung ») |
| T28 | M3 | haute | RENDU @aaec781365 (m3/t28-1112) | — | concepts/T28.md — États d'erreur sur 41 écrans |
| T29 | M3 | normale | RENDU @6f02f1fb4e (m3/t29-1112) | — | concepts/T29.md — « Rückgängig » après suppression ou archivage |
| T30 | M3 | normale | RENDU @73cfbb827f (m3/t30-1112, M3.t30) | — | concepts/T30.md — Plan MA vide : « Erneut laden » |
| T31 | M3 | normale | PRIS par M3.chef-css @07:33Z (démarre au RENDU audit ~07:45Z) | — | concepts/T31.md — Accessibilité : étiquettes, fenêtres, clavier |
| T32 | M3 | basse | PRIS par M3.chef-css @07:33Z (démarre au RENDU audit ~07:45Z) | — | concepts/T32.md — Écrans vides et en-têtes harmonisés |
| T33 | M3 | normale | RENDU @96f8797043 (m3/t33-1112) | — | concepts/T33.md — Tutoriel des profils bureau |
| T34 | M3 | normale | RENDU @b29f0999cc (m3/t34-1112) | — | concepts/T34.md — Tableau de bord métier : Lohn, Verwaltung, LN, Material |
| T35 | M3 | basse | RENDU @4afafe2a99 (m3/t35-1112) | — | concepts/T35.md — QM : PDF de l'Audit-Mappe ; Datencenter : rapport partagé |
| T36 | A.chef-uniques | normale | PRIS par A.chef-uniques (fenêtre A.u-app1) @07:35Z | — | concepts/T36.md — Sortir les gros écrans d'App.jsx |
| T37 | A.chef-lib | haute | RENDU ACCEPTÉ @146762e693 (a/t37-1112), A.mig relit 402110 | — | concepts/T37.md — Temps de travail (ArbZG) bloquant à l'écriture du plan |
| T38 | M2 | basse | PRIS par M2.fautes-serveur @07:59Z | — | concepts/T38.md — Exigences Deutsche Bahn (après les lots de sécurité) |
| T39 | M3 | normale | RENDU @ec55cdbe01 (m3/t39-1112) | — | concepts/T39.md — Boîte commune par domaine (Postfach pro Profil) |
| T40 | A.chef-lib | normale | RENDU ACCEPTÉ @57e4800829 (a/t40-1112) ; allumage après edge (A) + VerbrauchWoche.jsx:236 | — | concepts/T40.md — Alerte carburant par le serveur |
| T41 | A.chef-lib | normale | RENDU ACCEPTÉ (a/t41-1112 v2), acte 77→78 à A.chef-train | — | concepts/T41.md — LN signé : signataire identifié par son compte |
| T42 | M1 | normale | RENDU m1/t42-1112 @edc16dc1b3 (M1.ba-01) | — | concepts/T42.md — Unterkunft : « Anreise am Vorabend » et logement depuis l'offre |
| T43 | A.chef-lib | haute | RENDU ACCEPTÉ @613989b35f (a/chef-uniques-t43-1112, contient a/t43-1112) | — | concepts/T43.md — Recherche globale : Anträge selon les droits |
| T44 | A.chef-lib | normale | RENDU ACCEPTÉ @3bf7bc285b (a/t44-1112), A.mig relit 402130 | — | concepts/T44.md — Notifications automatiques au salarié + rappels quotidiens | (+ alertes d'échéance des documents, App.jsx:1425, ajout 07:40Z)
| T45 | M3 | basse | RENDU @d39ff0aa8f (m3/t45-1112) | — | concepts/T45.md — Écran des indicateurs « entreprise vivante » et des responsabilités |
| T46 | M3 | basse | RENDU @a56d1a588f (m3/t46-1112) | — | concepts/T46.md — Tutoriel intégré, phase 2 (après le 16.12) |
| T47 | M1 | haute | PRIS par M1.ba-11 @07:55Z | — | concepts/T47.md — FZ : heures pendant le férié, coupure à minuit |
| T48 | M1 | haute | RENDU m1/ba-15-t48-1112 @e6a6d68f52 (M1.ba-15, 418470) | — | concepts/T48.md — Bautagebuch de chantier (Sakra + Einsatzleitung, client après validation) |
| T49 | M1 | haute | RENDU m1/t49-1112 @cb42e9bcfa (M1.ba-14, 418500) | — | concepts/T49.md — Retirer un message envoyé (sort sceaux-morts ② du rouge) |
| T50 | A.chef-train | normale | LIBRE | après le 34 | Angle mort de la regex IDIOM.anhaengen (`[...((`) dans gate-sweep.mjs l.247 : la corriger et rendre la liste des portes reclassées AVANT de fondre (mesure A.chef-lib …1ch8) |
| T51 | M1 | haute | RENDU train 35 @c9f2c8eb45 (m1/t51-w2-1112, W1–W6 + F1–F8, 3899 verts, N=0) 12:28Z ; le 1er lot 8a1127bede ne monte pas | fichier remis par le propriétaire à M1 | concepts/T51.md — Projekte & Nachtrag construit exactement sur le modèle du tableur « Nachtrag-Tracker » (4 Lose) + projet identifié dans le Wochenplan |
