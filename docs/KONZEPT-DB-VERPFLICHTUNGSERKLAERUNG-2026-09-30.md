# KONZEPT — Répondre aux exigences de la Deutsche Bahn AG (Vergabesperre) avec le Cockpit

Lettre de la DB AG du 29.09.2026 (Entscheiderkreis Vergabesperre, FEG 1, « Prüfung einer Vergabesperre gegen Josan GmbH », réponse à notre courrier du 16.09.2026). Verdict provisoire : les mesures de Selbstreinigung (§ 125 GWB) sont saluées mais « reichen derzeit noch nicht aus ». La procédure ne sera suspendue qu'après une **déclaration écrite, contraignante, permanente et sans réserve**, attendue **au plus tard le 13.10.2026**, par laquelle Josan s'engage à appliquer les principes, processus et contrôles de son système de management de la qualité et à pouvoir **« jederzeit nachvollziehbar belegen »** leur application. La DB se réserve de reprendre la procédure si les engagements ne sont pas tenus, si les mesures se révèlent insuffisantes, ou si de nouveaux faits apparaissent.

Ce concept répond à la question de le propriétaire : dans quelle mesure l'app couvre et répond à chacun de ces points, et quelles réformes sont nécessaires. Il est honnête : « couvert » veut dire qu'une porte, un écran ou un banc le prouve aujourd'hui sur la tête déployée (e21fc26c, 30.09) ; « partiel » veut dire que l'app le fait en partie ; « manquant » veut dire qu'il faut le construire. La lettre elle-même reste hors du dépôt (données de l'entreprise) ; ce concept ne cite que ses exigences.

## 0. Ce que la DB exige, point par point

Cinq engagements (Verpflichtungen) : V1 respecter durablement toutes les exigences légales, administratives, contractuelles et de sécurité ; V2 respecter l'Arbeitszeitgesetz, l'Arbeitsschutzgesetz, l'Arbeitssicherheitsgesetz, les prescriptions DGUV et les autres règlements applicables ; V3 remplir toutes les obligations fiscales, sociales et de droit du travail ; V4 n'engager que des collaborateurs aptes, qualifiés, instruits et autorisés pour l'activité ; V5 s'assurer en continu de l'aptitude physique, professionnelle et sécuritaire des collaborateurs engagés.

Douze mesures (Maßnahmen) dont l'application doit pouvoir être prouvée à tout moment : M1 documenter toutes les prestations de façon complète, véridique, traçable et vérifiable ; M2 ne facturer que les prestations conformes au contrat ; M3 conserver tous les justificatifs de prestation et de facturation de façon complète, exacte et « revisionssicher » ; M4 appliquer intégralement les processus de documentation, de libération (Freigabe) et de contrôle prévus par le QMS ; M5 identifier et évaluer régulièrement les risques et fixer des mesures correctives et préventives ; M6 examiner sans délai les non-conformités, infractions et écarts, en analyser les causes et engager des mesures correctives ; M7 vérifier et documenter l'efficacité des mesures engagées ; M8 mener des audits internes réguliers, des revues de direction (Managementbewertungen) et des contrôles d'efficacité ; M9 fixer clairement les responsabilités et les pouvoirs, et en surveiller le respect ; M10 coopérer de façon ouverte et véridique avec les donneurs d'ordre, les auditeurs et les autres instances de contrôle ; M11 présenter sur demande toutes les informations, justificatifs et documentations relatifs aux prestations ; M12 éclaircir sans délai les infractions constatées (loi, contrat, règles internes) et prendre des mesures organisationnelles pour les empêcher à l'avenir.

