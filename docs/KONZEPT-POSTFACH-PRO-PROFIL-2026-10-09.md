# KONZEPT Un Postfach par profil, les extensions du Datencenter

Version du 09.10.2026, 1 h 30, écrite par la coordination sur l'ordre de le propriétaire (clauses 523 ③, 524 et 525). Les capacités décrites ci-dessous sont des propositions de conception ; rien n'est en ligne tant qu'un lot ne l'a pas posé et qu'une chaîne ne l'a pas déployé.

## 0 Le Wortlaut qui fait foi

Clause 525, mot pour mot : « doit egalement se faire dans l app et il doit avoir egalement un  le materiel postfach...il doit egalement avoir un lohnpostfach , un unterkunftpoßfach , bref chaque profil doit avoir un postfach .. donne moi le concept pousser d un postfach pour chaque profil..qui  sont les extensions du datacenter pour chaque profil..donne moi le concept ».

Clause 523 ③ : « mais il doit avoir un sogennante krafstoßpostfach ». Clause 524 : le matériel loué, sa Frist, son suivi, son alarme, son suivi financier.

Les clauses 266 (Leistungsnachweis-Postfach) et 267 (le Datencenter, source unique des documents et des preuves) sont le sol : ce concept ne crée pas une seconde règle, il généralise ce qui existe.

## 1 En bref

Un Postfach est la boîte d'un profil : l'endroit unique où ce profil voit ce qu'il a à traiter, ce qu'il a reçu, ce qui l'alerte et ce qui vient de se figer dans son domaine. Il ne remplace aucun écran : chaque entrée renvoie à l'écran qui traite. Il ne possède aucune donnée : il lit le Datencenter (documents, versions, Zeiger, couverture, décisions) et les files de son domaine. C'est pourquoi les Postfächer sont les extensions du Datencenter par profil : le Datencenter dit ce qui existe et ce qui manque pour toute la maison ; le Postfach d'un profil en montre la part qui lui revient, triée par urgence et par période, avec le geste à faire.

Une seule coque, déclinée par domaine. Le LN-Postfach (266) et le Baustellen-Postfach existent déjà et restent ; ils deviennent deux instances de la coque, sans changer d'écran pour l'utilisateur.

## 2 Ce que l'app a aujourd'hui

| Boîte | Où | Ce qu'elle lit | Ce qui manque au regard de 525 |
| --- | --- | --- | --- |
| Leistungsnachweis-Postfach | PLANUNG > Leistungsnachweise > Postfach | state:dokumente et state:ln par une lecture commune, six sources (GfCockpit L3b) | rien de structurel ; c'est le modèle |
| Baustellen-Postfach | Dateien du chantier | les documents du chantier, photos, événements | même lecture « à traiter » que le LN-Postfach, à faire par la coque |
| Cloche de la maison (notifications) | partout | state:notifv2, miroir push | ce n'est pas un Postfach : la cloche dit « il s'est passé quelque chose », le Postfach dit « voici ce qui t'attend et où » |
| Diagnose, Lage, Kette, Radar | SMART | files et mesures | ce sont des vues de la Geschäftsführung, pas la boîte d'un profil |

Chaque domaine a aujourd'hui ses files, sans boîte : Kraftstoff (demandes, Belege, alertes 419 ④), Material (demandes, retours, et dès 524 les locations), Lohn (Prüfassistent, Lohnabschluss, Anträge qui touchent la paie), Unterkunft (Fälle, Verträge, échéances, décisions), Fuhrpark (TÜV, assurances, pièces), Verwaltung (Personalakten, Unterweisungen, Nachweise), QM (Audit-Mappe, Freigaben), Disposition (Machbarkeit, LN, Checklisten).

## 3 La coque commune

Une seule coque, `src/modules/gemeinsam/Postfach.jsx`, et sa logique pure `postfachLogik.js`. Un domaine s'y branche en déclarant ses sources ; il n'écrit pas d'écran de boîte.

### 3.1 Ce qu'une source rend

Chaque source rend `{ ok, eintraege, grund }`. `ok: false` veut dire « je n'ai pas pu regarder », jamais « il n'y a rien » (règle de la maison : une source absente et un zéro disent deux choses). La coque affiche alors « Eine Quelle dieses Postfachs hat nicht geantwortet » avec le nom de la source et la cause, et n'écrit aucun zéro.

### 3.2 Ce qu'une entrée porte

| Champ | Sens | Exemple Kraftstoff | Exemple Material (524) |
| --- | --- | --- | --- |
| domaine | la boîte | kraftstoff | material |
| art | la nature | tankgeld, beleg, alarm, woche | miete, rueckgabe, alarm, kosten |
| titel | une ligne lisible | « Tankgeld 45 € · Mannheim Rbf » | « Rüttelplatte gemietet · Rückgabe 14.10 » |
| objekt | ce que ça concerne | Mitarbeiter, Fahrzeug, Schicht | Gerät, Baustelle, Lieferant |
| zeitraum | la période | KW 41 | 02.10 bis 14.10 |
| stand | l'état | neu, in Arbeit, erledigt | neu, überfällig, zurückgegeben |
| herkunft | d'où vient l'entrée | kraftstoffRepository.anfragen | material.mieten |
| geste | ce qu'on fait, et où | ouvrir LeitstandAnfragen sur cette demande | ouvrir la fiche de l'appareil |
| datum | quand l'entrée est née | 08.10 15:30 | 09.10 00:00 |
| dokument | le Zeiger Datencenter s'il y en a un | Tankbeleg (version) | Mietvertrag (version) |

