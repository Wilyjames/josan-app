---
name: refonte-v2-anforderungen
description: "Refonte profonde front+back (juillet 2026) — Kraftstoff-Anfragen dynamiques, notifications/Schicht-Bestätigung, chat repensé, profils Fuhrpark + admin, matériel, notation Mitarbeiter"
metadata: 
  node_type: memory
  type: project
  originSessionId: 808717cc-176c-4494-a6b9-0982dc2e6c79
---

# Refonte profonde Josan-App — exigences dictées le 16.07.2026 (EN COURS de dictée, suite à venir)

Refonte front-end + back-end. Principe général : **plus aucun tableau statique** — tout s'update en temps réel selon les événements. Lié à [[kasten-redesign-plan]].

## 1. Kraftstoff-Anfrage (côté Mitarbeiter)
- Menu dédié aux demandes de carburant.
- Il choisit : le Schicht concerné, son adresse de départ, ses Umwege (avec explication pour chacun), tous ses Endpunkte, aller-retour.
- Choix entre 2 types de véhicule : **Auto ou Bus** — la consommation du Bus doit être **programmable** (configurable).
- Il doit **signaler quelle voiture** (du Fuhrpark) il utilise.
- Upload de document possible sur l'Anfrage.
- Anfragen possibles **hors Schicht** = Besonderheiten (ex. carburant pour récupérer du matériel au chantier, causes particulières).

## 2. Profil « Kraftstoff » (gestionnaire carburant — renommer le profil ainsi, concept repensé à zéro)
- Reçoit les Anfragen → **accepter ou refuser**.
- Acceptation → le tableau Kraftstoff s'update complètement + les Kosten s'actualisent en temps réel.
- Deux volets de coûts : **coûts relatifs aux chantiers** vs **coûts relatifs aux Besonderheiten**.
- **Bericht par jour / semaine / mois**.
- Accès à l'Einsatzplanung en **lecture seule**.

## 3. Notifications & Schicht-Bestätigung (Mitarbeiter ↔ Einsatzplaner)
- Proposition de Schicht → notification au Mitarbeiter.
- Dès qu'on entre le nom d'une personne dans l'Einsatzplanung pour un jour, ou kurzfristige Änderung / changement de planification → **notification automatique** pour qu'elle accepte ou refuse.
- Le Mitarbeiter peut accepter **tout** le programme de la semaine, ou **einzeln** (accepter 1 jour, refuser 1 autre).
- Schicht **non bestätigt** → nom du Mitarbeiter en **rouge** dans le Wochenplanung + ses heures **non berücksichtigt**.
- L'Einsatzplaner reçoit notification + **rappels** listant qui n'a pas bestätigt.
- Schicht storniert / Ausfallschicht / Ausfallschicht bezahlt / nicht bezahlt → le Mitarbeiter reçoit une notification disant simplement « Baustelle storniert ».

## 4. Chat repensé (à zéro)
- Système actuel trop simpliste — repenser et optimiser, avec notifications.
- **Chat par Schicht** : le Mitarbeiter choisit un Schicht dans lequel il est planifié et chatte uniquement avec les gens de ce Schicht.
- **Ajout 17.07.2026 (verbatim au Wortlaut)** : le Mitarbeiter doit pouvoir envoyer un **message groupé aux gens de son Schicht du jour**, ou **les écrire en privé** (messages directs entre collègues du même Schicht).

## 5. Anfragen & documents (concept à repenser à zéro)
- **Toutes** les Anfragen permettent l'upload de document.
- Réception des documents dans l'app repensée — tous ceux du **Dispo** reçoivent les Anfragen.
- Concept global à refaire, « optimal et au top ».