Trois règles de plus : toute infraction à ces engagements est traitée comme une **Nichtkonformität** au sens du QMS (documentation complète, évaluation, analyse des causes, mesures correctives, contrôle d'efficacité traçable) ; Josan **informe la DB sans délai** de toute connaissance d'infraction essentielle (compliance, facturation, temps de travail, sécurité au travail, autre règle) et coopère à son éclaircissement ; la DB peut reprendre la procédure à tout moment.

## 1. Le principe qui commande tout : « jederzeit nachvollziehbar belegen »

Une déclaration est une promesse ; la DB attend la preuve, à tout moment. Le Cockpit est la machine à preuve de la maison : tout ce qui est planifié, fait, contrôlé, corrigé, signé y est, avec qui, quand, pourquoi (le Verlauf), et s'exporte. Là où l'app ne peut pas encore prouver un point, il faut la réformer ; là où le point n'est pas de l'app (une nomination, un audit humain, une formation), il faut l'organiser et le documenter dans l'app. Les réformes ci-dessous ne changent pas la règle de la maison : l'app propose, prévient, refuse en nommant le motif ; l'humain décide ; rien n'est inventé.

## 2. Point par point : ce que l'app tient, ce qui manque, la réforme

### V1 · Exigences légales, administratives, contractuelles, de sécurité

Couvert en partie : le contrat du Kunde décide du gabarit du Leistungsnachweis et des Rollencodes (257, Kunden-Stammdaten) ; la Sicherungsplanung, l'Einweisung et les Hinweise de sécurité vivent dans le Schicht-Detail ; la Baustellenkontrolle (formulaire QM JOS-QM-FB-IBK-001, version 2.0 du 01.06.2026, QM-Freigabe vérifiée) contrôle la mise en œuvre sur place ; la matrice des droits et la garde des portes (torwache) refusent ce qu'un profil ne peut pas faire.

> **NOTE DATÉE DU 01.10.2026 (fenêtre 5, mission G1), sur « version 2.0 du 01.06.2026 ».** La ligne ci-dessus n'est pas fausse, elle est incomplète, et c'est précisément pour cela qu'elle est notée : elle se recopie toute seule dans un courrier, et celui qui la recopiera affirmera une version unique que le document lui-même contredit.
>
> Le formulaire JOS-QM-FB-IBK-001 porte DEUX versions. Son nom de fichier dit V3.1 ; son en-tête et son pied, sur les deux pages, disent version 2.0 au 01.06.2026. Ce n'est pas une supposition : `KONTROLLE_VERSIONSKONFLIKT` (`src/lib/kontrolle.js`) porte cette mesure, lue dans le gabarit par pdfjs le 28.09.2026, avec la source du relevé.
>
> Ce que l'app en fait, et qui est l'argument plutôt que l'aveu : la maison suit la version 2.0 par une clause datée ; tant qu'aucune QM-Freigabe ne nomme cette version, le sous-titre du bogen porte « 2.0 (intern, QM-Freigabe offen) », car une version non confirmée ne se présente pas comme confirmée ; et l'export OFFICIEL est refusé sans libération comme avec une libération d'une autre version, le refus nommant l'attendue et la reçue. Le brouillon, l'aperçu et l'impression restent permis.
>
> Pour un courrier : citer le formulaire par son NUMÉRO et sans version, ou bien citer les deux versions avec la mesure et la clause qui les encadre. Jamais la seule version 2.0 comme si elle était unique. Le projet de déclaration `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md` porte le paragraphe complet, et la question de l'y laisser ou non est la première décision de sa section 7.
>
> Et l'observation générale, qui vaut pour TOUS les concepts et pas pour celui-ci seulement : un concept résume, et son résumé est plus net que la réalité. C'est la deuxième fois le même jour, après la moyenne du § 3 ArbZG. Avant d'écrire une ligne de concept dans un document qui engage la maison, la mesurer dans le code.

Manquant : les exigences elles-mêmes ne sont écrites nulle part dans l'app comme un registre. **R1 · Regelwerk-Register** : un registre des exigences par Kunde et par type de prestation (clauses de contrat, règles DB, DGUV, lois), chaque point de contrôle de la Kontrolle et de la Checkliste citant l'exigence qu'il vérifie, et chaque exigence sachant quels contrôles la couvrent. C'est ce qui permet de dire à un auditeur « voici la règle, voici le contrôle, voici la preuve ».

### V2 · ArbZG, ArbSchG, ASiG, DGUV

Partiel : le plan avertit (« ⚠ ArbZG » : plus de 10 h le même jour, moins de 11 h de repos ; Pausenregel de la maison) mais n'empêche pas ; la Zeiterfassung (update 17, clause 226) tient le constat des heures réelles à côté du plan ; les quatorze Unterweisungen existent avec leur échéance (Unterweisung-Stand) ; les rappels PSA et sécurité par fonction viennent des Stammdaten.

**R2 · L'ArbZG devient une porte, plus un avertissement.** Plus de 10 h par jour, moins de 11 h de repos, plus de 48 h en moyenne sur la période légale, et les règles du travail de nuit refusent la planification en nommant la règle ; une exception n'est possible que par la Geschäftsführung, avec le motif écrit et la base légale (§ 14 ArbZG), tracée au Verlauf ; le constat (Zeitbefund) qui dépasse la règle crée une non-conformité (R13). C'est l'engagement de la lettre P7 d'août (« arbeitszeitrechtliche Prüfung vor Disposition ») rendu mécanique.

> **NOTE DATÉE DU 01.10.2026 (fenêtre 5, mission G1).** Le paragraphe R2 ci-dessus reste tel qu'il a été écrit le 30.09, parce qu'il fait foi comme version 1 (Wortlaut 274). Mais son résumé de la loi est inexact, et la note le dit ici plutôt que de le corriger en silence, pour que la prochaine main voie comment l'erreur était arrivée.
>
> Ce que R2 résume : « plus de 48 h en moyenne sur la période légale ». Ce que le § 3 ArbZG dit : la durée du travail ne doit pas dépasser huit heures par jour ouvrable, et elle ne peut être portée jusqu'à dix heures QUE si, sur six mois civils ou sur vingt-quatre semaines, la moyenne de huit heures par jour ouvrable n'est pas dépassée. Le § 5 porte les onze heures de repos, le § 6 le travail de nuit avec sa propre moyenne et sa propre période, le § 14 les exceptions.
>
> Pourquoi la différence change la FORME du garde et pas seulement son libellé : dans le résumé, dix heures est une limite autonome, et un garde qui la reproduit autorise toute journée jusqu'à dix heures. Dans la loi, dix heures est une extension CONDITIONNÉE par une moyenne, de sorte qu'une journée de dix heures dont la moyenne de vingt-quatre semaines ne tient pas est déjà hors la loi. Un garde bâti sur le résumé laisserait donc passer une planification illégale sans un mot, et le défaut ne se verrait que devant un inspecteur.
>
> Deux conséquences portées ailleurs. La mission `missions/mission-g2-arbzg-tor.md` implémente la structure du texte de loi et non ce résumé, et elle interdit de reformuler une règle de droit sans le conseil juridique. Le projet de déclaration `docs/DB-VERPFLICHTUNGSERKLAERUNG-2026-10-13-ENTWURF.md` ne cite aucun chiffre de moyenne, pour rester vrai quelle que soit la période que le propriétaire retiendra : le choix entre vingt-quatre semaines et six mois civils appartient à l'employeur, et il est dans sa liste de décisions.

**R3 · Arbeitsschutz-Register** : par fonction, les Unterweisungen dues avec leur échéance et leur preuve (lecture ou signature dans l'app, comme les Anschläge) ; par type de Baustelle, la Gefährdungsbeurteilung et la Sicherungsplanung liées ; par personne, la PSA remise ; les fonctions de sécurité de la maison (Sicherheitsbeauftragter, Ersthelfer) nommées avec leurs dates. Une Unterweisung échue bloque la planification comme un document échu.

### V3 · Obligations fiscales, sociales, de droit du travail

Partiel : la paie a une seule vérité (E2), un barème lu à la date, l'export DATEV, le décompte réajusté avec motif et trois regards (E4), les Abwesenheiten et le compte d'heures ; la Personalakte porte les pièces.

**R4 · Pflichten-Kalender de l'employeur** : les échéances récurrentes (déclarations sociales, Lohnsteuer, Berufsgenossenschaft, Mindestlohn, contrôles d'équivalence des taux) avec responsable et preuve, dans la file unique de décision ; un contrôle automatique du salaire minimum et des majorations dans le Lohn (un taux sous le minimum est une non-conformité, pas un chiffre).

### V4 · Seuls des collaborateurs qualifiés, instruits et autorisés

Couvert en grande partie : les types de documents obligatoires par fonction avec leur régime de blocage (« nur_abgelaufen » ou « auch_fehlend »), le radar « Mitarbeiter nicht planbar » qui nomme la pièce manquante ou échue, le refus de planification motivé, la liste de tous les Mitarbeiter classés par fonction avec les fonctions confirmées par les Stammdaten (W7, clause 259), la cellule du plan qui propose d'abord les qualifiés, le statut de l'Einweisung par Schicht.

**R5 · Le régime « streng » en production et le registre complet.** Le blocage « auch_fehlend » est activé en production (aujourd'hui « nur_abgelaufen » par défaut) une fois le Qualifikationsregister saisi pour tous (BÜP, FIT, ELBA, Tauglichkeit) : c'est une tâche d'organisation que l'app rend visible (combien de personnes ont un dossier complet, lesquelles bloquent). **R6 · Freigabe vor Ersteinsatz** : les engagements d'août (deux semaines de Begleitschichten, quatre semaines d'Einarbeitung pour Helfer et Fahrer, vérification des pièces avant chaque Einweisung) deviennent un statut d'onboarding par personne ; tant qu'il n'est pas « freigegeben » par la personne responsable, la planification en solo est refusée.

### V5 · Aptitude physique, professionnelle et sécuritaire en continu

Partiel : les documents avec échéance (examens médicaux, certificats) et leur rappel ; la Notation avec la Schuldfrage (nommer n'est pas condamner, réversible).

**R7 · Eignungs-Cockpit par personne** : les dates d'aptitude (examens, renouvellements de formation), les incidents et leur suite (Notation, non-conformités), les Unterweisungen dues, en une carte par personne ; une échéance passée bloque, un renouvellement se planifie avant l'échéance (proactif : la file de décision le propose trente jours avant).

### M1 · Documentation complète, véridique, traçable, vérifiable

Couvert : le Leistungsnachweis est engendré du plan et du constat, ne va pas au client tant qu'il est « geplant », porte les noms « abgerechnet als », le matériel confirmé et son statut ; la Checkliste et la Kontrolle sont des documents versionnés, signés dans l'app ou sur papier ; le Verlauf enregistre chaque geste avec date, heure, acteur, avant, après, motif, pièces ; le PDF est mesuré avant d'être écrit et relu après.

**R8 · Vollständigkeits-Wächter par Schicht** : chaque Schicht passée est comptée par ce qui lui manque (LN absent après 48 h, heures non confirmées, matériel non confirmé, Einweisung sans statut, Kontrolle due non faite) ; le manque nourrit la file de décision et, passé un délai, une non-conformité. Rien n'est « complet » par défaut : c'est le constat qui le dit.

### M2 · Ne facturer que les prestations contractuelles

Partiel : le rapprochement Rechnung ↔ Baustelle (registre des factures, approbation par le LN-Manager, RechnungAbgleich de E3), les niveaux d'Erlös (facturé, encaissé, réalisé non facturé) de la Wirtschaft (E1), la Zuordnung Lexware.

**R9 · Rechnungs-Freigabe** : aucune facture ne se marque « freigegeben » sans un Leistungsnachweis accepté (signé dans l'app ou revenu sur papier) qui la couvre et sans concordance plan / constat / LN / facture ; un Nachtrag ne se facture qu'avec l'ordre écrit du client rangé au Datencenter. Le rapprochement ne « détecte » plus seulement : il refuse en nommant ce qui manque.

### M3 · Conservation complète, exacte et « revisionssicher »

Partiel, et c'est le point le plus faible : le Verlauf est un journal en clé-valeur (state:eventlog + archive), techniquement modifiable, avec un outil de remise à zéro ; la sauvegarde complète des deux mondes est en pause (clause 261) ; aucune durée de conservation n'est écrite.

**R10 · Revisionssicherheit** : un journal d'audit en table Supabase append-only (aucune mise à jour, aucune suppression par le client, chaîne de hachage d'une entrée à la suivante), les documents signés et leurs PDF conservés avec leur empreinte, des sauvegardes quotidiennes reprises (la pause de la clause 261 devient un risque au regard de M3) et une archive mensuelle exportée hors de l'app, une durée de conservation écrite (dix ans pour les pièces de facturation), l'outil de remise à zéro du Verlauf retiré de la production (ou réservé à la Geschäftsführung, avec motif obligatoire et sa propre trace).

### M4 · Processus de documentation, de libération et de contrôle du QMS

Partiel : les états et transitions des documents (Entwurf, zu ergänzen, gesendet, zurück erhalten, unterschrieben, archiviert), la QM-Freigabe de la Kontrolle, la matrice des droits et la garde des portes, le principe des quatre yeux sur le contrôle du LN.

**R11 · QM-Prozessregister dans l'app** : chaque processus du QMS (Planung, Einweisung, Nachweis, Kontrolle, Freigabe, Abrechnung, Nichtkonformität, Audit, Managementbewertung) écrit avec ses étapes, son responsable, ses preuves et les portes de l'app qui le tiennent ; imprimable comme manuel QM, lisible par le certificateur ISO 9001 (contrat du 01.07.2026). Ce que l'app fait déjà par ses portes devient visible comme processus, sans double vérité.

### M5 · Risques identifiés, évalués, mesures correctives et préventives

Partiel : les Befunde de la Wirtschaft (cause, effet, propriétaire, délai, avant/après), la file de décision et ses règles de prévention (D4), la Schuldfrage.

**R12 · Risikoregister** : par processus et par type de Baustelle, les risques avec leur évaluation (probabilité, gravité), les mesures préventives et correctives, le responsable, la date de revue ; nourri par les non-conformités (R13), les Mängel de la Kontrolle et les Befunde ; revu à chaque Managementbewertung (R14).

### M6 · M7 · Non-conformités : examen, causes, mesures, efficacité

Partiel et dispersé : les Mängel de la Kontrolle, les Ereignisse du Baustellen-Postfach, la Klärung des LN, la Schuldfrage de la Notation, les Befunde de la Wirtschaft (avec efficacité avant/après). Aucun de ces endroits ne s'appelle « Nichtkonformität », et aucun ne les réunit.

**R13 · UN registre des Nichtkonformitäten** : toute non-conformité, d'où qu'elle vienne (Kontrolle, Ereignis, réclamation client, dépassement d'heures, Schuldfrage, audit, signalement d'un collaborateur), entre dans un seul registre avec sa saisie, son évaluation (gravité, « wesentlich » ou non au sens de la DB), sa mesure immédiate, son analyse des causes (les cinq pourquoi, écrits), ses mesures correctives et préventives avec responsable et délai (des tâches de la file unique), sa vérification d'efficacité datée avec preuve, sa clôture. Les modules existants y écrivent au lieu de garder leur propre liste. C'est la règle explicite de la lettre : « Verstöße … als Nichtkonformitäten im Sinne des QMS behandelt ».

### M8 · Audits internes, Managementbewertungen, contrôles d'efficacité

Manquant dans l'app (les audits de bureau d'août existent en papier ; System-Health et Gate Sweep sont techniques).

**R14 · Audit-Modul** : un plan d'audit annuel, des listes de contrôle par processus (issues de R11), la conduite de l'audit dans l'app (constats → non-conformités R13), le rapport d'audit en PDF signé dans l'app ; la **Managementbewertung** trimestrielle compilée automatiquement depuis l'app (taux de LN à temps, Mängel de Kontrolle, non-conformités ouvertes et fermées et leurs délais, dépassements ArbZG, échéances de qualification, Unterweisungen dues, réclamations, efficacité des mesures) avec les décisions de la Geschäftsführung, signées dans l'app (260), et rangées au Datencenter.

### M9 · Responsabilités et pouvoirs fixés et surveillés

Partiel : les quatorze profils et leur matrice de droits, la garde des portes qui journalise chaque refus (zugriff_verweigert), les responsabilités exclusives de la paie (E2), les quatre yeux sur les Nachweise.

**R15 · Zuständigkeitsmatrix** : par processus, qui décide, qui exécute, qui contrôle, qui est informé, avec des personnes nommées (Stammdaten), affichée dans l'app et exportée pour le QM ; la surveillance est mécanique : les portes refusent hors matrice et le journal des refus se lit dans la Managementbewertung ; les gestes d'argent et de Nachweis exigent deux personnes.

### M10 · M11 · Coopération ouverte, présentation de toute information sur demande

Partiel : les exports PDF de tout document, l'export DATEV, le Datencenter et le Livre de bord de la Dokumentation (la vie de l'app par Abteilung, clause 197).

