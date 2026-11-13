# Scénarios profonds — 2 par profil, puis les scénarios croisés

> **ÉTAT AU 25.07.2026 — les 24 scénarios de profil sont joués et verts, et
> trois scénarios croisés s'y ajoutent** (13 · entre Mitarbeiter, 14 · entre
> bureaux, 15 · l'app dans ses retranchements).
> Chacun existe comme test exécutable dans `src/__tests__/szenario.*.test.js`
> et traverse les vrais repositories. Ils ont mis au jour **10 défauts réels**,
> tous corrigés et déployés — aucun n'avait été vu par les 1 300 tests
> précédents, qui vérifiaient les gestes un par un et jamais la journée
> entière.
>
> | # | Défaut | Trouvé par |
> |---|---|---|
> | 1 | Annuler un constat « nicht durchgeführt » laissait la note du MA pénalisée | Mitarbeiter 1B |
> | 2 | La Zuordnung véhicule sur période perdait son auteur | Fuhrpark 4A |
> | 3 | Le protocole de reprise créait une affectation sans nom ni auteur | Fuhrpark 4B |
> | 4 | Une panne sans chiffrage pouvait être remontée (`+null` = 0 €) | Fuhrpark 4A |
> | 5 | **Material et Statistiker voyaient les arrêts maladie et les fiches de paie** | Verwaltung 6B |
> | 6 | Un document renouvelé ne débloquait pas le Mitarbeiter | Verwaltung 6A |
> | 7 | Le message WhatsApp du plan n'était pas testable (enfermé dans App.jsx) | Mitarbeiter 1B |
> | 8 | La remise à zéro effaçait sa PROPRE trace d'audit | Administrator 12A |
> | 9 | `rgb()` rendait `NaN` — PDF cassé au moment de l'envoi | Exports |
> | 10 | **`07:00-07:00` était payé 23 h nettes** — une faute de frappe valait une garde de 24 h | Grenzfälle 15C |
>
> Une règle est devenue **réglable** plutôt que figée : le blocage de la
> planification par les documents (souple / strict), dans les Stammdaten.
>
> Le défaut n° 10 mérite un mot : il était **documenté** dans les tests comme
> une « bizarrerie » connue, donc vu, mais jamais jugé. Une heure de fin égale
> à l'heure de début ne peut pas être une garde de 24 h — l'ArbZG n'en connaît
> aucune. C'est donc forcément une faute de frappe, et elle vaut désormais
> **zéro** : visible, plutôt que payée.

> **Pourquoi ce document.** Les audits précédents vérifiaient des maillons :
> « quand X fait A, Y est-il prévenu ? ». Utile, mais insuffisant. Un maillon
> peut être juste alors que la **journée entière** casse — parce qu'une action
> tardive écrase une décision antérieure, parce qu'un compteur dérive au
> troisième passage, parce que deux services touchent la même donnée dans un
> ordre imprévu.
>
> Chaque profil reçoit donc **deux scénarios** :
> - **A — En solo** : le profil traverse *toutes* ses fonctions en une histoire
>   continue, sans personne d'autre. On cherche les dérives internes.
> - **B — Avec le Mitarbeiter** : la même profondeur, mais l'aller-retour
>   complet avec le terrain. On cherche les ruptures entre les deux mondes.
>
> Chaque scénario finit par un **bilan de vérité** : la liste de ce qui doit
> être exact *à la fin*, une fois toutes les étapes enchaînées. C'est là que
> les défauts se voient — pas au milieu.

---

# 1. MITARBEITER

## A — « Ma semaine, du dimanche soir au vendredi »
Anna reçoit son plan, l'utilise, le subit et le corrige, sans qu'aucun bureau
n'intervienne.

1. Elle ouvre son plan : 4 Schichten, dont un de nuit.
2. Elle **confirme** lundi et mardi.
3. Elle **refuse** mercredi (rendez-vous médical), motif saisi.
4. Elle met jeudi en **pendeln** — elle ne sait pas encore.
5. Elle déclare une **absence** vendredi (Schulung) dans son Bereich Präsenz.
6. Elle demande du **carburant** pour lundi : départ, détour justifié, retour,
   véhicule = Auto.
7. Elle prépare une deuxième demande pour mardi : **Bus** cette fois.
8. Lundi matin, elle fait son **check-in** avec 40 min de retard.
9. Elle dépose son **Tankbeleg** : 38 € pour 50 € reçus.
10. Elle consulte son **compte** : dette de 12 €.
11. Elle change d'avis sur jeudi : **confirme** finalement.
12. Elle écrit dans le **chat de son Schicht** de lundi.
13. Elle écrit en **privé** à un collègue du même Schicht.
14. Elle dépose son **LN** de lundi (elle est Sakra).
15. Elle demande un **Vorschuss** de 200 €, avec pièce jointe.
16. Elle demande un **Schichttausch** avec un collègue.
17. Elle prend des **photos** du chantier et les dépose ; elle en **supprime**
    une ratée.
18. Elle lit une **annonce** (Anschlag) — l'app enregistre sa lecture.
19. Elle ouvre sa **cloche** : marque une notification lue, en **reporte** une
    (« rappelle-moi dans 3 h »), **accuse réception** d'une critique, en
    **refuse** une avec motif.
20. Elle **confirme la réception** du matériel qu'on lui a remis.
21. Elle signale une **panne** de son véhicule.
22. Elle **demande un véhicule** pour un Schicht sans voiture attribuée.
23. Elle **active les notifications push** sur son téléphone, puis les coupe.
24. Elle consulte son **solde de congés** et sa **fiche de paie** déposée.
25. Elle consulte son **tableau de bord** : heures nettes, historique.

**Bilan de vérité** — heures comptées : lundi + mardi + jeudi, jamais mercredi ·
vendredi bloqué par l'absence · dette carburant exactement −12 €, pas −24 · le
retard noté **une seule fois** · le LN visible chez LN-Management **et** au
Datencenter · jeudi passé de rouge à vert · **aucun montant en euros** sur son
tableau de bord (ni brut, ni net — que des heures) · ses deux demandes carburant
distinctes, avec des consommations différentes (Auto ≠ Bus) · la photo supprimée
ne réapparaît nulle part · la notification reportée **ressort** après le délai,
celle qu'elle a refusée quitte « à faire » avec son motif · l'accusé de ⑳ engage
sa responsabilité sur le matériel · la panne de ㉑ atteint le **Fuhrpark**, pas le
Kraftstoff · son solde de congés est celui tenu par la Verwaltung, pas une
copie.

## B — « La journée où tout change à la dernière minute »
Anna et l'Einsatzleitung se croisent toute la journée.

1. L'Einsatzleiter la planifie mardi → elle est **notifiée**.
2. Il lui envoie son plan **par WhatsApp** : message généré avec ses Schichten,
   heures, chantier, adresse, itinéraire, Treffpunkt, Ansprechpartner, Sakra,
   coéquipiers et total d'heures.
3. Elle répond **sur WhatsApp** : « lundi ok, mardi non ».
4. L'Einsatzleiter **saisit ce retour** et le **valide**.
5. Elle **confirme** aussi dans l'app.
6. L'Einsatzleiter **change l'heure** (07:00 → 05:30) → sa coche **saute**, elle
   est re-notifiée.
7. Le message WhatsApp **régénéré** porte la nouvelle heure.
8. Elle **re-confirme**.
9. L'Einsatzleiter **change le chantier** → la coche saute à nouveau.
10. Elle **refuse** cette fois → l'Einsatzleitung est notifiée du refus.
11. L'Einsatzleiter la **remplace** par Bernd → Bernd notifié, Anna non.
12. Anna se **déclare malade** pour mercredi → alerte **kritisch** à
    l'Einsatzleitung.
