# Anforderungen par profil & interactions — Josan Cockpit (v2)

> Document de référence. Source d'autorité : `docs/ANFORDERUNGEN-WORTLAUT.md` (le Wortlaut fait foi). Statuts issus de l'audit de traçabilité du 17.07.2026 (97 exigences) et de l'audit de lacunes. Légende des marqueurs : **[NEU]** = profil ou exigence nouvelle v2 · **[FIX]** = à corriger (annoncé fait, pas réel, ou nuance déformée) · **[TROU]** = non phasé, à absorber.

## 1. Vue d'ensemble des 14 profils

| Profil | Rôle en une ligne | État |
|---|---|---|
| **Administrator** (`master`) | Accès total ; règle les droits d'écriture colonne par colonne du plan ; voit tous les Verläufe | Existant |
| **Geschäftsführung / GF** (`chefin`, la Chefin) | Voit tous les chiffres de toutes les Abteilungen ; überwacht tout ; assigne des tâches | Existant (à refondre) |
| **Teamleiter** | Chef d'équipe : planifie tous les profils, partage/assigne les tâches, überwacht l'avancée | **[NEU]** P5 |
| **Einsatzplaner** | Fait la Wochenplanung ; voit heures déjà travaillées + notes ; gère Bestätigungen/relances | **[NEU]** à trancher (split d'Einsatzleiter) |
| **Einsatzleiter** | Baustellenkasten ; saisit le matériel par jour ; suit les Stellungnahmen ; valide les retours WhatsApp | Existant |
| **Mitarbeiter** | Employé : bestätigt/ablehnt/pendelt ses Schichten, fait ses Anfragen carburant, upload Belege, présence | Existant (refonte) |
| **Sakra** | Mitarbeiter désigné sur un Schicht qui doit fournir le Leistungsnachweis | Existant (rôle par Schicht) |
| **Kraftstoff** | Gestionnaire carburant : accepte/refuse les Anfragen, fixe les montants, Belege, Bericht | Existant (renommé) |
| **Fuhrpark** | Parc auto : cockpit véhicules, Zuordnung Auto↔MA, tracé, pannes, TÜV, Ereignisse | **[NEU]** P5 |
| **Verwaltung** | RH + coûts véhicules : Scheine, Ausbildung, Ablaufdaten, Urlaub, Kfz-Steuer, PSA, Verpflegung, Leasing | **[NEU]** P5 |
| **Materialwirtschaft** (`material`) | Gère le matériel planifié par l'Einsatzleiter : statuts, Bestand, Radar, Verlauf | Existant (refonte) |
| **LN-Management** (`lnb`) | Chaque Baustelle a un LN et un Rechnung zugeordnet ; prüft/rejette les LN ; Re-Zuordnung | Existant (refonte profonde) |
| **Lohnbuchhaltung** (`lohn`) | Calcul auto des salaires ; export Verlauf Tag/Woche/Monat aux normes Steuerberater | Existant (à optimiser) |
| **Statistiker** (ex-Controlling) | Consolide tous les Kosten (Lohn compris) ; rentabilité par chantier ; mesures si déficitaire | Existant ; **[FIX]** libellé encore « Controlling » |

Les profils « Dispo » = tous sauf Mitarbeiter et Sakra. Ils reçoivent les fichiers classés et disposent d'un coin todo.

## 2. Anforderungen par profil

### Administrator (`master`)
- Accès total (comme la GF).
- **Seul** avec GF et Teamleiter à pouvoir modifier la matrice des droits d'écriture du tableau de planification (`plan_spalten_rechte`) — la règle standard (voir chaque profil) est surchargeable par lui **[FIX]** écran Rechte-Matrix à livrer.
- Accès au Verlauf global « qui a fait quoi » (`event_log`) **[FIX]** écran à livrer, P5.
- Reçoit la documentation des Fälle (Einsatzleiter), visible aussi par GF/Teamleiter.
- Peut assigner des tâches à n'importe quel profil.

### Geschäftsführung / GF (`chefin`)
- Doit avoir **tous les chiffres qui comptent dans toutes les Abteilungen** (Zahlen-Cockpit) — P5/P7.
- Überwacht le travail de tout le monde et l'avancée des tâches qu'elle a demandées ; assigne des tâches à tout profil, échange des messages tout au long du Bearbeitung.
- Droit de regard sur : montant carburant proposé vs freigegeben, Kosten besonders carburant/jour, notes de performance, Verlauf global.
- Digest matinal (Schichten non bestätigt, Belege manquants, docs expirants, anomalies de coûts) — bonus retenu, P8.
- Présente dans le canal de groupe LN-Management ↔ Sakras.

### Teamleiter **[NEU]**
- Planifie tous les profils, partage et assigne des tâches (selon signalement de l'app ou son bon vouloir).
- Überwacht le traitement jusqu'à ce que tout soit fait ; envoie des messages en cours de tâche.
- Reçoit l'organisation renvoyée par le profil (deadlines proposées) **[TROU]** boucle de réponse + calendrier, P5.
- Escalade des relances Bestätigung (niveau 3) et 2ᵉ rejet LN.
- Droit de regard : Fälle, Verlauf global, montant carburant, notes.

### Einsatzplaner **[NEU / à trancher]**
- Dispose de **tous les outils** de planification (Wochenplanung).
- Voit, pour chaque MA avant de planifier : **nombre d'heures déjà travaillées** (ne pas trop belasten, ArbZG) **[TROU→P5]** et sa **note de performance**.
- Reçoit notifications + rappels escaladants quand un MA n'a pas bestätigt ; vue « qui n'a pas répondu » + relance groupée en un clic.
- Est notifié si un MA planifié a un document Voraussetzung expiré → doit d'abord updater le document (MA non planifiable).
- Est notifié quand une absence/indisponibilité entre en conflit avec une Zuweisung → repasse en pendeln.

### Einsatzleiter
- **Baustellenkasten** : saisit le **matériel nécessaire par jour de chantier** (pas de regroupement multi-jours), depuis la liste Stammdaten/Excel, avec le **statut** possible du matériel → déclenche le travail du Materialwirtschaft **[FIX]** écran mosaïque matériel, T1→P5.
- **Suivi des Stellungnahmen par Baustelle** : à la planification d'un chantier concerné, l'app le lui rappelle (bandeau).
- Valide (**prüfen**) les retours WhatsApp avant que le tableau ne s'update — pas de conflit app/WhatsApp.
- Reçoit les notifications Schicht storniert / ausfall.
- Documente les Fälle (visible Admin/GF/Teamleiter).
- Est notifié à chaque changement de statut MA (bestätigt/ablehnt/pendelt).

### Mitarbeiter
- Menu dédié **Anfrage carburant** (Stepper) : choix du Schicht, adresse de départ, Umwege **avec Grund obligatoire**, tous les Endpunkte aller-retour, choix **Auto ou Bus**, signalement du **véhicule**.
- Anfragen aussi **hors Schicht** (Besondere Fahrten frei wählbar : Start/Umweg/Endpunkt, combinables).
- 3 statuts par Schicht : **bestätigen / ablehnen / pendeln** ; accepter 1 jour, refuser un autre, tout accepter, einzel-einzel ; retour possible depuis WhatsApp.
- Nom en **rouge** dans le Wochenplanung tant que non bestätigt (heures non comptées) → **vert** après confirmation ; re-confirmation si l'heure/le lieu change (coche versionnée).
- Notifications de proposition de Schicht et de Schicht storniert.
- **Bereich Présence** : disponibilité, Schulung, Urlaub, weg… (upload AU) ; si planifié en indispo → reste rouge jusqu'à confirmation.
- Pour chaque transaction carburant acceptée : **upload du Tankbeleg** avec la somme ; si beleg < trajet, la différence va à son compte et lui est réclamée (défalquée à la prochaine demande **si** le Kraftstoff freischaltet).
- Chat par Schicht (groupe du jour + privé vers une personne planifiée avec lui) ; discussion temps réel avec le gestionnaire carburant.
- **Dashboard sans argent** : Netto-Arbeitsstunden + Verlauf (Tag/Woche/Monat), option Geld supprimée, aucune mention de brutto.
- **Ne voit PAS** sa note de performance.

### Sakra
- Mitarbeiter à qui le **Leistungsnachweis est demandé** à chaque Schicht (statut LN `angefordert` à la planification).
- Renvoie le LN ; en cas de rejet motivé du LN-Management, **corrige et re-envoie** (escalade Teamleiter au 2ᵉ rejet).
- Contacté par le LN-Management pour tout chantier ohne LN.
- Membre du canal de groupe avec le LN-Management + GF/Admin/Teamleiter **[FIX]** Sakra invisible en démo (aucun MA n'est Sakra) — seeder « 150 SA ».

### Kraftstoff
- Accepte / refuse les Anfragen ; à l'acceptation, le tableau Auswertung s'update **entsprechend** (Start/Endpunkte réels, Umwege genehmigt) + les Kosten s'actualisent — **plus de tableau statique**.
- Fixe le **montant** de la transaction sur proposition du tableau ; on distingue `betrag_vorschlag` vs `betrag_freigegeben` (surveillés par GF/Teamleiter/Statistiker).
- **Verbrauch Auto ET Bus einstellbar** (global + par véhicule).
- File **Belege** (OCR = Vorschlag validé, jamais auto-appliqué) ; peut freischalten la défalcation du saldo ; rappels si Beleg manquant, **pas de blocage**.
- **Bericht Tag/Woche/Monat** ; distingue coûts liés au chantier vs Besondere Fahrten.
- Accès Wochenplan **en lecture seule**, réduit au récapitulatif « mit Auto ».
- Chat temps réel avec le MA par transaction.
- **Ne se mélange JAMAIS avec Fuhrpark** (profils distincts).

### Fuhrpark **[NEU]**
- Cockpit détaillé (**menus riches, pas contractés**) de tous les véhicules de l'entreprise.
- **Zuordnung** de chaque voiture à un Mitarbeiter.
- **Tracé « Fahrten je Fahrzeug »** (jour/semaine/mois) reconstitué depuis l'Einsatzplanung + trajets Kraftstoff acceptés **[TROU→P5]**.
- Gère état, pannes, **Ereignisse**, suivi **TÜV** (alertes J-60/J-30).
- Met à disposition la **liste des véhicules leasing** (partagée avec Verwaltung/Statistiker).
- Accès Wochenplanung en lecture ; peut spécifier dans l'Einsatz-Tabelle la voiture utilisée par les MA.

### Verwaltung **[NEU]**
- **Partie administrative de chaque MA** : Scheine, Prüfungsscheine, medizinische Unterlagen (lecture auditée DSGVO), selon la fonction.
- **Formations + Ablaufdaten** ; document Voraussetzung expiré → MA `planbar=false` + notification à l'Einsatzplaner ; alertes J-30/J-7.
- **Urlaub** géré ici, se reflète dans le profil MA (Verfall 31.03).
- **Saisie des coûts** : formations, PSA/Kleidung, Verpflegung par chantier, Leasing auto (liste Fuhrpark), Kfz-Steuer, Versicherung + catégories libres **[FIX N2]** saisie chez Verwaltung, consolidation chez Statistiker.

### Materialwirtschaft (`material`)
- Commence son travail **après** que l'Einsatzleiter a planifié le matériel ; ajoute les **statuts** et gère le matériel planifié.
- **Bestand & Radar** mieux programmés ; **Verlauf par jour/semaine/mois**.
- Ne modifie du tableau de planification que **ce qui concerne le matériel** (règle surchargeable par Admin/GF/Teamleiter).
- Carte **« Kosten besonders (Kraftstoff) je Tag »** en lecture, qui s'update selon les Anfragen **[FIX N1→P5]**.
- Reçoit la notification **« Material geplant »** **[FIX A3]** non émise, à coder.

### LN-Management (`lnb`)
- Objectif : **chaque Baustelle a un LN et un Rechnung zugeordnet**.
- Prüft les LN envoyés par les Sakras ; **rejette avec note motivée** ; c'est **à l'acceptation** que le LN se coche sur le chantier.
- Peut **bearbeiten à 100%** tous les chantiers ohne LN ; file « ohne LN/RE » avec tous les outils.
- Pour chaque chantier ohne LN : accès à l'**Ansprechpartner (nom + téléphone + mail)** pour le contacter, et écrit au Sakra.
- **Re-Zuordnung** : un LN juste mais mal zugeordnet → le rattacher au bon chantier ; un LN/Rechnung peut porter sur un **Leistungszeitraum** (l'app propose un Vorschlag, il accepte ou zuordnet manuellement).
- **Rechnung détecté automatiquement** dans l'Ausgangsrechnung → soumis à son approbation (1:1 auto, multi/Storno en file manuelle).
- Reçoit et **bearbeitet les Tankbelege** (statuts neu→…→geloescht, peut löschen).
- Canal de groupe avec tous les Sakras + GF/Admin/Teamleiter.

### Lohnbuchhaltung (`lohn`)
- Toutes les bases pour un **calcul automatique** du salaire ; einstellung fine des conditions.
- **Export Verlauf MA** Tag/Woche/Monat, fichier premium aux normes Steuerberater **[FIX N3]** jour/semaine ajoutés ; DATEV officiel mensuel + PDF sur les 3 granularités.

### Statistiker (ex-Controlling)
- **[FIX ST-01]** clé technique `statistiker` mais **libellé encore « Controlling »** à renommer (P7).
- Tous les Kosten liés aux chantiers remontent avec **Vorschlag de Zuordnung** ; il **prüft et accepte** ou refuse et zuordnet manuellement.
- Consolide les Kosten des autres Abteilungen (carburant, Steuern, Ausbildung, PSA/Kleidung, Verpflegung, Leasing) + saisie manuelle + catégories propres ; **Lohn inclus**.
- **Rentabilité par chantier** calculée seule ; si déficitaire, l'app fournit **mesures + chiffres** (décomposition, médianes par Kunde/Typ, leviers) pour treffen l'Entscheidung.
- Droit de regard sur les montants carburant.

## 3. Carte des interactions entre profils (le cœur)

### Flux Planification
- **Einsatzplaner → Mitarbeiter** : entre un nom pour un jour → notification automatique de proposition de Schicht à ce seul MA.
- **Mitarbeiter → Einsatzplaner** : bestätigt / ablehnt / pendelt (par jour ou einzel) → tableau s'update (vert/rouge) ; si non répondu → MA en rouge, heures non comptées, Einsatzplaner notifié + rappels escaladants.
- **Einsatzplaner → Mitarbeiter** : change heure/lieu après confirmation → coche verte saute → MA doit re-confirmer.
- **Mitarbeiter (WhatsApp) → Einsatzleiter → tableau** : retour WhatsApp (accepté/refusé) → l'Einsatzleiter **prüft** avant que le tableau s'update (anti-conflit).
- **Einsatzleiter → Mitarbeiter** : Schicht storniert/ausfall → notification « Baustelle storniert » **[FIX A1]** non émise.
- **Verwaltung → Einsatzplaner** : document Voraussetzung expiré → MA non planifiable + notification.
- **Présence (Mitarbeiter) → Einsatzplaner/Einsatzleiter** : indispo chevauchant une Zuweisung verte → repasse en pendeln + `planungs_fall` documenté **[FIX A2]**.
- **Teamleiter → Einsatzplaner** : reçoit l'escalade niveau 3 des relances Bestätigung.

### Flux Carburant
- **Mitarbeiter → Kraftstoff** : Anfrage (trajet, Umwege+Grund, Auto/Bus, véhicule, upload doc).
- **Kraftstoff → tableau Auswertung** : acceptation → Start/Endpunkte + Umwege genehmigt updatent dynamiquement les tableaux (Schichten ET Besondere Fahrten) + Kosten.
- **Kraftstoff ↔ Mitarbeiter** : chat temps réel par transaction ; Kraftstoff fixe le montant envoyé ; MA upload le Tankbeleg avec sa somme.
- **Kraftstoff → Mitarbeiter (compte)** : Beleg < trajet → différence réclamée, défalquée à la prochaine Anfrage si freischaltet.
- **Fuhrpark → Mitarbeiter/Kraftstoff** : la Zuordnung Auto↔MA et le Verbrauch (Auto/Bus) alimentent le calcul.
- **Kraftstoff/Fuhrpark → Einsatzplanung** : lecture seule (Kraftstoff = colonne « mit Auto » ; Fuhrpark spécifie le véhicule).
- **Kraftstoff → LN-Management** : chaque transaction acceptée → Tankbeleg reçu et bearbeité par le LN-Management (peut löschen).
- **Kraftstoff → Statistiker / Materialwirtschaft** : Kosten besonders/jour remontent (droit de regard : Statistiker, Kraftstoff, chefs, Admin).
- **Kraftstoff → GF/Teamleiter/Statistiker** : montant `vorschlag` vs `freigegeben` visible pour surveillance.

### Flux LN / Rechnung
- **Einsatzplaner → Sakra** : planification d'un Sakra sur un Schicht → LN `angefordert`.
- **Sakra → LN-Management** : envoie le LN (upload).
- **LN-Management → Sakra** : prüft ; rejette avec note motivée → Sakra corrige et re-envoie (2ᵉ rejet → Teamleiter). Acceptation → LN coché sur le chantier.
- **Ausgangsrechnung → LN-Management** : Rechnung 1:1 détecté auto → Vorschlag soumis à son approbation ; multi/Storno → file manuelle.
- **LN-Management ↔ Sakras (+ GF/Admin/Teamleiter)** : canal de groupe pour les chantiers ohne LN ; accès Ansprechpartner (nom/tel/mail) pour contacter.
- **LN-Management → Statistiker** : LN/RE zugeordnet = base des remontées de rentabilité.

### Flux Matériel
- **Einsatzleiter → Materialwirtschaft** : saisit le matériel **par jour** dans le Baustellenkasten (liste Stammdaten + statut) → **déclenche** le travail du Materialwirtschaft + notification « Material geplant ».
- **Materialwirtschaft → Einsatzleiter/tableau** : ajoute les statuts, gère Bestand/Radar/Verlauf ; ne modifie que la colonne matériel du plan.

### Flux RH / Documents
- **Verwaltung → Mitarbeiter** : gère Scheine, formations, Ablaufdaten, Urlaub → se reflètent dans le profil MA.
- **Verwaltung → Einsatzplaner** : Ablaufdatum atteint sur un document Voraussetzung → MA `planbar=false` + notification ; alertes J-30/J-7.
- **Fuhrpark → Verwaltung** : liste des véhicules leasing déclarés → base des coûts Leasing saisis par la Verwaltung.

### Flux Coûts / Rentabilité
- **Kraftstoff / Verwaltung / Lohn / Fuhrpark → Statistiker** : tous les Kosten (carburant, Steuern, Ausbildung, PSA, Verpflegung, Leasing, **Lohn**) remontent avec Vorschlag de Zuordnung.
- **Statistiker → chantier** : prüft/accepte ou zuordnet manuellement → rentabilité par chantier calculée seule.
- **Statistiker → GF** : chantiers plus/minus, mesures chiffrées si déficitaire → alimente le Zahlen-Cockpit GF.

### Flux Tâches / Todo
- **Système → profils Dispo** : recense automatiquement les choses à faire (depuis Anfragen, LN, Bestätigungen, absences, Belege/docs manquants) et les propose → todo de chaque profil.
- **GF / Teamleiter / Admin → n'importe quel profil** : assignent des tâches (todo `zugewiesen_von`).
- **Profil → GF/Teamleiter** : répond par une **organisation** (calendrier + deadlines proposées) → statut « Organisation vorgeschlagen », le demandeur est notifié et suit l'avancée **[TROU→P5]**.
- **Profil → lui-même** : ajoute ses propres tâches (source « selbst »).

### Flux Notifications (règle stricte)
- Règle : chaque notif au **SEUL** profil concerné (tank → Kraftstoff, LN → LN-Management, lohn → Lohn — jamais diffusion à tous) **[FIX A5]** routage à durcir.
- Chaque notif est **dynamique** : le clic **ouvre le Fall** correspondant et propose une **Handlung** (rappel, écrire au concerné…) ; la cible du clic doit toujours être autorisée pour le destinataire.
- Une **seule cloche** avec priorités + accusés de lecture (push VAPID).

## 4. Questions ouvertes à trancher

1. **Einsatzplaner vs Einsatzleiter : 1 ou 2 profils ?** Le code n'a qu'`einsatzleiter` (planification + exécution). Le Wortlaut emploie les deux termes avec des fonctions distinctes (planifier/relancer/voir heures+notes vs Baustellenkasten/matériel/Stellungnahme/prüfen WhatsApp). **À décider** : scinder en deux rôles ou garder un rôle unique avec deux vues.
2. **Statistiques nivelées (GE-01)** : « tous les profils ont les statistiques », mais le plan nivelle (stats_basis/kosten/voll) pour qu'aucun profil non habilité ne voie les chiffres Lohn. Écart de protection — à confirmer ou refuser.
3. **Appels dans l'app (CH-05)** : « dans la mesure du possible » → v2 = liens `tel:`/WhatsApp (ContactActions) ; vrais appels WebRTC réévalués post-v2. À confirmer.
4. **Notes de performance — DSGVO (NO-04)** : visibles Dispo + direction, **pas** par le MA. L'information des MA (gate DSGVO) reste une **action à le propriétaire** avant activation. Idem lecture des medizinische Unterlagen par la Verwaltung (VW-01).
5. **Libellé Statistiker (ST-01)** : renommer « Controlling » → « Statistiker » à l'écran (encore affiché « Controlling »).
6. **Périmètre exact du Teamleiter vs GF** : les deux « planifient tous les profils, assignent, überwachen ». Distinguer les prérogatives (chiffres complets réservés GF ?).
7. **Migration / staging** : les migrations SQL sont des fichiers versionnés, non appliquées (staging à créer) ; reprise de **toutes** les données v1 à valider (rapport zéro écart).

_Sources : `docs/ANFORDERUNGEN-WORTLAUT.md` (autorité), `docs/TRACABILITE-ANFORDERUNGEN.md`, `docs/LACUNES-CONFIRMEES.md`, `src/lib/roles.js`._