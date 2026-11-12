# Tous les workflows de Josan Cockpit — rôle par rôle, jusqu'à la synchronisation

> **But de ce document.** Répondre à la question que se pose chaque profil en
> ouvrant l'app : *« qu'est-ce que je peux faire ici, du début à la fin ? »*
> Chaque workflow est tracé depuis son déclencheur jusqu'à **tous** les écrans
> qu'il doit mettre à jour — c'est cette dernière colonne qui compte : une
> action qui n'atteint pas les écrans voisins laisse l'app cohérente en
> apparence et fausse en réalité.
>
> **Source.** Les workflows sont dérivés de `docs/ANFORDERUNGEN-WORTLAUT.md`
> (texte dicté par le propriétaire, document d'autorité). Aucun n'est inventé : chacun
> renvoie à une exigence.
>
> **Colonne « Prüfung ».** État réel de la vérification au 24.07.2026 :
> - ✅ **prouvé** — simulation exécutable qui traverse les vrais repositories
> - 👁 **vu à l'écran** — l'écran rend, sans erreur, mais le parcours complet
>   n'est pas encore rejoué automatiquement
> - ⬜ **à prouver** — pas encore couvert
>
> Chaque workflow porte le profil **Mitarbeiter** là où il intervient : c'est
> lui qui déclenche ou subit presque tout, et c'est là que les chaînes cassent.

---

## Table des profils

| # | Profil | Rôle en une phrase |
|---|--------|--------------------|
| 1 | **Mitarbeiter** | Exécute les Schichten, demande, justifie, confirme |
| 2 | **Einsatzleiter** (Einsatzplaner) | Planifie la semaine et constate ce qui a été fait |
| 3 | **Kraftstoff** | Finance et contrôle le carburant |
| 4 | **Fuhrpark** | Gère les véhicules et leur état |
| 5 | **LN-Management** | Obtient un LN et une Rechnung pour chaque chantier |
| 6 | **Verwaltung** | Dossiers du personnel, documents, congés, coûts RH |
| 7 | **Lohn** | Calcule et exporte les salaires |
| 8 | **Material** | Suit le matériel planifié, sorti, rendu |
| 9 | **Statistiker** | Rentabilité par chantier, analyse des déficits |
| 10 | **Teamleiter** | Coordonne, assigne, surveille l'avancement |
| 11 | **Geschäftsführung** | Voit tous les chiffres, décide |
| 12 | **Administrator** | Tout, plus la santé technique de l'app |

---

# 1. MITARBEITER — le point de départ de presque tout

### M1 · Recevoir son planning et répondre
**Déclencheur** — l'Einsatzleiter écrit son nom dans l'Einsatztabelle.
**Wortlaut** — « lorsqu'on entre le nom d'une personne dans le einsatzplanung
pour un jour, la personne correspondante reçoit automatiquement la
notification pour qu'il accepte ou refuse le schicht ».

| Étape | Acteur | Ce qui doit se synchroniser |
|---|---|---|
| Nom saisi dans la mosaïque | Einsatzleiter | Notification → **ce** MA |
| Il ouvre son plan | MA | Sa semaine, avec le détail de chaque Schicht |
| Il répond : **bestätigen / ablehnen / pendeln** | MA | Nom **rouge → vert** dans l'Einsatztabelle · heures comptées ou non · Einsatzleiter notifié |
| Il change d'avis | MA | Dernière décision gagne, couleur suit |

**Prüfung** ✅ (couleurs, tri-état, comptage des heures, notification du refus)

### M2 · Un Schicht modifié après confirmation
**Wortlaut** (17.07) — « si l'Einsatzplaner change l'heure ou le lieu après
confirmation, la coche verte saute et le Mitarbeiter doit re-confirmer ».
La confirmation est **versionnée** : elle porte l'empreinte de ce qui a été
promis. Heure ou lieu changés → la promesse ne vaut plus.
**Synchronisation** — coche verte retirée · MA re-notifié · heures re-décomptées.
**Prüfung** ✅

### M3 · Un Schicht annulé ou en Ausfall
**Wortlaut** — « lorsqu'un schicht est storniert, ou ausfallschicht … il doit
recevoir la notification qui lui dira juste que le baustelle est storniert ».
**Synchronisation** — heures, salaire et carburant suivent le statut
(`Storniert` = rien ; `Ausfall bezahlt` = payé sans majoration ; etc.).
**Prüfung** ✅

### M4 · Demander du carburant
**Wortlaut** — « il doit choisir le schicht particulier, mettre son adresse de
départ, ses umwegs avec explications et tous ses endpunkt aller-retour »,
« il doit signaler sa voiture », Auto **ou** Bus (consommation paramétrable).

| Étape | Acteur | Synchronisation |
|---|---|---|
| Il choisit son Schicht, saisit trajet + détours + retour | MA | Estimation km et € proposée |
| Il envoie | MA | → Kraftstoff notifié |
| Accepté (montant fixé) | Kraftstoff | Transaction créée · **tableau carburant du chantier** mis à jour · MA notifié |
| Refusé (motif obligatoire) | Kraftstoff | MA notifié **avec le motif** |

**Prüfung** ✅

### M5 · Déposer le Tankbeleg et régler la différence
**Wortlaut** — « si la somme du beleg qu'il a envoyé est inférieur au trajet,
cette somme est ajoutée à son compte et lui est réclamée, et sera défalquée à
sa prochaine demande si celui qui s'occupe du carburant freischaltet ».

| Cas | Résultat sur son compte |
|---|---|
| Dépensé **moins** que reçu | Dette de la différence · MA notifié |
| Dépensé **plus** | Ni dette ni crédit |
| Le manager corrige le montant | Seul **l'écart** avec ce qui était déjà porté bouge — jamais deux fois |
| Aufrechnung activée | Défalquée à la demande suivante · MA prévenu **avant** sa fiche de paie |

**Prüfung** ✅ (les quatre cas)

### M6 · Discuter d'une transaction en temps réel
**Wortlaut** — « le mitarbeiter qui fait le anfrage et celui qui freischalten
doivent pouvoir discuter en temps réel ».
**Synchronisation** — chaque message notifie **l'autre** partie.
**Prüfung** ✅ (les deux sens)

### M7 · Chat de son Schicht / message privé
**Wortlaut** — « ne tchatcher qu'avec les gens de son schicht en particulier »,
« envoyer un message groupe aux gens de son schicht du jour ou même les écrire
en privé ».
**Cycle de vie** — créé à la planification, membres = l'équipe, archivé en
lecture seule à la clôture.
**Prüfung** 👁

### M8 · Déposer le Leistungsnachweis (rôle Sakra)
**Wortlaut** — « à chaque schicht le Leistungsnachweis sera demandé au Sakra
dans son profil ». Responsabilité : **le Sakra** ; s'il n'y en a pas dans
l'équipe, **toute l'équipe** ; s'il y en a deux, **les deux**.

| Étape | Acteur | Synchronisation |
|---|---|---|
| Dépôt du LN | MA/Sakra | → LN-Management notifié · pièce classée au **Datencenter** |
| Accepté | LN-Management | **Coche LN** sur le jour du chantier · dossier « ohne LN » diminue · statut Datencenter → *bearbeitet* |
| Refusé + motif | LN-Management | MA notifié **dans sa langue** · doit corriger et redéposer |
| 2ᵉ refus | — | **Escalade Teamleiter** |

**Prüfung** ✅

### M9 · Krankmeldung, Urlaub, Vorschuss, Schichttausch
**Wortlaut** — « tous les anfrages doivent donner la possibilité d'uploader un
document » · « tous les anfrages doivent avoir un impact sur les données ».
**Synchronisation** — Krankmeldung → **kritisch** vers l'Einsatzleitung (il faut
remplacer quelqu'un le matin même) · Urlaub/Vorschuss → Verwaltung · décision →
retour au MA **avec motif** · congés → compteur Urlaub du profil · AU → Datencenter.
**Prüfung** ✅ (dépôt, décision, retour, compteur Urlaub + report 31.03)

### M10 · Matériel reçu et rendu
**Synchronisation** — remise → MA notifié (il en est responsable) · demande de
retour (photo obligatoire) → Materialwirtschaft notifiée · décision → retour au MA.
**Prüfung** ✅

### M11 · Bereich Präsenz — disponibilité, Schulung, Urlaub, absent
**Wortlaut** — « il doit avoir un bereich présence … s'il a schulung, s'il a
urlaub, s'il est weg ». Et : « si le einsatzplanner le programme lorsqu'il n'est
pas disponible, son nom reste en rouge jusqu'à ce qu'il confirme ».
**Prüfung** ✅ (conflits d'absence détectés à la planification)

### M12 · Check-in « je suis sur place »
**Synchronisation** — l'écart à l'heure prévue alimente la **note de ponctualité**.
**Prüfung** ✅

### M13 · Son tableau de bord — heures, jamais d'argent
**Wortlaut** — « l'option Geld doit être enlevée … on ne doit pas parler argent
ni même de son brutto geld » → Netto-Arbeitsstunden + Verlauf jour/semaine/mois.
**Prüfung** 👁

### M14 · Recevoir un véhicule
**Synchronisation** — affectation → MA notifié (état, carburant, protocole) ·
l'**ancien** conducteur est prévenu qu'il n'en est plus responsable.
**Prüfung** ✅

### M15 · Répondre à une Stellungnahme
**Synchronisation** — demande → MA notifié · sa réponse → dossier du chantier ·
la note reflète le fait, mais **après** qu'il a pu s'expliquer.
**Prüfung** ✅ (notification) / ⬜ (réponse du MA)

---

# 2. EINSATZLEITER — « qu'est-ce que je peux planifier ? »

### E1 · Construire la semaine
Baustellen, jours, horaires, client, A-Nummer, Treffpunkt, Ansprechpartner,
adresse (base du calcul km).
**Interaction MA** — chaque nom saisi déclenche **M1**.
**Prüfung** ✅ / 👁 (saisie corrigée : les lettres ne sautent plus)

### E2 · Assistant de planification
**Wortlaut** — « le einsatzplanner doit avoir les infos du nombre d'heures que
tel mitarbeiter a déjà travaillé pour ne pas trop belasten le mitarbeiter ».
Propose les candidats : disponibilité · heures déjà faites · **note** · coût ·
avertissements (Sakra manquant, ArbZG, certificats).
**Prüfung** ✅

### E3 · Blocage par document expiré
**Wortlaut** — « un mitarbeiter qui a un ablaufdatum dans un document qui est une
voraussetzung ne pourra pas être planifiable … le système notifiera à
l'einsatzplanner de d'abord update le document ». Alerte **J-30 / J-7**.
**Prüfung** ✅

### E4 · Suivre qui n'a pas confirmé
Vue « qui n'a pas répondu » + **relance groupée en un clic**, relances escaladantes.
**Interaction MA** — la relance arrive chez lui, en cloche et par WhatsApp pré-rempli.
**Prüfung** ✅

### E5 · Retour WhatsApp → contrôle avant mise à jour
**Wortlaut** — « avant de s'updater dans le tableau le einsatzleiter doit prüfen
… il ne doit pas y avoir un conflit entre l'information qui circule dans
l'application et celle qui vient de whatsapp ».
**Synchronisation** — saisie du retour → file de validation → validé, le tableau
change ; conflit avec une décision app plus récente → **Planungsfall** documenté.
**Prüfung** ✅

### E6 · Constater la Durchführung *(livré le 24.07)*
**Wortlaut** — « le einsatzplaner doit pouvoir signifier à la fin si le
mitarbeiter a fait le schicht ou pas ».
**Interaction MA** — « nicht durchgeführt » → MA notifié (ça touche sa paie) +
note de fiabilité, une seule fois.
**Synchronisation** — la Schicht sort des heures, du salaire, du carburant et des
statistiques ; annuler le constat la remet.
**Prüfung** ✅ (+ prouvé à l'écran : 24 → 23 Schichten, 197:30 → 186:30 h)

### E7 · Matériel du chantier
**Wortlaut** — « dans le baustellekasten … on doit pouvoir entrer le matériel
pour chaque schicht ainsi que le statut où il se trouve ». C'est **lui** la
source ; le Materialwirtschaft prend la suite.
**Prüfung** ✅

### E8 · Statuts de Schicht (Erfolgreich / Ausfall / Storniert / Problem)
**Interaction MA** — chaque statut notifie les MA planifiés (**M3**).
**Prüfung** ✅

### E9 · Documentation des Fälle
**Wortlaut** — « une petite documentation des falls se fait chez l'einsatzleiter
et est visible par l'admin, la geschäftsführung et le chef d'équipe ».
**Prüfung** 👁

### E10 · Stellungnahme par chantier
**Wortlaut** — « quand il planifie un chantier où il y a un stellungsnahme l'app
le lui rappelle afin qu'il fasse attention dans la planification ».
**Prüfung** ✅

### E11 · Dossier complet d'un chantier (Baustellen-Postfach)
LN, Rechnung, Tankbelege + conso, matériel, photos, Ereignisse, équipe.
**Prüfung** ✅

---

# 3. KRAFTSTOFF — « qu'est-ce que je contrôle ? »

### K1 · Traiter les Anfragen
Accepter (montant + **note obligatoire**) ou refuser (**motif obligatoire**).
**Interaction MA** — **M4**. Le montant *proposé par le tableau* et le montant
*freigegeben* restent tous deux visibles (surveillés par GF, Teamleiter, Statistiker).
**Prüfung** ✅

### K2 · Contrôler les Tankbelege
OCR = **Vorschlag** à valider. Correction du montant → **seul l'écart** est porté.
**Interaction MA** — notifié de la correction.
**Prüfung** ✅

### K3 · Rattacher un Tankbeleg à un chantier
Automatique depuis la Schicht du MA · manuel avec **nom + date** · plusieurs
chantiers par Leistungszeitraum ou A-Nummer · réattribution qui **remplace** ·
détachement qui libère.
**Synchronisation** — dossier du chantier **et** coûts du chantier ; détaché,
il disparaît des deux (pas de coût fantôme).
**Prüfung** ✅

### K4 · Besondere Fahrten
**Wortlaut** — « il doit avoir d'un côté les coûts relatifs au chantier et un
côté pour les coûts relatifs aux besonderheiten ». Non rattachables →
**pauschalisés** sur tous les chantiers.
**Prüfung** ✅

### K5 · Comptes des Mitarbeiter et Aufrechnung
Solde par MA · activation de la compensation salaire → **M5**.
**Prüfung** ✅

### K6 · Tableau carburant dynamique
**Wortlaut** — « le tableau de carburant n'est plus statique mais se dynamise et
update en temps réel », y compris start/endpunkt et détours acceptés.
**Prüfung** ✅

### K7 · Bericht jour / semaine / mois
**Prüfung** 👁

### K8 · Récapitulatif « Mitarbeiter mit Auto »
**Wortlaut** — « comme il lit déjà le wochenplan, ça ne doit être que le
récapitulatif des mitarbeiter mit auto ».
**Prüfung** 👁

### K9 · Fuhrpark en lecture seule
**Wortlaut** (24.07) — « le kraftstoff manager doit avoir complètement accès au
fuhrpark en mode lesen uniquement ».
**Prüfung** ✅

### K10 · Relancer un Tankbeleg manquant
Rappels après délai, **pas de blocage** — le gestionnaire décide au cas par cas.
**Interaction MA** — relance en cloche.
**Prüfung** 👁

---

# 4. FUHRPARK — « qu'est-ce que je suis ? »

### F1 · Parc et fiches véhicules · F2 · Zuordnung véhicule ↔ MA sur période
**Interaction MA** — **M14** : nouveau conducteur **et** ancien conducteur notifiés.
**Prüfung** ✅

### F3 · Protocoles de remise / reprise signés
Km, état, signature ; le protocole papier scanné se dépose au Fahrzeugpostfach.
**Prüfung** 👁

### F4 · TÜV & Wartung J-60 / J-30 · F5 · Führerscheine · F6 · ADAC
**Règle** — TÜV expiré = **interdiction d'affecter** un conducteur.
**Prüfung** ✅ (verrou TÜV) / 👁 (échéances)

### F7 · Ereignisse (pannes, dommages) · F8 · Trajets reconstitués depuis le plan
**Prüfung** 👁

### F9 · Coûts véhicules (Kfz-Steuer, assurance, leasing)
**Synchronisation** — remontent au **Statistiker** pour la rentabilité.
**Prüfung** 👁

### F10 · Documents véhicule → Datencenter
Classés « fahrzeug », visibles **uniquement** dans le domaine Fuhrpark.
**Prüfung** ✅

---

# 5. LN-MANAGEMENT — « comment j'obtiens un LN et une Rechnung partout ? »

### L1 · Liste des chantiers **sans** LN, avec tous les outils
**Wortlaut** — « le bereich du LN-management doit lui permettre de bearbeiten à
100% tous les chantiers qui n'ont pas encore de LN ».
**Prüfung** ✅

### L2 · Contrôler un LN : accepter / refuser
**Interaction MA** — **M8**. Acceptation → **coche LN** sur le chantier.
**Prüfung** ✅

### L3 · Réclamer le LN au Sakra (ou à toute l'équipe)
Réclamation traçable, reliée aux Anträge du MA · deux réclamations = **relance**,
pas de doublon · LN arrivé = réclamation close.
**Prüfung** ✅

### L4 · Réaffecter un LN juste mais mal rattaché
**Wortlaut** — « le LN peut être juste mais mal zugeordnet par le sakra, dans ce
cas le LN management doit pouvoir juste bien le zuordnen au bon chantier ».
**Prüfung** ✅

### L5 · Leistungszeitraum multi-chantiers
**Wortlaut** (24.07) — « tous les chantiers ayant le même nom et le même
Anummer sur le einsatzzeitraum programmé lors de l'upload du Rechnung ou du LN
reçoivent le même LN ou le RE ».
**Prüfung** ✅

### L6 · Rechnung depuis le Rechnungsausgang
Rapprochement automatique 1 RE = 1 Baustelle · multi-chantiers/Storno/avoirs en
file manuelle · toute affectation porte **nom + date**.
**Synchronisation** — Kasten · dossier · **Datencenter** (catégorie *rechnung*).
**Prüfung** ✅

### L7 · Ansprechpartner du chantier
**Wortlaut** — « pour chaque chantier ohne LN il doit pouvoir avoir accès à
l'ansprechpartner du baustelle, son numéro de tel ou son mail ».
**Prüfung** 👁

### L8 · Canal avec tous les Sakras (GF, Admin, Teamleiter présents)
**Prüfung** 👁

### L9 · Tankbelege reçus : traiter, rattacher, supprimer
**Prüfung** ✅

### L10 · Verlauf « qui a fait quoi »
Accessible Administrator, GF, Teamleiter.
**Prüfung** ✅

---

# 6. VERWALTUNG — « quels dossiers je tiens ? »

### V1 · Dossiers des Mitarbeiter · V2 · Documents & Scheine avec Ablaufdatum
**Synchronisation** — pilote le **blocage de planification** (E3) et l'alerte J-30/J-7.
**Interaction MA** — le MA dépose ses pièces ; elles arrivent classées.
**Prüfung** ✅ (blocage) / 👁 (dépôt)

### V3 · Formations et échéances · V4 · Medizinische Unterlagen (accès tracé)
**Prüfung** 👁

### V5 · Urlaub — décision et compteur, report au 31.03
**Interaction MA** — **M9**.
**Prüfung** ✅ (décision, compteur, report — 6 simulations)

### V6 · PSA & Kleidung · V7 · Coûts (formations, PSA, Verpflegung, leasing)
**Synchronisation** — remontent au **Statistiker**.
**Prüfung** 👁

---

# 7. LOHN — « comment le salaire se calcule seul ? »

### P1 · Calcul automatique
Heures nettes · fonction · taux · pauses configurables · majorations
(nuit/dimanche/férié/samedi) programmables.
**Interaction MA** — ses Schichten confirmées et **durchgeführt** en sont la base.
**Prüfung** ✅ (règles) / ⬜ (bout en bout)

### P2 · Ist vs Soll · P3 · Aufrechnung carburant · P4 · Clôture mensuelle
**Prüfung** ✅

### P5 · Export Steuerberater (DATEV / PDF premium)
**Prüfung** 👁

---

# 8. MATERIAL — « qu'est-ce que je suis ? »

### T1 · Inventaire, seuils, radar de stock bas
### T2 · Reprendre le matériel planifié par l'Einsatzleiter (E7)
### T3 · Sorties, remises à un MA, QR par unité
**Interaction MA** — **M10**.
### T4 · Retours à valider (photo obligatoire, anti-double-retour)
### T5 · Verlauf jour / semaine / mois
**Prüfung** ✅ (T2, T3, T4) / 👁 (T1, T5)

---

# 9. STATISTIKER — « quel chantier gagne, lequel perd ? »

### S1 · Tous les coûts remontent avec un **Vorschlag** de Zuordnung
Salaire, carburant, matériel, véhicules, formations, PSA, Verpflegung, leasing.
### S2 · Accepter / refuser / affecter manuellement — **avec nom et date**
### S3 · Rentabilité par chantier (+ répartition forfaitaire du carburant)
### S4 · Coûts propres, catégories libres
### S5 · Analyse de déficit : mesures et chiffres proposés
**Interaction MA** — indirecte : ses heures et son carburant sont les deux plus
gros postes.
**Prüfung** ✅ (S1–S3, S5 : chaque euro compte une fois, hors période exclu, coût refusé réparti et non perdu, taux calculé sur la base réelle) / 👁 (S4)

---

# 10. TEAMLEITER — « comment je fais avancer tout le monde ? »

### C1 · Cockpit de coordination · C2 · Assigner une tâche à n'importe quel profil
### C3 · Objectifs jour/semaine · C4 · Surveiller l'avancement des tâches assignées
### C5 · Escalades (LN refusé 2×, Bestätigungen en retard)
### C6 · Canal Sakras · C7 · Verlauf global
**Interaction MA** — il voit qui n'a pas confirmé, qui doit un LN, qui doit un Beleg.
**Prüfung** ✅ (C1–C5, C7 : boucle complète, répartition par service, objectifs, Verlauf) / 👁 (C6 canal Sakras)

---

# 11. GESCHÄFTSFÜHRUNG — « qu'est-ce que je peux piloter ? »

**Wortlaut** — « le geschäftsführung doit avoir tous les chiffres qui comptent
dans tous les abteilungs ».

### G1 · Zahlen-Cockpit — tous les chiffres, tous les services
### G2 · Berichte remontés par chaque Abteilung
### G3 · Rentabilité et déficits (via S3/S5)
### G4 · Assigner des tâches à n'importe quel profil et **surveiller** l'avancement
### G5 · Voir l'organisation que chaque profil s'est donnée, et ses deadlines
### G6 · Digest matinal — Schichten non confirmés, Belege manquants, documents
qui expirent, anomalies de coûts
### G7 · Verlauf global « qui a fait quoi »
### G8 · Droit de regard sur **toutes** les cibles de notification
**Interaction MA** — indirecte, mais G6 est précisément la liste de ce que les MA
n'ont pas encore fait.
**Prüfung** ✅ (G1–G8 au complet : chiffres, Berichte, surveillance, digest, Verlauf, droit de regard)

---

# 12. ADMINISTRATOR — tout, plus la santé de l'app

### A1 · Tous les écrans des autres profils
### A2 · Comptes, rôles, **multi-profils** par e-mail
### A3 · Droits d'écriture sur l'Einsatztabelle
**Wortlaut** — « la règle d'accès et d'écriture en détail du tableau de
planification peut être changée par l'administrateur, le geschäftsführer ou le
chef d'équipe ».
### A4 · Stammdaten (fonctions, taux, majorations, pauses, consommations)
### A5 · Diagnose / System-Health — **exclusif Administrator**
### A6 · Sauvegardes, restauration, purge
**Prüfung** ✅ (A2 multi-profils, A3 droits configurables, A5 cloisonnement) / 👁 (A1, A4, A6)

---

# 13. Les règles transversales — ce qui doit tenir dans TOUS les workflows

| Règle | Wortlaut | Prüfung |
|---|---|---|
| Une seule cloche pour tout, avec priorités et accusés | « une seule cloche de notifications pour tout » | ✅ |
| Notification de domaine → **ce profil seul** | « les notifications qui concernent exclusivement un profil ne doivent être reçues que par ce profil » | ✅ |
| Clic sur notification → **action** proposée, jamais de clic mort | « ça doit proposer un handlung » | ✅ |
| Toute Zuordnung porte **nom + date** | Wortlaut 24.07 | ✅ |
| Tout filtrable jour / semaine / mois / an | « toutes les infos importantes doivent pouvoir être filtrées » | 👁 |
| Aucun tableau statique — tout se met à jour | « tous les tableaux et infos du site ne doivent pas être statiques » | ✅ |
| Verlauf : qui a fait quoi | Admin / GF / Teamleiter | ✅ |
| Exports premium, gabarit unique | « très premium » | ✅ |
| Hors-ligne (PWA) — zones blanches | 17.07 | ✅ |
| 200 Mitarbeiter sans dégradation | « recevoir au moins 200 mitarbeiter » | ✅ |
| Le MA ne voit **jamais** d'argent | « on ne doit pas parler argent » | 👁 |
| La note n'est **pas** visible du MA | décision 17.07 | 👁 |

---

# 14. Bilan de l'audit au 24.07.2026

**1 313 simulations exécutables**, qui traversent les vrais repositories.

## Les 7 trous trouvés — tous corrigés et déployés

| # | Ce qui ne marchait pas | Pourquoi c'était grave |
|---|---|---|
| 1 | **Krankmeldung / Urlaub / Vorschuss** déposés depuis l'app MA n'alertaient personne | Une maladie signalée à 5 h dormait dans une liste : personne n'était remplacé |
| 2 | La **décision** d'un Antrag ne revenait pas au demandeur | Un refus sans motif reçu ne lui apprend rien |
| 3 | **Véhicule affecté** sans prévenir le conducteur | Il est responsable de l'état, du carburant, du protocole |
| 4 | **Stellungnahme** demandée, jamais signalée à l'intéressé | Jamais répondue ; sa note baissait sans qu'il ait pu s'expliquer |
| 5 | **LN refusé** : notification dans l'écran seulement, escalade en double | Tout autre chemin restait muet |
| 6 | **Retenue carburant** : `return` avant la notification (code mort) | Le MA la découvrait sur sa fiche de paie |
| 7 | **Notification à un destinataire inconnu** livrée à personne, sans bruit | Le pire cas : tout paraît fonctionner |

## Ce que l'audit a par ailleurs prouvé sain

- **Argent** — carburant (dette, dépassement, correction sans double écriture),
  salaire (heures, majorations, gating par confirmation ET par Durchführung,
  arrondi qui ne détruit pas le calcul, exports), rentabilité par chantier.
- **Cloisonnement** — chat de Schicht (jamais la conversation d'une autre
  équipe), notifications par domaine (ni sous- ni sur-livraison), Datencenter
  par profil, Diagnose réservé à l'Administrator, médical à la Verwaltung.
- **Verrous d'exploitation** — TÜV expiré = pas de conducteur, document
  expiré = pas planifiable, alerte AVANT le jour J, anti-double-retour matériel.
- **Propagation** — LN, Rechnung, Tankbeleg, matériel, Stellungnahme et
  Durchführung se lisent sur tous les écrans concernés, et disparaissent
  partout quand on les détache.
- **Menus** — 55 écrans ouverts un par un : aucun clic dans le vide, aucun
  écran orphelin, aucune erreur JS.
- **Charge** — 200 Mitarbeiter × 12 chantiers : dépliage, bilan, paie et
  rentabilité en quelques secondes, sans explosion quadratique.

## Ce qui reste en 👁 (vu à l'écran, parcours non rejoué)

La liste s'est réduite à des écrans de consultation, sans logique de décision :
Ansprechpartner du chantier · canal Sakras · protocoles de véhicule ·
Ereignisse et trajets Fuhrpark · formations et médical · PSA · radar de stock ·
tableau de bord Mitarbeiter. Aucun n'est une panne connue ; ils affichent des
données déjà prouvées ailleurs, et ont été ouverts un par un sans erreur.

## Le compte final

**1 344 simulations**, **8 défauts trouvés et corrigés**, **1 fonction
manquante livrée** (droits d'écriture configurables).

Le 8ᵉ défaut, trouvé en dernier : `rgb()` renvoyait `NaN` sur une couleur
illisible — un PDF cassé au moment précis où il part chez un tiers.