L'entrée ne porte pas de copie du dossier : elle porte le pointeur. Quand le dossier change, l'entrée change, parce qu'elle est relue, pas recopiée.

### 3.3 Les trois lectures

Les mêmes trois lectures que le LN-Postfach (concept 266, §3), partagées par toutes les boîtes :

1. Zu erledigen : ce que ce profil doit faire maintenant, trié par urgence (überfällig, heute, diese Woche), avec le geste.
2. Nach Zeitraum : Tag, Woche, Monat, Jahr ; ce que la période contient, compté et expliqué.
3. Abdeckung : pour les domaines qui ont une couverture (preuves attendues contre preuves présentes, lecteur K0 du Datencenter) : ce qui est documenté, partiel, manquant.

Un domaine sans couverture n'affiche pas la troisième lecture, il ne l'affiche pas vide.

### 3.4 L'état d'une entrée et qui le tient

L'état n'appartient pas au Postfach : il appartient à l'objet (la demande est freigegeben, le Beleg est geprüft, la location est zurückgegeben). Le Postfach le lit. La seule chose que le Postfach écrit est la lecture : « gelesen » par ce profil, sur cet appareil, dans la mémoire locale, jamais dans le dossier. Ainsi deux personnes du même profil voient la même boîte, et aucune ne cache une entrée à l'autre.

### 3.5 Le Mitarbeiter

Le Mitarbeiter a une seule boîte, « Mein Postfach », qui réunit ses entrées de tous les domaines : ses demandes de Tankgeld, ses tickets, ses semaines Kraftstoff figées, ses demandes de Material, ses documents à signer, ses Unterweisungen, ses Anträge, ses réponses de la Lohnbuchhaltung. Même coque, filtrée sur lui, au téléphone d'abord (375 px, tout au-dessus du plan).

## 4 Les boîtes par profil

| Profil | Postfach | Sources (ce qui y arrive) | Écran qui traite |
| --- | --- | --- | --- |
| Kraftstoff-Leitung | Kraftstoff-Postfach (523 ③) | demandes de Tankgeld, Tankbelege à valider, alertes de dépassement 419 ④, semaines figées 523 ① | LeitstandAnfragen, LeitstandBelege, VerbrauchWoche |
| Material | Material-Postfach | demandes de matériel, retours, locations 524 (Frist, déplacements), alarmes de Frist, coûts courus | Material, fiche de l'appareil, Wirtschaft |
| Lohnbuchhaltung | Lohn-Postfach | lignes du Prüfassistent, Anträge qui touchent la paie, mois à clore, retenues Kraftstoff, Zweitfunktion | Lohn, Prüfassistent, Lohnabschluss |
| Unterkunft | Unterkunft-Postfach | Fälle à décider, Verträge, échéances (dont les mois sautés du lot 524), Tankgeld contre Unterkunft (269, 273) | Unterkunft, UnterkunftVertraege |
| Fuhrpark | Fuhrpark-Postfach | TÜV, assurances, pièces de véhicule, Verbrauch à régler (523 ②), retours ADAC | Fuhrpark |
| Verwaltung | Verwaltung-Postfach | Personalakten incomplètes, Nachweise à vérifier, Unterweisungen dues, documents reçus | Verwaltung, Datencenter |
| LN-Management | Leistungsnachweis-Postfach (existe, 266) | inchangé | LN-Dossier |
| Disposition | Dispo-Postfach | LN dérivés à signer (516), Checklisten, Machbarkeit, Baustellen-Postfach (existe) | Wochenplan, LN, Checkliste |
| QM | QM-Postfach | Audit-Mappen, Freigaben, constats | QM-Übersicht |
| Geschäftsführung | pas une boîte de plus : la Lage, la Kette, le Radar restent ses vues | | |
| Mitarbeiter | Mein Postfach (§3.5) | ses entrées de tous les domaines | ses écrans |