13. L'Einsatzleiter passe le Schicht de mercredi en **Ausfallschicht bezahlt**.
14. Jeudi : Anna **ne se présente pas**. L'Einsatzleiter constate
    « **nicht durchgeführt** ».
15. Anna est notifiée du constat ; sa note de fiabilité baisse.
16. L'Einsatzleiter s'aperçoit de son erreur (Anna était bien là) et **annule**
    le constat.

**Bilan de vérité** — le message WhatsApp de ② contient **tous** les Schichten
d'Anna et **aucun** de ceux d'un collègue · le retour de ③ ne s'applique qu'après
la validation de ④ · le message de ⑦ diffère de celui de ② **exactement** sur
l'heure · après ⑨, la confirmation de ⑧ **ne vaut plus** · Bernd compte, Anna non
· mercredi payé sans majoration · jeudi ne compte pas après ⑭, compte de nouveau
après ⑯ · la note **remonte** après l'annulation · l'Einsatzleitung a reçu le
refus **et** la Krankmeldung, chacun une fois.

---

# 2. EINSATZLEITER

## A — « Je monte la semaine de zéro »
1. Il crée 3 Baustellen, avec adresse, client, A-Nummer.
2. Il ouvre l'**assistant** : candidats classés par disponibilité, heures déjà
   faites, note, coût.
3. L'assistant **écarte** un MA dont le document expire dans 5 jours.
4. Il planifie 8 MA sur 5 jours.
5. Il tente de planifier un MA **non planifiable** → refusé, motif affiché.
6. Il saisit le **matériel** de chaque chantier.
7. Il **duplique** la semaine sur +7 jours.
8. Il passe un chantier en **Storniert**.
9. Il ouvre l'écran **WhatsApp** : un message par MA, généré depuis le plan.
10. Il **copie tous les textes**, puis les **télécharge en TXT**.
11. Il envoie le plan **à tous** en Mitteilung dans l'app.
12. Il ouvre le lien **wa.me** d'un MA précis, pré-rempli — l'envoi est
    **horodaté**.
13. Il ouvre la vue **« qui n'a pas confirmé »** et lance une **relance
    groupée**, puis une relance **individuelle**.
14. Il saisit un **retour WhatsApp** : « Ali accepte lundi, refuse mardi ».
15. Il **valide** ce retour → le tableau change.
16. Il **rejette** un autre retour, douteux.
17. Il détecte un **conflit** : Ali avait déjà refusé lundi dans l'app.
18. Il documente le **Planungsfall**, puis le marque **traité**.
19. Il **reprend** une confirmation validée par erreur.
20. Il **confirme la semaine entière** pour un MA qui a répondu globalement.
21. Il lance l'**alignement des absences** : un MA en congé validé mais planifié
    ressort en rouge.
22. Il **imprime** la semaine.
23. En fin de semaine, il constate la **Durchführung** de chaque Schicht, puis
    utilise **« tout durchgeführt »** pour un chantier entier.
24. Il ouvre le **Baustellen-Postfach** : LN, factures, carburant, matériel,
    photos, équipe — et y ajoute des **photos**.
25. Il publie un **Anschlag** ciblé, **supprime** un périmé, consulte qui l'a
    **lu**.
26. Il ouvre le **chat d'un Schicht** et écrit à l'équipe.

**Bilan de vérité** — le message WhatsApp d'un MA contient **ses** Schichten,
avec adresse, itinéraire, Treffpunkt, Ansprechpartner, Sakra, coéquipiers et
total d'heures ; un MA sans Schicht n'apparaît pas dans la liste · le TXT de ⑩
contient **autant de blocs que de MA planifiés** · la semaine dupliquée porte les
mêmes Baustellen mais **aucune** confirmation reprise · le chantier storniert ne
compte ni en heures ni en carburant · le conflit ⑰ n'écrase pas silencieusement
la décision app · la reprise de ⑲ **remet** la Schicht en rouge · l'alignement de
㉑ ne touche que le MA absent · les constats de ㉓ retirent exactement les
Schichten concernées des heures · le matériel de ⑥ apparaît dans le Postfach ·
l'Anschlag de ㉕ est visible de l'équipe et **pas** des autres services.

## B — « Mardi noir : trois absences et un chantier qui saute »
1. 5 h 40 : Anna se déclare **malade** → alerte kritisch.
2. 5 h 50 : Bernd **refuse** son Schicht du jour (motif : voiture en panne).
3. 6 h 00 : Carla est **pendeln** depuis hier, toujours sans réponse.
4. L'Einsatzleiter ouvre l'assistant pour **remplacer** Anna → 3 candidats.
5. Il choisit Dario → Dario **notifié**, nom en rouge.
6. Dario **confirme** dans les 10 minutes → vert.
7. Pour Bernd, il n'a personne : il passe le Schicht en **Ausfallschicht
   unbezahlt**.
8. Bernd est notifié de l'annulation.
9. Le client annule le chantier de Carla → **Storniert**.
10. Carla est notifiée ; son statut pendeln devient sans objet.
11. L'Einsatzleiter **relance** les trois MA restants non confirmés.
12. Il note un **Stellungnahme** pour Bernd (2ᵉ panne en un mois).
13. Bernd est notifié et doit s'expliquer.
14. En fin de journée, il constate la Durchführung : Dario **oui**, les autres
    selon le cas.

**Bilan de vérité** — Dario compte, Anna non, Bernd non (Ausfall unbezahlt),
Carla non (Storniert) · les 4 notifications MA partent **chacune à la bonne
personne**, aucune diffusée à tous · la Stellungnahme apparaît dans le dossier du
chantier de Bernd, **pas** dans les autres · le carburant de Dario est
demandable, celui des Schichten annulés non.

---

# 3. KRAFTSTOFF

## A — « Ma journée de contrôle »
1. Il ouvre son Leitstand : 12 demandes en attente.
2. Il **accepte** 6 demandes, note obligatoire à chaque fois.
3. Il **refuse** 2 demandes, motif obligatoire.
4. Il laisse 4 en attente.
5. Il contrôle 5 **Tankbelege** : 2 conformes, 2 corrigés à la baisse, 1 corrigé
   à la hausse au-dessus du versé.
6. Il **rattache** 3 Belege à des chantiers : un manuel, un par
   **Leistungszeitraum** (4 chantiers), un par **A-Nummer**.
7. Il **détache** un Beleg mal rattaché et le remet ailleurs.
8. Il **pauschalise** 2 Besondere Fahrten non rattachables.
9. Il ouvre les **comptes** : 3 MA en dette.
10. Il **active l'Aufrechnung** pour l'un d'eux.
11. Il **demande un remboursement direct** à un autre (dette trop ancienne), puis
    **clôture** la demande une fois payée.
12. Il relance un Beleg manquant depuis 8 jours.
13. Il **ajoute un Tankbeleg autonome** (facture reçue au bureau, sans demande),
    puis **supprime** un doublon.
14. Il règle les **consommations** de référence : Auto 7,5 L, Bus 12 L.
15. Il consulte son **Bericht** jour / semaine / mois.
16. Il envoie son **Bericht à la Chefin** par WhatsApp (message généré).
17. Il ouvre le **Fuhrpark** — en lecture seule : aucun bouton d'écriture.
18. Il consulte le récapitulatif **« Mitarbeiter mit Auto »**.
19. Il consulte la **prévision** carburant de la semaine suivante, tirée du plan.
20. Il coche **« mit Auto »** dans le plan pour un MA — sa seule écriture
    autorisée sur l'Einsatztabelle.