## 6. Nouveau profil « Fuhrpark »
- Observe les déplacements de toutes les voitures (tracé suivi au moins via l'Einsatzplanung).
- Accès Einsatzplanung en lecture, mais peut **spécifier les voitures** que les Mitarbeiter utilisent.
- Cockpit : liste de toutes les voitures de l'entreprise, **zuordnen** chaque voiture à un Mitarbeiter.
- Gère l'état, les pannes, la **documentation des Ereignisse** particuliers, le suivi **TÜV**, etc.
- Je peux proposer des concepts supplémentaires pour le Fuhrpark.

## 7. Nouveau profil administratif (nom à proposer par moi — ex. « Verwaltung »)
- Suit les **dépenses liées aux voitures** : Kfz-Steuer, Versicherung, etc.
- Gère la **partie administrative de chaque Mitarbeiter** : Scheine, Prüfungsscheine selon la fonction (Prüfungsleistung, medizinische Unterlagen, etc.).
- Gère la **formation** des Mitarbeiter + saisit les **Ablaufdaten**.
- Un Mitarbeiter avec un document **Voraussetzung expiré n'est pas planifiable** — le système notifie l'Einsatzplaner et exige la mise à jour du document d'abord.

## 8. Transversal — tous les profils
- Tous les profils ont la **vue du Planung général** + les **statistiques**.

## 9. Einsatzleiter — Baustellenkasten (oubli à corriger)
- **Suivi du matériel** : entrer le matériel pour chaque Schicht + statut/localisation, conformément au fichier Excel fourni par le propriétaire.
- **Précision du 17.07.2026 : c'est l'Einsatzleiter qui planifie le matériel en première mesure** — il programme le matériel dans l'Einsatz-Tabelle (mosaïque) et dit quel matériel est planifié pour le chantier. Le **Materialwirtschaft** ajoute ensuite les **statuts** et s'occupe du matériel planifié par l'Einsatzleiter selon le chantier.

## 10. Einsatzplaner — aides à la planification
- Voir le **nombre d'heures déjà travaillées** par Mitarbeiter avant de planifier (ne pas trop belasten).
- **Notation des Mitarbeiter** : chaque Mitarbeiter a une note basée sur ses performances.
- Ressortir les chantiers où il y a eu une **Stellungnahme** à écrire + le(s) Mitarbeiter à l'origine de la faute (impacte la note).

---

# Partie 2 — dictée du 17.07.2026

## 11. Transversal (renforce le principe général)
- **Design premium** : le site doit être aussi professionnel et beau qu'un site très moderne et professionnel (exigé le 17.07.2026).
- **Chaque info importante** de l'app : aperçu **pro Tag / pro Woche / pro Monat** (et filtrable aussi **par an**).
- **Tous les exports** retravaillés de façon **très premium** — le propriétaire n'est pas satisfait du rendu actuel.
- **Verlauf global (audit trail)** : savoir qui a fait quoi dans l'app — accessible par Administrator, Geschäftsführung, chef d'équipe.
- **Scalabilité : au moins 200 Mitarbeiter** (cache, mémoire, perfs).
- Tous les Anfragen (peu importe le type) ont un **impact sur les données** : suivi du Anfrage, le Bearbeiter documente de quoi il s'agit à l'acceptation, les nouvelles données updatent dynamiquement toute l'app.

## 12. Rechnung + LN par Baustelle (objectif central)
- Chaque Baustelle doit avoir **1 Rechnung attribué + 1 LN (Leistungsnachweis) attribué**.
- Le **Rechnung est détecté automatiquement** dans le tableau Ausgangsrechnung, mais **soumis à approbation du LN-Manager**.
- Quand le LN-Manager **accepte** le LN associé à un Schicht précis → le LN **se coche** sur ce chantier.

## 13. Konto Mitarbeiter — nouveau Bereich « Leistungsnachweis »
- À chaque Schicht, le LN est **demandé au Sakra** dans son profil.
- LN envoyé → le LN-Bearbeiter le prüft ; il peut **rejeter avec une note** expliquant pourquoi → le Mitarbeiter est **sommé de corriger et re-envoyer**.

## 14. LN-Management — refonte complète (actuellement très superficiel)
- Doit permettre de bearbeiten à **100 % tous les chantiers sans LN**, avec tous les outils nécessaires ; objectif : chaque chantier a un **LN + RE zugeordnet**.
- Pour chaque chantier ohne LN : **écrire au Sakra** de ce chantier directement.
- Accès à **toute la ligne Ansprechpartner** du Baustelle (nom, téléphone, mail).
- LN juste mais **mal zugeordnet** par le Sakra → le LN-Management peut le **re-zuordnen** au bon chantier.
- Reçoit aussi les **Tankbelege** : doit pouvoir bien bearbeiten les fichiers reçus et les **löschen**.
- **Canal de communication groupe avec tous les Sakras** de l'entreprise — la Chefin, l'Administrator et le chef d'équipe y sont présents et peuvent interagir.

## 15. Tankbeleg par transaction carburant
- **Chaque transaction acceptée doit avoir son Tankbeleg.**
- Flux : le gestionnaire Kraftstoff met la **somme envoyée** au Mitarbeiter (après calcul automatique du chemin + Umwege) → le Mitarbeiter **upload le Tankbeleg** du trajet en entrant la somme du Beleg.
- Si somme du Beleg **< montant envoyé** : la différence est **ajoutée à son compte et réclamée**, défalquée de sa prochaine demande de carburant **si** le gestionnaire a **freigeschaltet** cette fonction.
- Le tableau **propose un montant**, le gestionnaire **fixe/freigibt** le montant final → les deux montants (proposé vs freigegeben) doivent être visibles.
- Montants **überwacht** par Geschäftsführung, chef d'équipe et Statistiker.
- Le Mitarbeiter demandeur et celui qui freischaltet doivent pouvoir **discuter en temps réel** (chat live sur la transaction).

## 16. Chat / messagerie / appels — refonte totale
- Chats **en temps réel**, destinataires bien précisés, centre de messages refondé.
- **Appels dans l'app** dans la mesure du possible (pas seulement le chat).

## 17. Todo / organisation des tâches (tous les profils Dispo)
- Chaque profil du Dispo a un **coin d'organisation de ses tâches jour après jour**.
- **L'app propose elle-même** les tâches à fermer (pour que toutes les infos soient à jour) ; le profil fixe ses **deadlines** et son organisation, avec un **calendrier**.
- Tout est **visible par la Chefin**.
- L'Administrator, le Geschäftsführung ou le **chef d'équipe (profil à créer)** peuvent : voir les plannings des profils, **assigner des tâches** (selon signalements de l'app ou à leur gré) → apparaissent dans la todo du profil visé, qui y répond et s'organise selon la deadline.
- La Chefin / le chef de groupe reçoit en réponse l'organisation correspondante et **überwacht** l'avancée de toutes les tâches demandées.

## 18. Profils Geschäftsführung / chef d'équipe / Administrator — refonte profonde selon leur fonction
- **Geschäftsführung** : tous les chiffres qui comptent dans tous les Abteilungen.
- **Chef d'équipe** : planifier tous les profils, partager les tâches, überwachen que tout avance.

## 19. Einsatzplaner / Einsatzleiter — compléments
- **Suivi Stellungnahme par Baustelle** : quand il planifie un chantier avec Stellungnahme, l'app le lui **rappelle** pour qu'il fasse attention.
- **Retour WhatsApp** : même quand le planning part sur WhatsApp, on doit pouvoir enregistrer le retour (ce qui est accepté/refusé) → mais **avant l'update du tableau, l'Einsatzleiter prüft et valide** (pas de conflit entre info app et info WhatsApp) ; ensuite le tableau s'update entsprechend.
- **Statuts Mitarbeiter sur un Schicht : bestätigen / ablehnen / pendeln (= en attente de décision, confirmé le 17.07.2026)** — l'Einsatzleiter est notifié à chaque changement. Rouge tant que non bestätigt (heures non comptées) → **vert dès bestätigt**.
- Si l'Einsatzplaner programme un Mitarbeiter **non disponible** (cf. Bereich Presence) : nom en **rouge** jusqu'à confirmation de présence + une **petite documentation du Fall** chez l'Einsatzleiter, visible par Admin, Geschäftsführung, chef d'équipe.

## 20. Profil Controlling → renommer « Statistiker »
- Tous les Kosten de l'app qui se réfèrent aux chantiers **remontent automatiquement avec un Vorschlag de Zuordnung** ; le Statistiker **prüft** : accepte le Vorschlag ou refuse et **zuordnet manuellement**.
- Il calcule en profondeur les Kosten des autres Abteilungen : **carburant, Steuern, Ausbildung, PSA & Kleidung, Verpflegung, Leasing auto**, etc. — aussi einstellbar manuellement + autres Kosten qu'il identifie lui-même.
- Il a **tous les Kosten par chantier (Lohn inclus)** → la **rentabilité par chantier se calcule toute seule** (plus/minus).
- Chantier déficitaire → il l'analyse ; **l'app lui fournit mesures et chiffres** pour treffen l'Entscheidung.
- Suivi aussi des **Kosten besonders du carburant par jour** — tableau qui s'update selon les Anfragen faits. Visible chez : **Statistiker + Kraftstoff**, avec **droit de regard** pour Geschäftsführung, chef d'équipe et Administrator (précisé le 17.07.2026).

## 21. Droits d'écriture granulaires sur l'Einsatzplanung
- **Chaque profil** a accès au tableau Einsatzplanung + toutes les statistiques (lecture).
- Écriture par domaine (règle standard) : **Materialwirtschaft** ne modifie que le matériel ; **LN-Manager** ne peut que cocher LN/RE ; **Kraftstoff** ne peut modifier que « Mitarbeiter mit Auto ».
- La règle détaillée d'accès/écriture peut être **modifiée par l'Administrator, le Geschäftsführer ou le chef d'équipe**.

## 22. Materialwirtschaft — réaménagement
- **Bestand & Radar** mieux programmés.
- **Verlauf par jour / semaine / mois**.

## 23. Profil Mitarbeiter — dashboard & presence
- **Enlever l'option Geld**, la **remplacer par un menu qui récapitule le Verlauf de travail** du Mitarbeiter ; dashboard du haut = **Netto-Arbeitsstunden** + Verlauf par jour/semaine/mois. **On ne parle ni d'argent ni de Brutto-Geld.** (précisé le 17.07.2026)
- Notification quand un Schicht planifié **n'a plus lieu**.
- Nouveau **Bereich Presence** : signaler sa disponibilité — Schulung, Urlaub, weg, etc.
- Le **suivi Urlaub** de chaque Mitarbeiter est **géré depuis le profil administratif** et c'est cela qui s'affiche dans le profil du Mitarbeiter.

## 24. Profil Lohn — optimisation
- Toutes les bases pour un **calcul des Löhne automatique** ; conditions bien **einstellbar**, paramétrage complet.
- **Export du Verlauf** du Mitarbeiter par jour/semaine/mois : fichier **aux normes pour le Steuerberater**, très bien formaté, professionnel.

## 25. Gestion des fichiers uploadés — repensée
- Tous les profils Disposition **reçoivent tout, mais classé**.
- **Suivi de chaque fichier uploadé** ; une fois bearbeitet → **archiver ou löschen**.
- La procédure de réception des Anfragen des Mitarbeiter : optimisée et repensée.

## Statut
- 16.07.2026 : le propriétaire dicte les exigences, a demandé de **tout enregistrer sans rien implémenter**.
- 17.07.2026 : Partie 2 enregistrée. Toujours **rien implémenter** tant que la dictée n'est pas déclarée terminée.
