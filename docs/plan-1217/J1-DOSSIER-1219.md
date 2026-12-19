J1 · « Basis 0 Std. beauftragt » au téléphone — scénario STAGING pas à pas (pour COORD2 ; lecture seule)

But : prouver sur staging que la ligne « Gemessen wie die Kette der Stunde » du Leitstand ne dit plus jamais
« Basis 0 Std. beauftragt » sèche (correctif 1f174f8b3c, en prod e975655dc8, lecteur src/lib/basisNull1219.js,
KetteResteKarte.jsx, sous fix:kein_falsches_gruen_1219). Bonus : tuile KILOMETER du Wochenrückblick.

0. Préalables (COORD2 vérifie, sans rien écrire)
   - Staging sert un build qui CONTIENT 1f174f8b3c (e975655dc8 ou plus récent) : git merge-base --is-ancestor 1f174f8b3c <sha staging>.
   - Carte read_from de staging (lecture app_config) : relever, sans les changer, les valeurs de
     fix:kein_falsches_gruen_1219, hotfix:lesbar_1215, zwilling:leitstand_voll_1213, concept:leitstand_kette_reste_1214.
     La ligne testée n'existe que si leitstand_voll_1213 = an ET kette_reste_1214 = an ET lesbar_1215 = an.
     Si kein_falsches_gruen_1219 ≠ an sur staging : le test J1 dit seulement « AUS = hier » (attendu : « Basis 0 Std. beauftragt »
     peut encore paraître) — le noter, ne PAS allumer la clé sans le feu du Chef.
   - Comptes : chefin (ou master) de campagne ; jamais Ali Busmaa ni Mohamed Zakhnini ; .env.staging.users jamais ouvert.
   - Téléphone : viewport 390 × 844 (ou un vrai téléphone), locale de-DE, fuseau Europe/Berlin. Garde réseau : seuls staging et son Supabase.

1. Connexion chefin → l'app s'ouvre sur « Lage » (sinon menu → Lage).
2. Dans la Lage, descendre jusqu'au Leitstand (bloc monté sous zwilling:leitstand_voll_1213), carte « Kette der Stunde » / reste
   de la chaîne. Ancre à relever : [data-anker="zwilling.leitstand.kette-reste.zeitraum"].
   Si la carte affiche « Der Wochenplan ist nicht gelesen — … » : attendre 20 s, relever, passer à 4.
3. Relever le TEXTE EXACT de la ligne « Gemessen wie die Kette der Stunde: <fenêtre> · <Stand> · <Basis…> ».
   Verdict (clé kein_falsches_gruen_1219 = an) :
     VERT  si la partie Basis vaut soit un nombre > 0 (« Basis N Std. beauftragt … »),
           soit « keine beauftragte Stunde im Zeitraum gelesen » (toutes les semaines du fenêtre lues, 0 heure),
           soit « Basis nicht gelesen » (une semaine du fenêtre manque).
     ROUGE si « Basis 0 Std. beauftragt » apparaît.
   Capture d'écran (deviceScaleFactor 2) de la carte, noms masqués si la capture sort de la session.
4. Contre-épreuve « lecture tombée » (seulement si le banc navigateur le permet, sans écrire) : recharger la page en faisant
   échouer (500) les lectures du plan (rpc plan_woche_lesen) → attendu « Basis nicht gelesen » ou « Der Wochenplan ist nicht
   gelesen », jamais « Basis 0 Std. ». Si l'outil ne sait pas couper une lecture : écrire « contre-épreuve NON JOUÉE ».
5. Bonus KILOMETER : menu → Fuhrpark → Bedarf/Zuordnung → onglet « Wochenrückblick ». Normal : « KILOMETER <n> km ».
   Avec la lecture state:fuelreq coupée (500) : attendu « KRAFTSTOFF nicht gelesen » ET « KILOMETER nicht gelesen »
   (jamais « 0,00 € » ni « 0 km »).
6. Règles d'écran à cocher sur chaque capture : aucun montant de paie, aucun motif d'absence (seulement « Abwesend »),
   aucun id technique, « Std. » (jamais « h »), dates TT.MM.JJJJ.
7. Rendu à DOSSIER : sha staging, valeurs des 4 clés relevées, texte exact de la ligne (étape 3), résultat 4 et 5, heure date -u.

Après pose de reprise/dossier-audit-1219 (clé fix:dossier_audit_1219, AUS tant que le Chef ne l'allume pas) — trois points à
ajouter au même passage, clé AN sur staging seulement si COORD2 le décide :
   a. MA (téléphone puis bureau 1366) → Heute → carte « Neu in Team » : fil de Schicht coupé (chat:konv:b_…) →
      « nicht gelesen » + « Nachrichten nicht gelesen. » ; jamais « alles gelesen » + « Noch keine Nachrichten. ».
      NB : au téléphone (390) la carte n'est pas montée — vérifier au bureau.
   b. chefin → Fuhrpark → Fahrzeugakte d'un véhicule → onglet « Journal » : Verlauf lu en partie → « Journal (—) » ou
      « Journal (mind. n) », plus de « Keine Einträge » à côté de « Journal unvollständig ».
   c. chefin → Wochenplan → changer une cellule (SEULEMENT sur un compte et une semaine de campagne, sinon NON JOUÉ) →
      bandeau « Wirkung dieser Änderung » ; state:projekte coupé → « LV: nicht gelesen » + « Projekte nicht gelesen —
      LV-Wirkung nicht geprüft. », jamais « nicht berührt ».