**Bilan de vérité** — les 6 acceptations créent 6 transactions et 6 Belege
attendus · le Beleg corrigé à la hausse **efface la dette sans créer de crédit** ·
le Beleg détaché disparaît des coûts de l'ancien chantier **et** apparaît sur le
nouveau · les 2 forfaitisés se répartissent sur **tous** les chantiers · le total
du Bericht = somme des transactions, à l'euro près · aucune écriture possible
dans le Fuhrpark.

## B — « Le litige : un Beleg illisible, un MA qui conteste »
1. Anna demande 60 € pour un trajet long avec 2 détours.
2. Le Kraftstoff calcule 47 € et **accepte 47 €**, note : « détour 2 non
   justifié ».
3. Anna est notifiée du montant **réduit**.
4. Anna **répond dans le chat** : « le détour 2 était une déviation obligatoire ».
5. Le Kraftstoff **lit** le message et **écrit** en retour.
6. Anna dépose son Beleg : **63 €**, photo floue.
7. Le Kraftstoff ne peut pas lire le montant → il **écrit** au MA.
8. Anna **redépose** une photo nette.
9. L'OCR **propose** 63 €, le Kraftstoff **valide**.
10. Résultat : dépensé 63 > reçu 47 → **aucune dette**.
11. Anna **redemande** du carburant le lendemain.
12. Le Kraftstoff **accepte 55 €** — sans Aufrechnung, puisqu'aucune dette.
13. Il **rattache** les deux Belege au même chantier.
14. Le coût du chantier reflète les deux.

**Bilan de vérité** — Anna reçoit ③, ⑤, ⑦ et ⑫ : **quatre** notifications
distinctes, aucune perdue · le Kraftstoff reçoit ④ et ⑧ · le second dépôt
**remplace** le premier, il n'y a pas deux Belege pour une transaction · le solde
d'Anna reste **0**, jamais positif · le coût du chantier = 47 + 55, pas 63 + 55.

---

# 4. FUHRPARK

## A — « L'inventaire du parc »
1. Il crée 4 véhicules : 2 Auto, 1 Bus, 1 utilitaire.
2. Il saisit **TÜV**, assurance, consommation de chacun.
3. Un véhicule a un **TÜV expiré**.
4. Il tente d'y affecter un conducteur → **refusé**.
5. Il enregistre la **Wartung** → nouveau TÜV → l'affectation redevient possible.
6. Il affecte 3 véhicules à 3 MA, **sur périodes précises** (von→bis).
7. Il **modifie** une période (le conducteur part en congé plus tôt).
8. Il **supprime** une période saisie par erreur.
9. Il enregistre un **Ereignis** (rayure), puis le **supprime** après
   vérification : c'était l'autre véhicule.
10. Il téléverse le **Fahrzeugschein** et le constat, puis **supprime** un
    document périmé.
11. Il saisit les **coûts** — Kfz-Steuer, assurance, leasing — en **corrige** un,
    en **supprime** un autre.
12. Il enregistre une **assurance** avec échéance, puis la **remplace**.
13. Il consulte les **trajets** reconstitués depuis le planning.
14. Il saisit le **permis** d'un nouveau MA ; un autre expire dans 20 jours.
15. Il consulte l'**ADAC**.
16. Il traite une **demande de véhicule** d'un MA : attribution puis **clôture**.
17. Il traite une **panne signalée** : « en réparation », puis « réparée ».
18. Il crée un **protocole** de remise (km, état, signature).
19. Il **supprime** un véhicule vendu.

**Bilan de vérité** — le véhicule au TÜV expiré est bloqué en ④ et **débloqué**
en ⑤ · les périodes ne se chevauchent pas après ⑦ · la période supprimée
disparaît de l'historique mais **le journal la conserve** · les documents de ⑩
sont au Datencenter, catégorie *fahrzeug*, visibles du Fuhrpark et **pas** du
LN-Management · les coûts de ⑪ remontent au Statistiker · les trajets de ⑫
correspondent aux Schichten « mit Auto ».

## B — « Passation de véhicule entre deux Mitarbeiter »
1. Le véhicule GG-JS 42 est affecté à Anna depuis 3 mois.
2. Anna signale une **panne** via son profil.
3. Le Fuhrpark enregistre l'**Ereignis** et met le véhicule en réparation.
4. Il **retire** l'affectation → Anna notifiée qu'elle n'en est plus responsable.
5. Anna est planifiée « mit Auto » demain → **plus de véhicule**.
6. Le Fuhrpark lui affecte GG-JS 43 → Anna **notifiée**.
7. Anna remplit le **protocole de reprise** : km, état, signature.
8. Elle téléverse le protocole **papier** signé au Fahrzeugpostfach.
9. GG-JS 42 revient de réparation ; le Fuhrpark saisit le **coût**.
10. Il affecte GG-JS 42 à Bernd → Bernd notifié.
11. Bernd fait son **protocole de remise**.
12. Anna demande du **carburant** : le véhicule signalé est bien GG-JS 43.
13. Le Kraftstoff voit le bon véhicule et la bonne consommation.

**Bilan de vérité** — Anna reçoit ④ et ⑥ (retrait **puis** attribution), Bernd
reçoit ⑩ · le calcul carburant de ⑫ utilise la consommation de **GG-JS 43**, pas
celle de l'ancien · le coût de ⑨ apparaît chez le Statistiker · les deux
protocoles sont au Datencenter · l'historique du véhicule montre Anna **puis**
Bernd, sans chevauchement.

---

# 5. LN-MANAGEMENT

## A — « Vider la liste des chantiers sans LN »
1. Il ouvre sa liste : 14 chantiers sans LN.
2. Il **réclame** le LN à 6 Sakras.
3. Pour un chantier **sans Sakra**, la réclamation part à **toute l'équipe**.
4. Pour un chantier avec **deux Sakras**, elle part **aux deux**.
5. Il **relance** un chantier déjà réclamé → relance, pas doublon.
6. Il **accepte** 4 LN reçus → coche LN posée sur les jours.
7. Il **refuse** 2 LN, motif obligatoire.
8. Un LN est refusé une **2ᵉ fois** → **escalade Teamleiter**.
9. Il **réaffecte** un LN juste mais rattaché au mauvais chantier.
10. Il importe le **Rechnungsausgang**.
11. Une facture correspond à **1 chantier** → rapprochement automatique.
12. Une facture couvre **4 chantiers** (même nom + A-Nummer) → affectation
    groupée par Leistungszeitraum.
13. Il **refuse** une proposition de rapprochement, puis la **rétablit**.
14. Il **supprime** une affectation erronée.
15. Il traite 3 **Tankbelege** reçus : rattache, renomme, **supprime la pièce**.
16. Il marque un LN reçu **par un autre canal** comme « reçu ».
17. Il **téléverse lui-même** un LN qu'un client lui a envoyé par mail.
18. Il **supprime** la pièce d'un LN remplacé par une meilleure version.
19. Il écrit dans le **canal des Sakras**, **épingle** un message, et voit qui l'a
    **lu**.
20. Il consulte le **Verlauf** de ses décisions.

**Bilan de vérité** — la réclamation de ③ atteint **tous** les membres, celle de
④ exactement **deux** personnes · après ⑥, « ohne LN » passe de 14 à 10 · le LN
réaffecté en ⑨ **quitte** l'ancien chantier · les 4 chantiers de ⑫ portent le
**même** numéro de facture · le retrait de ⑭ laisse une trace au Verlauf · chaque
décision porte **nom + date**.