**R16 · Auditor-Zugang et Nachweis-Paket** : un profil de lecture seule, limité dans le temps et journalisé, pour un auditeur ou un donneur d'ordre ; un « Nachweis-Paket » par Baustelle et par période, généré d'un geste : LN, Checkliste, Kontrolle, heures constatées, qualifications des personnes engagées, Unterweisungen, extraits du Verlauf, avec un manifeste d'empreintes ; le Datencenter (clause 267) en est la source unique.

### M12 · Éclaircir sans délai, mesures organisationnelles, information de la DB

Manquant comme processus.

**R17 · Meldung an den Auftraggeber** : pour toute non-conformité classée « wesentlich » (compliance, facturation, temps de travail, sécurité, autre règle), l'app prépare la notification au donneur d'ordre (faits, mesures immédiates, mesures organisationnelles), la soumet à la Geschäftsführung, trace l'envoi (document et PDF au Datencenter, date, destinataire) et suit la réponse ; le délai « unverzüglich » est une règle de la maison (par exemple trois jours ouvrés) écrite dans R11 et surveillée par la file de décision.

## 3. Les réformes, en phases, et ce qui peut être vrai le 13.10

Phase G, avant le 13.10 (ce que la déclaration peut affirmer comme en place ou en cours daté) : R5 (régime « streng » activé, registre saisi : organisation, l'app est prête), R2 (la porte ArbZG : quelques jours de travail, à livrer et déployer), R13 (le registre des non-conformités, forme minimale : saisie, évaluation, cause, mesure, efficacité, clôture ; les Mängel de Kontrolle et les Ereignisse y entrent), R15 (la matrice des responsabilités écrite dans les Stammdaten), R10 (sauvegardes reprises, durée de conservation écrite, outil de remise à zéro retiré de la production), R16 (le Nachweis-Paket PDF par Baustelle, première forme), R14 (le plan d'audit et le premier audit interne daté).