Chaque boîte vit dans le profil, sous une entrée « Postfach » à la même place dans chaque profil (règle 407, l'adresse dans le chemin), avec un compteur « zu erledigen » dans le menu.

## 5 Les Postfächer comme extensions du Datencenter

Le Datencenter (267) possède l'identité des documents, leurs versions, leurs Zeiger, la couverture et les décisions, pour toute la maison. Il répond à « qu'est-ce qui existe, qu'est-ce qui manque, qui a décidé quoi ». Il ne répond pas à « qu'est-ce que moi, Kraftstoff-Leitung, dois faire ce matin ». C'est le Postfach qui répond, et il le fait en lisant le Datencenter par profil.

Concrètement, chaque boîte est composée de deux familles de sources :

1. Les sources du Datencenter, par `dokumentLeser.fuerObjekt` et la couverture K0 : les documents entrants de ce domaine (un Tankbeleg, un Mietvertrag, un Nachweis), leurs manques, leurs Zeiger non confirmés, leurs versions à contrôler.
2. Les files du domaine, par le repository du domaine : les demandes, les décisions attendues, les alertes, les périodes figées.

Les deux familles arrivent dans la même liste, avec la même forme d'entrée (§3.2). Ainsi le Datencenter n'a pas besoin de connaître les métiers, et les métiers n'ont pas besoin de copier le Datencenter : la coque fait la jointure.

Chaque entrée qui vient du Datencenter porte son Zeiger ; ouvrir l'entrée ouvre la pièce dans le lecteur commun (DokumentLeser), pas dans un écran de boîte.

## 6 Les alarmes et la cloche

La cloche de la maison (notifications, push) reste le canal de l'instant : « il s'est passé quelque chose ». Le Postfach est le canal de l'état : « voici ce qui t'attend ». Une alarme (Frist d'une location 524, dépassement 419 ④, échéance TÜV) fait les deux : une cloche à l'instant, et une entrée dans le Postfach tant que l'état n'est pas résolu. Quand une cloche est lue, l'entrée reste ; quand l'objet est réglé, l'entrée disparaît de « zu erledigen » et reste lisible « nach Zeitraum ».

## 7 Ce qui se construit, dans l'ordre

1. La coque (`Postfach.jsx`, `postfachLogik.js`), avec ses bancs : une source muette dite, les trois lectures, le filtre, le geste, la forme de l'entrée. Posée par le lot K-523 avec sa première instance, le Kraftstoff-Postfach.
2. Le Material-Postfach, posé par le lot M-524 avec les locations, les alarmes de Frist et les coûts.
3. Mein Postfach du Mitarbeiter, qui réunit Kraftstoff et Material, puis les autres domaines au fur et à mesure.
4. Le LN-Postfach et le Baustellen-Postfach rebranchés sur la coque, sans changement visible.
5. Lohn, Unterkunft, Fuhrpark, Verwaltung, Dispo, QM, un lot chacun, chaque fois avec ses sources déclarées, ses bancs et son écran de traitement nommé.

Chaque lot est petit : il déclare des sources, il n'écrit pas d'écran de boîte.

## 8 Les questions à trancher par le propriétaire, en QCM

1. La place du Postfach dans chaque profil.
   a) Première entrée du menu du profil, avec le compteur « zu erledigen » (recommandé).
   b) Un onglet dans l'écran principal du profil.
   c) Un bouton dans la barre du haut, à côté de la cloche.

2. Le Mitarbeiter.
   a) Une seule boîte « Mein Postfach » qui réunit tous ses domaines (recommandé).
   b) Une boîte par domaine, comme pour les profils.

3. Qui marque une entrée « gelesen ».
   a) Chaque personne pour elle-même, sur son appareil ; l'état de l'objet reste la seule vérité partagée (recommandé).
   b) Le premier qui lit marque pour tout le profil.

4. Les alarmes.
   a) Cloche à l'instant plus entrée dans le Postfach jusqu'à résolution (recommandé).
   b) Cloche seulement.
   c) Postfach seulement.

5. Le Baustellen-Postfach et le LN-Postfach existants.
   a) Rebranchés sur la coque sans changer d'écran (recommandé).
   b) Laissés tels quels, la coque ne sert qu'aux boîtes neuves.

6. La Geschäftsführung.
   a) Pas de boîte de plus : la Lage, la Kette et le Radar restent ses vues (recommandé).
   b) Un GF-Postfach qui agrège les « zu erledigen » de tous les profils.

7. L'ordre des lots après Kraftstoff et Material.
   a) Lohn, Unterkunft, Fuhrpark, Verwaltung, Dispo, QM (recommandé : la paie d'abord, c'est le mois qui presse).
   b) Un autre ordre, que le propriétaire donne.

8. Le Lohn-Postfach et les demandes « qui touchent la paie ». Mesuré par la fenêtre QM : rien dans le dépôt ne marque une demande comme touchant la paie ; le calcul de la paie ne lit que les demandes approuvées de type Urlaub et Krank (antragTage, règle n°111).
   a) Urlaub et Krank seulement, tant qu'un Antrag ne porte pas une marque « lohnwirksam » décidée par la paie (recommandé : rien n'entre dans la boîte de la paie que personne n'a décidé).
   b) Aussi les Vorschüsse et les Tankgeld refusés.
   c) Aussi l'Unterkunft et la Zweitfunktion.
   d) Une marque « lohnwirksam » posée par la Lohnbuchhaltung sur chaque demande, au cas par cas.

Sans réponse, la coordination tranche selon la recommandation et écrit le motif (456).