## B — « Le Sakra qui ne répond pas »
1. Le chantier « Speyer Bf » n'a pas de LN depuis 9 jours.
2. Le LN-Management **réclame** au Sakra (Fabian).
3. Fabian est **notifié**, la réclamation apparaît dans ses Anträge.
4. 3 jours sans réponse → **relance**.
5. Fabian dépose enfin un LN — mais **pour le mauvais jour**.
6. Le LN-Management le **réaffecte** au bon jour.
7. Il **accepte** → coche posée, Fabian notifié.
8. La facture arrive : elle couvre **Speyer Bf du 20 au 24**.
9. Il affecte la facture à **tous** les chantiers de la période portant la même
   A-Nummer.
10. Le Baustellen-Postfach de Speyer montre : LN ✓, facture ✓, Tankbelege,
    matériel.
11. Le Statistiker voit la **recette** et peut calculer la rentabilité.
12. Un 2ᵉ LN arrive de Fabian pour le même jour → **doublon** à traiter.
13. Le LN-Management le **supprime**, avec trace.

**Bilan de vérité** — Fabian reçoit ③, ④ et ⑦ · la réaffectation de ⑥ ne crée
**pas** un second LN · après ⑨, les 4 chantiers portent la facture et **un seul**
montant est compté en recette (pas 4 fois) · la suppression de ⑬ laisse une trace
et ne retire **pas** la coche du LN valide.

---

# 6. VERWALTUNG

## A — « Le dossier du personnel de A à Z »
1. Elle crée le dossier de 3 nouveaux MA.
2. Elle définit 4 **types de documents**, dont 2 marqués « condition préalable ».
3. Elle attribue les **fonctions** de chaque MA.
4. Elle téléverse 8 documents avec dates d'expiration.
5. Un document expire **dans 20 jours** → apparaît dans la liste d'alerte.
6. Un document est **expiré** → le MA devient **non planifiable**.
7. Elle enregistre une **formation** avec échéance.
8. Elle saisit les **congés** : droit 30, pris 12, report 5.
9. Elle vérifie que le report **expire le 31.03**.
10. Elle traite 3 **Anträge** : 1 accepté, 1 refusé avec motif, 1 en attente.
11. Elle crée 4 **articles PSA** (casque, gants, chaussures, veste).
12. Elle enregistre une **commande PSA** pour 3 MA, puis la marque **livrée**.
13. Elle **supprime** une commande en double, et un **article** obsolète.
14. Elle saisit les **coûts** — formations, PSA, Verpflegung, leasing — en
    **corrige** un, en **supprime** un autre.
15. Elle **supprime** une formation annulée et un **document** remplacé.
16. Elle consulte les **données médicales** — accès **journalisé** à son nom.
17. Elle renouvelle le document expiré → le MA redevient planifiable.

**Bilan de vérité** — après ⑥, l'assistant de planification **écarte** ce MA ;
après ⑭, il le **repropose** · le solde de congés = 30 + 5 − 12 = 23 · le report
compte avant le 31.03, plus après · les décisions de ⑩ **reviennent** aux MA avec
leur motif · les coûts de ⑫ remontent au Statistiker · l'accès de ⑬ laisse une
trace nominative.

## B — « Le congé refusé qui devient un arrêt maladie »
1. Anna demande 2 semaines de **congé** en août.
2. La Verwaltung est **notifiée**.
3. Elle vérifie le **solde** : 23 jours → suffisant.
4. Elle vérifie l'**effectif** de la période → trop juste.
5. Elle **refuse**, motif : « effectif insuffisant KW32 ».
6. Anna est notifiée **avec le motif**.
7. Anna demande **1 semaine** à la place.
8. La Verwaltung **accepte** → le solde passe à 18.
9. Anna est notifiée de l'accord.
10. Anna tombe **malade** pendant ce congé et envoie une AU.
11. L'alerte kritisch part à l'**Einsatzleitung**.
12. La Verwaltung enregistre l'AU au dossier.
13. L'AU est classée au **Datencenter**, catégorie *au*, visible d'elle seule.
14. Le document de sécurité d'Anna expire pendant son absence → alerte.

**Bilan de vérité** — le solde bouge **une seule fois** (23 → 18), pas deux · le
refus de ⑤ ne consomme **aucun** jour · Anna reçoit ⑥ et ⑨ · l'AU n'est visible
ni du Kraftstoff, ni du Lohn, ni du LN-Management · l'alerte ⑭ atteint la
Verwaltung **et** l'Einsatzleitung, chacune une fois.

---

# 7. LOHN

## A — « La clôture du mois »
1. Il ouvre le mois : 65 MA, ~800 Schichten.
2. Il vérifie les **taux** par fonction.
3. Il règle les **pauses** : 30 min dès 5 h, 45 min dès 9 h.
4. Il règle les **majorations** : nuit 25 %, dimanche 50 %, férié 125 %.
5. Il active « **seules les heures confirmées** comptent ».
6. 12 Schichten non confirmées **sortent** du calcul.
7. 3 Schichten « **nicht durchgeführt** » sortent aussi.
8. 5 Ausfallschichten **bezahlt** restent, **sans** majoration.
9. Il corrige 2 **heures IST** (pointage réel ≠ planifié).
10. Il enregistre ses **conditions** (arrondi, heures cibles) et vérifie qu'elles
    s'appliquent au calcul.
11. Il applique l'**Aufrechnung** carburant : 4 MA en dette.
11. Il consulte le **Verlauf** d'un MA : jour, semaine, mois.
13. Il exporte en **CSV mensuel**.
14. Il exporte en **DATEV**.
15. Il exporte le **PDF premium** d'un MA pour le Steuerberater.
16. Il **dépose** la fiche dans le profil du MA → le MA est **notifié**.
17. Il **clôture** le mois.

**Bilan de vérité** — le total = somme des lignes, à l'euro près · les 12 + 3 de
⑥⑦ n'apparaissent **nulle part** · les Ausfall bezahlt ont un Grundlohn mais
**zéro** majoration · les heures IST de ⑨ remplacent les heures planifiées · le
DATEV a la **virgule** décimale et **aucun** séparateur de milliers · un mois
sans donnée exporte un fichier **valide et vide**, sans planter.

## B — « La paie contestée »
1. Anna reçoit sa fiche : 1 840 €.
2. Elle **conteste** : « il manque ma nuit du 14 ».
3. Le Lohn ouvre son **Verlauf** : la nuit du 14 n'est pas confirmée.
4. Il vérifie chez l'Einsatzleitung : Anna avait répondu par **WhatsApp**.
5. L'Einsatzleiter **saisit et valide** le retour WhatsApp.
6. La Schicht passe **verte**.
7. Le Lohn **recalcule** : +212 € (base + majoration nuit).
8. Anna avait une **dette carburant** de 12 €.
9. Le Kraftstoff **active l'Aufrechnung**.
10. La dette est défalquée de sa prochaine demande, **pas** de son salaire.
11. Le Lohn ré-exporte la fiche corrigée.
12. Le mois est **re-clôturé**.
13. Anna est notifiée que sa fiche est disponible.

**Bilan de vérité** — avant ⑤ la nuit ne compte pas, après ⑥ elle compte · le
recalcul de ⑦ inclut la **majoration de nuit**, pas seulement la base · la dette
de ⑧ ne touche **jamais** le salaire brut · Anna ne voit **aucun** montant en
euros dans son app, seulement ses heures · le second export **remplace** le
premier, il n'y a pas deux fiches pour un même mois.