Phase H, octobre et novembre : R12 Risikoregister, R14 Managementbewertung compilée, R11 QM-Prozessregister, R17 Meldung an den Auftraggeber, R10 journal d'audit en table append-only, R7 Eignungs-Cockpit, R9 Rechnungs-Freigabe, R8 Vollständigkeits-Wächter, R6 Freigabe vor Ersteinsatz, R3 Arbeitsschutz-Register, R1 Regelwerk-Register, R4 Pflichten-Kalender.

Phase I, décembre : les contrôles d'efficacité automatisés, les indicateurs de la Managementbewertung sur un trimestre entier, la préparation de l'audit de certification ISO 9001.

## 4. La déclaration à la DB : ce qu'elle doit contenir, ce que l'app prouve

La déclaration reprend les cinq engagements et les douze mesures dans les termes de la lettre, sans réserve, et dit pour chacun comment Josan l'assure : par l'organisation (qui, quelle règle, depuis quand) et par le système (quelle porte du Cockpit, quelle preuve, quel export). Elle confirme le traitement de toute infraction comme non-conformité du QMS (R13) et l'information sans délai de la DB (R17). Elle s'appuie sur le QMS engagé (contrat ISO 9001 et Nachhaltigkeitsbewertung du 01.07.2026) et sur le programme de Selbstreinigung du 16.09. Elle est signée par la Geschäftsführung.