---

# 8. MATERIAL

## A — « La gestion du stock, d'un bout à l'autre »
1. Il crée 10 articles, avec seuils bas.
2. Il active le suivi **QR par unité** pour 2 catégories, **imprime** les
   étiquettes, puis **scanne** un QR : l'app ouvre la fiche de l'unité.
3. Il reprend le matériel **planifié par l'Einsatzleiter** sur 4 chantiers.
4. Il saisit les **statuts** : au dépôt, sur chantier, en réparation.
5. Il fait 6 **sorties** vers 4 chantiers.
6. Un article passe **sous le seuil** → alerte au radar.
7. Il enregistre une **réservation** pour la semaine suivante.
8. Il traite une **proposition** issue du plan (l'Einsatzleiter a demandé du
   matériel) : il l'accepte et la transforme en sortie ; il en **refuse** une
   autre (article indisponible).
9. Il traite 3 **retours** : 2 acceptés, 1 refusé (matériel endommagé).
10. Il tente de valider **deux fois** le même retour.
11. Il **corrige** une quantité directement dans l'inventaire.
12. Il **supprime** un mouvement erroné, avec motif.
13. Il enregistre une **perte**, et **supprime** un article obsolète.
11. Il consulte le **Verlauf** : jour, semaine, mois.
12. Il repère du matériel **en retard** sur un chantier terminé.
13. Il relance le MA responsable.

**Bilan de vérité** — le stock après ⑤⑧⑩ = initial − sorties + retours acceptés −
perte · la seconde validation de ⑨ ne crée **pas** une seconde écriture · le refus
de ⑧ laisse le matériel **dehors**, au compte du MA · l'alerte de ⑥ disparaît dès
que le stock repasse au-dessus · le matériel de ⑫ apparaît dans le dossier du
chantier.

## B — « Le matériel qui ne revient pas »
1. Le Material remet 3 ATWS à Anna pour le chantier de Speyer.
2. Anna est **notifiée** — elle en est responsable.
3. Le chantier se termine vendredi.
4. Lundi, le matériel est toujours dehors → **en retard**.
5. La GF le voit dans son **digest matinal**.
6. Le Material **relance** Anna.
7. Anna déclare le **retour** de 2 unités, avec photo.
8. Elle tente d'en rendre **4** → refusé (plus que sorti).
9. Le Material **accepte** les 2.
10. La 3ᵉ unité est déclarée **perdue** par Anna.
11. Le Material enregistre la perte et son **coût**.
12. Le coût remonte au **Statistiker**, imputé au chantier.
13. Un **Stellungnahme** est ouvert pour Anna.
14. Anna est notifiée et s'explique.

**Bilan de vérité** — Anna reçoit ②, ⑥, ⑨ et ⑭ · le refus de ⑧ ne modifie
**rien** · après ⑨ il reste exactement **1** unité dehors · le coût de ⑪ apparaît
sur **ce** chantier, pas en forfaitaire · la Stellungnahme est dans le dossier du
chantier de Speyer, et nulle part ailleurs.

---

# 9. STATISTIKER

## A — « Trouver le chantier qui perd de l'argent »
1. Il ouvre la rentabilité de l'année : 30 chantiers.
2. Il filtre par **mois**, puis par **trimestre**.
3. Il voit remonter les coûts : salaires, carburant, matériel, véhicules,
   formations, PSA, Verpflegung, leasing.
4. Il traite 15 **propositions d'affectation** : 8 acceptées, 4 manuelles, 3
   refusées.
5. Les 3 refusées partent en **forfaitaire**.
6. Il crée un coût **au taux** : 12 €/jour de chantier.
7. Il crée une **catégorie libre** (« nettoyage ») et y saisit 3 coûts, en
   **corrige** un, en **supprime** un autre.
8. Il identifie 3 chantiers **déficitaires**.
9. Il ouvre l'**analyse de déficit** du pire : coûts par poste, comparaison.
10. Il constate que le carburant y est **3× la moyenne**.
11. Il remonte à la source : 8 Besondere Fahrten mal affectées.
12. Il **réaffecte** ces coûts au bon chantier.
13. Le chantier repasse à l'**équilibre**.
14. Il exporte son analyse en **PDF premium**.

**Bilan de vérité** — la somme des coûts affectés + forfaitaires = **total**, sans
perte ni doublon · le coût au taux de ⑥ = 12 × jours **réels** · la réaffectation
de ⑫ retire du chantier A **et** ajoute au B, jamais l'un sans l'autre · chaque
décision porte **nom + date** · les 3 refusées se répartissent sur **tous** les
chantiers de la période, pas seulement les actifs.

## B — « Le chantier déficitaire à cause du terrain »
1. Le chantier « Homburg » est à −4 200 €.
2. Le Statistiker analyse : salaires 40 % au-dessus du prévu.
3. Il remonte aux **Schichten** : 14 heures supplémentaires non prévues.
4. Il voit que 3 MA ont pointé des **heures IST** supérieures au planifié.
5. Il voit 6 Schichten passées en **Ausfallschicht bezahlt**.
6. Il vérifie le **carburant** : 4 Belege rattachés, dont 1 douteux.
7. Il **refuse** l'affectation du Beleg douteux → forfaitaire.
8. Le chantier remonte à −3 100 €.
9. Il consulte le **Verlauf** : qui a validé quoi et quand.
10. Il voit que les Ausfall ont été décidés par l'Einsatzleitung le 22.
11. Il rédige un **Bericht** pour la GF avec ses mesures.
12. La GF le lit dans son cockpit.
13. La GF lui **assigne une tâche** : « chiffrer les 3 mesures ».
14. Il propose une **organisation** avec échéance.
15. La GF **accepte**.

**Bilan de vérité** — les heures IST de ④ sont bien celles utilisées dans le coût
· les Ausfall bezahlt de ⑤ coûtent le **Grundlohn sans majoration** · le retrait
de ⑦ modifie **les deux** totaux (chantier et forfaitaire) · le Bericht de ⑪ est
le **dernier** visible par la GF · la boucle ⑬⑭⑮ est complète : chacun reçoit sa
notification.

---

# 10. TEAMLEITER

## A — « Ma semaine de coordination »
1. Il ouvre son cockpit : anomalies de tous les services.
2. Il fixe 3 **objectifs du jour** et 2 **de la semaine**.
3. Il assigne 6 **tâches** à 5 services différents.
4. Chaque service est **notifié**.
5. Trois services proposent leur **organisation**.
6. Il **accepte** deux, **renvoie** la troisième (échéance trop lointaine).
7. Il suit l'**avancement** : 2 terminées, 3 en cours, 1 en retard.
8. Il **écrit** sur la tâche en retard.
9. Il traite une **escalade LN** (2ᵉ refus).
10. Il écrit dans le **canal des Sakras**.
11. Il consulte le **Verlauf global**.
12. Il **reprend une tâche proposée par l'app** (« 6 Belege manquants ») et
    l'assigne au Kraftstoff.
13. Il **supprime** une tâche sans objet.
14. Il marque un objectif **atteint**, un autre **manqué**, **supprime** un
    obsolète.
15. Il modifie les **droits d'écriture** : il donne au Kraftstoff l'accès à la
    colonne matériel.
16. Il consulte les **Berichte**, en **supprime** un doublon.
17. Il **écrit** sur une tâche et lit la réponse du porteur.

**Bilan de vérité** — les 6 tâches atteignent **6 destinataires distincts**,
aucune diffusée à tous · le taux d'objectifs ne compte que les **tranchés** · le
changement de ⑬ prend effet **immédiatement** et l'Administrator reste écrivain ·
la tâche en retard apparaît **en tête** du tri · l'escalade de ⑨ vient du 2ᵉ
refus, pas du 1ᵉʳ.

## B — « L'incident qui remonte du terrain »
1. Anna signale un **problème de sécurité** sur un chantier via le chat.
2. Le Sakra confirme dans le **canal Sakras**.
3. Le Teamleiter ouvre une **Stellungnahme**.
4. Anna et le Sakra sont **notifiés**.
5. Le Teamleiter assigne à la **Verwaltung** : « vérifier les habilitations de
   l'équipe ».
6. La Verwaltung découvre **2 documents expirés**.
7. Les 2 MA deviennent **non planifiables**.
8. L'Einsatzleitung est notifiée et doit **remplacer**.
9. Le Teamleiter assigne au **Material** : « contrôler les EPI du chantier ».
10. Le Material signale 3 EPI **hors d'usage**.
11. Le Teamleiter assigne à la **GF** un point de synthèse.
12. Il suit les 3 tâches jusqu'à leur clôture.
13. Il marque l'objectif « incident traité sous 48 h » comme **atteint**.
14. Le **Verlauf** conserve toute la chaîne.

**Bilan de vérité** — la Stellungnahme apparaît dans le dossier du **bon**
chantier · les 2 MA de ⑦ sont écartés de l'assistant de planification · les 3
tâches ont chacune leur destinataire et leur réponse · aucune notification n'est
partie à un profil non concerné · le Verlauf permet de reconstituer la chaîne
**dans l'ordre**.

---

# 11. GESCHÄFTSFÜHRUNG

## A — « Mon lundi matin »
1. Elle ouvre son **digest** : Schichten non confirmés, Belege manquants,
   documents expirant, chantiers déficitaires, matériel en retard.