Deux points d'honnêteté à trancher avec le conseil juridique : le dossier d'août présentait le Cockpit comme un projet (Produktivstart à confirmer) ; depuis le 30.09 il est déployé dans les deux mondes (clause 265), et la déclaration peut le dire avec sa date ; et chaque preuve « système » citée doit exister à la date de la déclaration, ou être datée comme engagement (phase G). Je peux rédiger le projet de déclaration en allemand pour le conseil, point par point, avec la colonne des preuves.

## 5. Ce qui n'est pas de l'app, et que la déclaration doit aussi porter

La nomination d'un responsable QM (Qualitätsmanagementbeauftragter) et des responsables de processus ; le calendrier des audits et de la Managementbewertung ; les formations et Unterweisungen faites et documentées ; le conseil juridique pour la déclaration ; la protection des données (l'auditeur ne voit que ce qu'il doit voir : masquage des données personnelles hors périmètre).

## 6. Les risques de ce concept

Promettre plus que ce que l'app prouve à la date de la déclaration (d'où la phase G datée) ; une conservation non « revisionssicher » tant que R10 n'est pas fait (une sauvegarde en pause est un risque au regard de M3) ; un registre des non-conformités qui reste une liste sans analyse des causes ni efficacité (R13 exige les six étapes, sinon il ne vaut rien) ; des réformes qui contrediraient la règle de la maison (l'app décide à la place de l'humain) : chaque porte refuse en nommant, chaque exception est humaine, motivée et tracée.

le propriétaire décide : l'ordre des réformes de la phase G, la date à écrire pour le Cockpit dans la déclaration, et si je rédige le projet de déclaration en allemand.