2. Elle ouvre le **Zahlen-Cockpit** : recettes, coûts par poste, bénéfice, marge.
3. Elle voit les **tuiles** des 8 services, dont 3 en alerte.
4. Elle ouvre la **rentabilité** : 3 chantiers en perte.
5. Elle lit le dernier **Bericht** de chaque service.
6. Elle assigne 4 **tâches** aux services en alerte.
7. Elle consulte l'**organisation** proposée par chacun.
8. Elle **accepte** trois, **renvoie** une.
9. Elle suit l'**avancement**.
10. Elle consulte le **Verlauf global**.
11. Elle filtre les chiffres par **jour**, **semaine**, **mois**, **année**.
12. Elle exporte un **rapport premium**.
13. Elle **rédige un Bericht** de synthèse.
14. Elle modifie les **droits d'écriture** d'un service.
15. Elle consulte la **note** de 3 MA (visible d'elle, pas du MA) et ajoute une
    **appréciation manuelle**.
16. Elle consulte les **Stellungnahmen** ouvertes et en **clôture** une.

**Bilan de vérité** — le bénéfice = recettes − **tous** les coûts, sans poste
oublié · sans recette, **aucune** marge inventée · les tuiles en alerte
correspondent exactement aux anomalies du digest · les 4 tâches atteignent 4
services distincts · la note n'est **jamais** visible côté MA.

## B — « Le mois qui dérape »
1. Le digest montre **18 Schichten non confirmées** — inhabituel.
2. La GF ouvre l'Einsatzplanung : un chantier a été planifié **tardivement**.
3. Elle voit que **9 MA** n'ont pas répondu.
4. Elle assigne à l'**Einsatzleitung** : « relancer sous 4 h ».
5. L'Einsatzleitung **relance en groupe**.
6. 6 MA confirment, 2 refusent, 1 reste silencieux.
7. Le bénéfice du mois est **en baisse de 12 %**.
8. Elle ouvre la rentabilité : le carburant a **doublé**.
9. Elle assigne au **Statistiker** : « expliquer l'écart carburant ».
10. Le Statistiker trouve : 22 Besondere Fahrten non rattachées.
11. Il propose une **organisation** : analyse sous 3 jours.
12. Elle **accepte**.
13. Le Statistiker **réaffecte** 18 des 22 coûts.
14. La rentabilité de 4 chantiers **change**.
15. Elle relit le cockpit : bénéfice **corrigé**.
16. Elle demande un **Bericht** écrit au Statistiker.

**Bilan de vérité** — après ⑥, le digest passe de 18 à 3 · les heures des 2
refus **sortent** du calcul · la réaffectation de ⑬ change **les deux** côtés
(forfaitaire ↓, chantiers ↑) · le bénéfice de ⑮ = celui de ⑦ **plus** l'effet de
⑬, sans double comptage · la boucle tâche → organisation → acceptation → Bericht
est complète.

---

# 12. ADMINISTRATOR

## A — « La maintenance de l'application »
1. Il ouvre le **System-Health** — écran que lui seul possède.
2. Il vérifie les erreurs remontées, le stockage, la synchronisation.
3. Il consulte les **anomalies** de tous les services.
4. Il crée 3 **comptes** avec des rôles différents.
5. Il attribue **deux rôles** à un même compte (multi-profil).
6. Il modifie les **droits d'écriture** de l'Einsatztabelle.
7. Il tente de **se retirer lui-même** → impossible.
8. Il règle les **Stammdaten** : fonctions, taux, majorations, pauses,
   consommations Auto et Bus.
9. Il ajoute une **majoration** samedi 20 %.
10. Il fait une **sauvegarde** (fichier de données).
11. Il exporte l'**application autonome** (HTML avec les données incluses).
12. Il **vérifie** une sauvegarde, puis **restaure** un état antérieur en test.
13. Il **remet à zéro les tableaux de bord** — sauvegarde automatique préalable —
    puis **annule** en restaurant cette sauvegarde.
14. Il consulte l'**audit des remises à zéro**.
15. Il purge les journaux d'administration.
16. Il consulte le **Verlauf global**.
17. Il génère un **QR** de matériel et un **QR** de véhicule : chacun ouvre le bon
    écran.
18. Il publie une annonce au **Showroom**.
19. Il ouvre chacun des **55 écrans** de l'app.

**Bilan de vérité** — l'écran de ① est **absent** de tous les autres profils · le
compte de ⑤ peut **basculer** entre ses deux rôles, avec les bons menus à chaque
fois · ⑦ échoue **toujours** · la majoration de ⑨ s'applique **immédiatement** au
calcul de paie · la restauration de ⑪ ne détruit **rien** d'irrattrapable · aucun
des 55 écrans ne lève d'erreur.

## B — « Le compte cassé et la donnée perdue »
1. Anna signale qu'elle ne voit **plus** son planning.
2. L'Administrator ouvre le **System-Health** : aucune erreur serveur.
3. Il vérifie le **compte** d'Anna : son rôle a été perdu.
4. Il lui **réattribue** son rôle.
5. Anna revoit son planning.
6. Anna signale que son **LN du 14 a disparu**.
7. L'Administrator consulte le **Verlauf** : il a été supprimé par le
   LN-Management le 20.
8. Il retrouve **qui, quand, pourquoi**.
9. Il **restaure** la pièce depuis la sauvegarde.
10. Le LN réapparaît dans le dossier du chantier **et** au Datencenter.
11. Il vérifie que la coche LN du chantier est **cohérente**.
12. Il ouvre le **Diagnose** : stockage à 60 %.
13. Il purge les binaires anciens.
14. Il refait une **sauvegarde**.
15. Il documente l'incident.

**Bilan de vérité** — Anna récupère l'accès **sans** perdre ses confirmations ·
le Verlauf de ⑦ nomme l'auteur, la date **et** le motif · la restauration de ⑨
remet le LN **au bon chantier et au bon jour** · la purge de ⑬ ne touche **aucune**
donnée métier · après ⑭, une restauration reste possible.

---

# 13. ENTRE MITARBEITER

> Wortlaut 25.07 : « refait les scenario maintenant entre mitarbeiter et aussi
> entre dispo ». Les douze profils avaient été éprouvés **verticalement** — un
> profil, du début à la fin. Restait l'horizontale : deux personnes du **même**
> rang qui partagent un chantier. C'est là que se joue la confidentialité, car
> il n'y a plus de hiérarchie pour l'arbitrer.
> Test : `src/__tests__/szenario.13-mitarbeiter-untereinander.test.js`

## A — « Le Schicht partagé : ce que je vois de mon collègue »

Anna et Bernd sont à Speyer lundi. Carla est à Homburg le même jour.

1. L'équipe du lundi se lit depuis le plan : Anna + Bernd. **Carla n'y est pas.**
2. Anna est **Sakra** : Bernd le lit dans *son* message WhatsApp, avec le numéro.
3. Anna conduit : son message dit « Du fährst », celui de Bernd dit qui conduit.
4. Le message de **Carla** ne mentionne ni Speyer ni ses occupants.
5. Le **salon du Schicht** : Anna et Bernd s'y écrivent.
6. Le fil **privé** Anna↔Bernd est le même quel que soit celui qui l'ouvre — et
   ce n'est pas le salon d'équipe.
7. Les non-lus : **mes propres messages** ne me sont jamais comptés non lus.
8. Le salon de **chantier** couvre la semaine, pas le jour.
9. Chacun ne voit que **ses** Schichten dans son app.
10. Le partenaire de conversation se résout **par son nom**.

**Bilan de vérité** — l'appartenance à une équipe donne accès au salon *et aux
coordonnées* de cette équipe, à rien d'autre · Carla, à 80 km, ne sait même pas
que Speyer existe · le fil privé est unique dans les deux sens.

## B — « L'échange de Schicht : Anna passe la main à Bernd »

1. Anna et Bernd **confirment** lundi.
2. Anna demande un **échange** nommant Bernd — le bureau est prévenu : un
   échange se **valide**, il ne se décide pas entre collègues.
3. Tant que ce n'est pas validé, **rien** ne bouge : Anna reste confirmée.
4. Le bureau accepte → Anna l'apprend **avec** la décision.
5. Bernd tient les **deux** postes du lundi ; Anna n'y est plus.
6. La fonction **Sakra** suit le poste, pas la personne.
7. Le message régénéré de Bernd porte **deux** lundis, le second numéroté
   « Einsatz 2 » ; celui d'Anna a perdu le lundi et gardé le mardi.
8. **La confirmation ne se transmet pas avec le poste** : le Schicht que Bernd
   hérite repart à confirmer, seul le sien reste vert.
9. Le carburant suit : le conducteur du lundi est désormais Bernd.

**Bilan de vérité** — un échange validé déplace le poste, la fonction, la
conduite et le message · il ne déplace **jamais** un engagement : personne n'est
réputé s'être engagé sur un Schicht qu'il n'a pas vu.

## C — « Ce qu'un Mitarbeiter ne doit JAMAIS voir d'un autre »

Carburant (demandes et solde), dette, matériel sorti, notifications
personnelles, LN d'un chantier, salon d'un Schicht étranger : **neuf cloisons**
vérifiées une à une. Et la contre-épreuve, tout aussi importante : une annonce
adressée à **tous** atteint bien tout le monde — la cloison n'est pas un mur.

---

# 14. ENTRE LES BUREAUX

> Chaque bureau avait été éprouvé seul. Mais ils écrivent tous sur la **même**
> donnée. Ce chapitre cherche trois choses que rien d'autre ne cherchait : qui
> gagne quand deux services décident le contraire, ce que devient un chiffre
> qui traverse six bureaux, et où passent les frontières.
> Test : `src/__tests__/szenario.14-dispo-untereinander.test.js`

## A — « Deux bureaux décident le contraire : qui gagne ? »

1. Anna **refuse** dans l'app · l'Einsatzleitung saisit un « oui » venu de WhatsApp.
2. Tant que le retour n'est **pas validé**, la décision de l'app tient.
3. Validé : c'est la **dernière** décision qui gagne — et elle est **tracée**.
4. Anna reste maîtresse d'elle-même : elle peut re-refuser après.
5. Un retour WhatsApp **rejeté** ne change jamais rien.
6. Conflit **Verwaltung ↔ Einsatzleitung** : un congé validé sur un jour planifié.
7. Conflit **Verwaltung ↔ planification** : document expiré = non planifiable…
8. …et le **renouvellement** débloque aussitôt, sans intervention d'un tiers.
9. Conflit **Fuhrpark ↔ Einsatzleitung** : TÜV expiré, pas de conducteur.

**Bilan de vérité** — la préséance est **une seule règle**, la même partout :
la dernière décision validée gagne, et son auteur est écrit. Aucun bureau ne
peut annuler silencieusement un autre.

## B — « La chaîne complète : un chantier traverse six bureaux »

Einsatzleitung planifie → Kraftstoff (demande, acceptation, Beleg, différence)
→ Material (sortie, retour partiel) → LN-Management (LN reçu, accepté, facture
affectée) → Verwaltung (coût de formation imputé) → Fuhrpark (véhicule et coût)
→ Einsatzleitung (constat de fin de semaine) → Lohn (le mois se calcule sur ce
qui **reste**) → Statistiker (rentabilité **avec tous** les coûts remontés) →
Teamleiter (assignation, réponse, boucle refermée).

**Bilan de vérité** — le chiffre final du Statistiker contient **chacun** des
coûts saisis en amont par un autre service · aucun n'est compté deux fois ·
aucun ne disparaît au passage d'un bureau à l'autre.

## C — « Ce qu'un bureau ne doit PAS pouvoir faire chez l'autre »

Qui écrit dans l'Einsatztabelle · le Kraftstoff **lit** tout le Fuhrpark mais
n'y écrit rien · le matériel appartient à son service et à ceux qui planifient ·
seule la **direction** déplace ces frontières, l'effet est immédiat, et elle ne
peut **jamais s'exclure elle-même** · au Datencenter chacun ne voit que son
domaine · les notifications de domaine ne débordent pas — mais la direction
garde son droit de regard.

---

# 15. L'APPLICATION DANS SES RETRANCHEMENTS

> Wortlaut 25.07 : « refait encore des scenario encore bien plus approfondie
> qui teste l app dans ses retranchements ». Les scénarios précédents suivent
> des journées **normales**. Celui-ci fait l'inverse : il cherche les endroits
> où l'app devrait casser. Un défaut trouvé ici ne se voit jamais en usage
> courant — il se voit le jour où il coûte cher.
> Test : `src/__tests__/szenario.15-grenzfaelle.test.js`

| Bloc | Ce qu'on attaque | Ce qui doit tenir |
|---|---|---|
| **A — Le doublon** | réseau hors ligne qui réémet, bouton cliqué deux fois | demande de carburant rejouée = **une** demande · seconde acceptation **refusée**, pas silencieuse · un seul Beleg par transaction · le même fait ne pénalise la note qu'**une** fois · trois clics de réclamation LN = une demande relancée · une cloche à id déterministe **remplace** au lieu d'empiler · un retour de matériel validé deux fois ne rentre qu'une fois |
| **B — L'ordre** | une action tardive qui contredit la précédente | oui→non→oui→non : le **dernier** compte · modifier le Schicht après confirmation **invalide** la promesse · constat / annulation / re-constat : chaque état est net · une facture réaffectée **quitte** vraiment l'ancien chantier · un LN déplacé deux fois finit au bon endroit en **un** exemplaire · l'écho tardif du serveur n'écrase **jamais** la frappe en cours |
| **C — Les valeurs limites** | 0, négatif, vide, énorme, accents, apostrophes | aucun `NaN` nulle part · CSV : point-virgule, guillemet, retour à la ligne · DATEV : virgule décimale à 7 chiffres · nom de fichier accentué utilisable · **durée nulle = 0, pas 24 h** (défaut n° 10) · sans recette, aucune marge inventée · un enregistrement muet n'invente pas d'auteur · et les valeurs refusées le sont **avant** d'entrer, avec un motif |
| **D — Les bords du calendrier** | minuit, changement de mois, 29 février, semaine ISO à cheval sur l'année | une nuit à cheval compte ses heures **une seule** fois · une semaine à cheval sur deux mois range chaque jour dans **son** mois · le 29 février ne fait rien planter |
| **E — Les cas tordus** | la réalité, telle qu'elle est | la **même** personne deux fois le même jour sur deux chantiers · un nom vide ne crée pas de destinataire fantôme · apostrophes et accents traversent tout · un chantier sans nom ne fait pas **disparaître** ses coûts · une suppression en cascade ne laisse pas d'orphelins · l'arrondi ne dérive pas sur cent lignes · une semaine vide ne casse aucun calcul |
| **F — Les garde-fous** | peut-on se verrouiller dehors, ou ouvrir les secrets ? | l'Administrator ne peut **pas** être exclu, quoi qu'on écrive · un réglage inexploitable retombe sur la **règle standard** |

---

# Couverture : les fonctions « périphériques » sont DANS les scénarios

Wortlaut 24.07 : « meme l export whassap pour donner le schicht au mitarbeiter
tu n as pas tester… toutes les fonctions de l application doivent etre tester
dans un workflow reel » · « tu as oublier plein d autres fonctions, integres
toutes les fonctions oubliees ».

L'application compte **182 opérations** de repository. Elles ne figurent pas dans
une liste à part — une liste ne se joue jamais. Chacune est **exercée dans un
scénario**, au moment où un vrai utilisateur s'en servirait :

| Fonction longtemps oubliée | Où elle est exercée |
|---|---|
| Message WhatsApp du plan, généré par MA | Einsatzleiter A ⑨ · Mitarbeiter B ② |
| Copier tous les textes · export TXT | Einsatzleiter A ⑩ |
| Envoi du plan à tous en Mitteilung | Einsatzleiter A ⑪ |
| Lien wa.me pré-rempli + horodatage d'envoi | Einsatzleiter A ⑫ |
| Saisie, validation **et rejet** du retour WhatsApp | Einsatzleiter A ⑭⑮⑯ · Mitarbeiter B ③④ |
| Reprendre une confirmation validée par erreur | Einsatzleiter A ⑲ |
| Confirmer la semaine entière d'un MA | Einsatzleiter A ⑳ |
| Alignement des absences ↔ planification | Einsatzleiter A ㉑ |
| Vue impression | Einsatzleiter A ㉒ |
| « Tout durchgeführt » sur un chantier | Einsatzleiter A ㉓ |
| Photos du chantier : ajout et suppression | Einsatzleiter A ㉔ · Mitarbeiter A ⑰ |
| Anschläge : publier, supprimer, voir les lectures | Einsatzleiter A ㉕ · Mitarbeiter A ⑱ |
| Cloche : lu, reporté, accusé, refusé | Mitarbeiter A ⑲ |
| Accusé de réception du matériel | Mitarbeiter A ⑳ |
| Signaler une panne · demander un véhicule | Mitarbeiter A ㉑㉒ · Fuhrpark A ⑯⑰ |
| Notifications push : activer et couper | Mitarbeiter A ㉓ |
| Remboursement direct : demander et clôturer | Kraftstoff A ⑪ |
| Tankbeleg autonome : ajouter et supprimer | Kraftstoff A ⑬ |
| Consommations de référence Auto / Bus | Kraftstoff A ⑭ |
| Bericht WhatsApp à la Chefin | Kraftstoff A ⑯ |
| Prévision carburant hebdomadaire | Kraftstoff A ⑲ |
| Colonne « mit Auto » — seule écriture du Kraftstoff | Kraftstoff A ⑳ |
| Ereignis, document, coût, assurance : corriger **et** supprimer | Fuhrpark A ⑨⑩⑪⑫ |
| Permis : saisir et surveiller | Fuhrpark A ⑭ |
| Protocole de remise · suppression d'un véhicule | Fuhrpark A ⑱⑲ |
| LN reçu par un autre canal · téléversé par le manager | LN-Management A ⑯⑰ |
| Canal Sakras : écrire, épingler, voir les lectures | LN-Management A ⑲ |
| PSA : articles, commande, livraison, suppressions | Verwaltung A ⑪⑫⑬ |
| Coûts, formations, documents : corriger et supprimer | Verwaltung A ⑭⑮ |
| Accès médical journalisé | Verwaltung A ⑯ |
| Conditions de paie (arrondi, heures cibles) | Lohn A ⑩ |
| PDF de paie déposé au profil + notification | Lohn A ⑯ |
| Propositions de matériel : accepter / refuser | Material A ⑧ |
| Correction d'inventaire · suppression de mouvement | Material A ⑪⑫ |
| QR : imprimer et **scanner** | Material A ② · Administrator A ⑰ |
| Coûts propres du Statistiker : corriger, supprimer | Statistiker A ⑦ |
| Reprendre une tâche proposée par l'app | Teamleiter A ⑫ |
| Tâches, objectifs, Berichte : supprimer | Teamleiter A ⑬⑭⑯ |
| Écrire sur une tâche et lire la réponse | Teamleiter A ⑰ |
| Appréciation manuelle · clôture d'une Stellungnahme | GF A ⑮⑯ |
| Export de l'app autonome (HTML) | Administrator A ⑪ |
| Vérification d'une sauvegarde | Administrator A ⑫ |
| Remise à zéro des tableaux de bord + annulation | Administrator A ⑬ |
| Audit des remises à zéro | Administrator A ⑭ |
| Showroom | Administrator A ⑱ |

# Ce que ces 24 scénarios cherchent, que les audits précédents ne cherchaient pas

| Type de défaut | Pourquoi seul un scénario long le révèle |
|---|---|
| **Dérive de compteur** | Un solde juste au 1ᵉʳ passage peut être faux au 3ᵉ (dette carburant, congés, stock) |
| **Ordre inattendu** | Une confirmation puis un changement puis une re-confirmation : quel état gagne ? |
| **Double comptage** | Un coût réaffecté doit partir **et** arriver — jamais l'un sans l'autre |
| **Effacement silencieux** | Une action annulée doit rester au Verlauf |
| **Fuite entre profils** | Une notification de plus, un document visible du mauvais service |
| **Régression croisée** | Le Fuhrpark change un véhicule → le calcul carburant doit suivre |
| **État final incohérent** | Chaque scénario finit par un bilan que l'app doit satisfaire **en entier** |
