# R9 paie — staging — chaîne Lohn du 17.11.2026 (hf/1125 : B1 → B1e, NZ, FZ, A4, UP, C2 · hf/1126 : B3, Istzeit = confirmation, C1, C4, D2, A3, C5, C3, B4, D7, D6, D5, A1 · D1)

Joué par M6 au **staging**, après la pose de hf/1125. Rien en production. Aucune écriture SQL de paie : les données d'essai se créent **par l'application**. Seule la ligne `app_config.read_from` change (les clés).
Personnes et montants **inventés** ; ne noter dans le bus que des écarts et des noms de champs.

## 0. Préparation (une fois)

Mois d'essai : **octobre 2026** (les règles NZ et FZ valent dès le 01.10.2026 ; le 03.10 est un férié national, un samedi). Témoin : **septembre 2026**.
Vérifier d'abord : les seize clés ci-dessous (dont `lohn_revue_lib`) sont **absentes** de `read_from` ; octobre et septembre ne sont pas clos (Lohn-Monat et Büro).
Noter l'état de `lohn:feiertag_stundengenau`, `lohn:entscheide_1111_nz6h`, `lohn:einstellungen` (attendus comme en prod : an / an / ein).

Créer par l'app (Stammdaten, Planung, Anträge, Lohn › Büro) :

| Repère | Personne inventée | Contrat | Taux | Données d'octobre |
|---|---|---|---|---|
| P1 | « Probe Nacht » | Vollzeit, chantier | 20 €/h | Schicht mar. 13.10 20:00–05:00 ; Schicht mar. 20.10 05:00–13:30 ; témoin : Schicht mar. 15.09 20:00–05:00 |
| P2 | « Probe Feiertag » | Vollzeit, chantier | 20 €/h | Schicht sam. 03.10 21:00–06:00 ; Schicht ven. 02.10 21:00–06:00 (une autre semaine suffit si les deux se gênent : alors P2b pour le 02.10) |
| P3 | « Probe Urlaub » | Vollzeit, chantier | 20 €/h | Urlaub accordé 12.–16.10 ; Schicht mer. 14.10 07:00–15:30, **pointée** (Ist saisie), constat de Durchführung **laissé ouvert** |
| P4 | « Probe Teilzeit » | Teilzeit, chantier | 20 €/h | un jour UP (unproduktiv) le jeu. 22.10, **sans** heures tapées |
| P5 | « Probe Büro » | Vollzeit, Büro, Stundenlohn | 20 €/h | Urlaub accordé 12.–16.10 ; Schicht de chantier mer. 14.10 07:00–15:30, bestätigt et pointée |
| P2c | « Probe Früh » | Vollzeit, chantier | 20 €/h | Schicht planifiée sam. 03.10 00:00–08:00, **pointée 23:50–08:00** (arrivé 10 min avant minuit, la veille) |
| P7 | « Probe Doppel » | Vollzeit, chantier | 20 €/h | lun. 19.10 : posée sur **deux lignes du même Kasten** (deux fonctions), 07:00–15:00 ; relevé 07:00–12:00 sur la première ligne |
| P8 | « Probe Teilurlaub » | Teilzeit, chantier | 20 €/h | décembre 2026 : Urlaub accordé 21.–31.12 (le ven. 25.12 est férié) ; le même cas avec un Minijob (P8b) |
| P9 | « Probe Offen » | Vollzeit, chantier | 20 €/h | Schicht lun. 26.10 07:00–15:00, **jamais bestätigt**, Durchführung laissée ouverte ; Istzeit 07:00–15:30 **libérée** |
| P9b | « Probe Gemeldet » | Vollzeit, chantier | 20 €/h | même Schicht, jamais bestätigt ; Istzeit seulement **annoncée** (non libérée) |
| P9c | « Probe Refus » | Vollzeit, chantier | 20 €/h | même Schicht du 26.10, **refusée** par le Mitarbeiter (motif) ; Istzeit 07:00–15:30 **libérée** |
| P11 | « Probe Abrechnung » | Vollzeit, chantier | 20 €/h | Schicht mer. 28.10 07:00–15:00, jamais bestätigt, **sans Istzeit** ; décompte du Lohn-Manager de 480 min |
| P12 | « Probe Fenster » | Vollzeit, chantier | 20 €/h | Schicht de nuit sam. 24.10 22:00–06:00, bestätigt ; relevé Ist 14:00–22:00 **non libéré** ; décompte du Lohn-Manager de 450 min |
| P13 | « Probe Abzug » | Vollzeit, chantier | 20 €/h | octobre : une retenue Fuhrpark **confirmée** par le Lohn ; puis un Vorschuss à couper sur octobre |
| P10 | « Probe Schritt » | Vollzeit, chantier | 20 €/h | Schicht mar. 27.10 07:00–15:00, jamais bestätigt, Durchführung ouverte, **sans Istzeit au départ** |
| P10b | « Probe Abgelehnt » | Vollzeit, chantier | 20 €/h | Schicht mar. 27.10, **refusée** par le Mitarbeiter (motif), sans Istzeit au départ |
| P15 | « Probe Nachtende » | Vollzeit, chantier | 20 €/h | un poste de nuit daté d'HIER 22:00–06:00, bestätigt — à jouer entre 00:00 et 06:00 (ou avec l'horloge du poste d'essai) |
| P16 | « Probe Pause » | Vollzeit, chantier | 20 €/h | Schicht lun. 16.11 07:00–15:00, bestätigt ; décompte du Lohn-Manager de 600 min (plus long que la plage), puis de 240 min |
| P17 | « Probe Krank » | Vollzeit, chantier | 20 €/h | deux arrêts maladie accordés : 16.11–24.12.2026 et 28.12.2026–15.01.2027 (le ven. 25.12 est férié, 26./27. week-end) |
| P18 | « Probe Geld » | Vollzeit, chantier, AZK | 20 €/h | octobre : une Schicht ordinaire, du AZK-Geld versé (Abbau) et un jour avec VMA |
| P19 | « Probe Jahr » | Vollzeit, chantier | **14,03 €/h** | la même Schicht 07:00–15:05 le 6 d'octobre, de novembre et de décembre |
| P6 | « Probe AZK » | Vollzeit, chantier, AZK | 20 €/h | septembre : une Schicht dont un Zeitbefund change les heures ; octobre : une Schicht ordinaire |

Toutes les Schichten : bestätigt (la paie ne compte que celles-là), **sauf P9, P9b, P9c, P10, P10b, P11**. Vérifier que `state:lohnkonfig` porte bien « nur bestätigt » au staging, comme en prod. Faire une **Sicherung** (export) du staging : c'est le point de retour.

## 1. Relevé « avant » (toutes clés AUS)

Pour P1–P6, relever sur octobre (et septembre pour P1, P6) : Lohn-Monat (heures, brut, NZ h/€, FZ h/€, Urlaub jours/h/€, UP h), Nachweis PDF (totaux), AZK (solde, report), compte de congés (Verwaltung), Lohn › Büro (P5), Statistik › coût Büro du mois.
Ce relevé est la référence : **après chaque allumage, tout ce qui n'est pas cité dans l'étape doit rester identique au centime.**

## 2. Clé par clé — allumer UNE clé, relever, comparer, laisser allumée, passer à la suivante

### 2.1 `lohn:nz_ohne_pause_1117` (NZ : la pause n'est plus retirée, dès le 01.10.2026)
- P1, 13.10 20:00–05:00 : NZ **5,5 h → 6 h** (plafond 6 h). 20.10 05:00–13:30 : NZ **0,5 h → 1 h**.
- P1, 15.09 : **inchangé** (avant la date). Heures payées, ÜZ, brut de base : inchangés ; seul le montant NZ bouge (+0,5 h de NZ chacun).
- Un poste de jour : toujours 0 h de NZ.

### 2.2 `lohn:fz_ganze_schicht_okt_1117` (FZ : toute la Schicht qui COMMENCE le férié, dès le 01.10.2026)
- P2, Schicht du 03.10 21:00–06:00 : FZ **3 h → 8,5 h** (les heures nettes de la Schicht).
- P2, Schicht du 02.10 21:00–06:00 : FZ **> 0 → 0** (elle commence la veille).
- Passe devant `lohn:feiertag_stundengenau` allumé. Septembre et les jours ordinaires : inchangés.

### 2.2b `lohn:fz_beginn_plantag_1117` (A4 : le jour de début est celui du plan) — après 2.2
- P2c, Schicht planifiée le 03.10 00:00–08:00, pointée 23:50 la veille : FZ **0 h → toute la Schicht pointée** (≥ 7,5 h).
- Contre-épreuve : une Schicht planifiée le 02.10 23:30, pointée en retard à 00:05 : FZ **toute la Schicht → 0 h** (comme le ponctuel).
- Sans pointage décalé d'un jour (P2) : inchangé.

### 2.3 UP Teilzeit — pas de clé : réglage daté `up.teilzeit.stunden` (Lohn › Einstellungen, fiche A20)
- Sans version enregistrée : P4, jour UP = **8 h** (comme avant).
- Enregistrer par l'app la valeur **6**, valable dès le 01.10.2026 → P4, jour UP du 22.10 = **6 h**. Un jour UP de septembre : 8 h. Un Vollzeit : 8 h. Des heures tapées sur l'entrée l'emportent toujours.
- Retour : supprimer la version par l'app.

### 2.4 `lohn:urlaub_arbeit_mit_ist_1117` (B1, B1b, B1c, B1d : « le travail l'emporte » lit le pointage)
- P3 : Urlaub d'octobre **5 jours → 4 jours** (le 14.10 pointé est un jour travaillé) ; la Schicht reste payée ; Urlaubsentgelt −1 jour.
- Mêmes 4 jours partout : Lohn-Monat, ligne du Mitarbeiter, Nachweis (écran + PDF), AZK, Sammel-PDF, ancienne impression Lohnabrechnung, compte de congés (Verwaltung, vue MA, aperçu de la Genehmigung), avis « Arbeit statt Urlaub », Statistik, LN-Abgleich.
- Contre-épreuve : retirer le pointage de P3 par l'app → de nouveau 5 jours ; le remettre.

### 2.5 `lohn:buero_arbeit_vor_urlaub_1117` (B1e : la même décision au Büro)
- P5, Lohn › Büro : Urlaub **5 jours / 40 h / 800 € → 4 jours / 32 h / 640 €** ; la Schicht du 14.10 reste payée côté chantier.
- Statistik › coût Büro d'octobre : **−160 €**. Stundenkonto Büro de P5 : cohérent avec 4 jours.
- **Clore le mois Büro d'octobre** au staging : la photo porte 4 jours / 640 € (égale à l'écran). Mesurer la durée de la clôture (la photo relit tout le plan) et la noter.
- Éteindre la clé : l'écran revient à 5 jours ; le mois clos garde sa photo.

### 2.5b `lohn:doppelzeile_einmal_1117` (C2 : deux lignes du même Kasten, payée une fois)
- P7, 19.10 : Lohn-Monat **2 lignes → 1 ligne**, heures **celles du relevé seul** (5 h, 100 € de Grundlohn au lieu des deux lignes additionnées).
- Prüfassistent : l'alerte « Doppelte Stunden am selben Tag » (haute) **reste affichée**, avec le relevé ; elle disparaît seulement quand la seconde ligne est retirée du plan. C'est voulu : la clôture attend la correction du plan.
- Nachweis PDF et AZK de P7 : une seule ligne ce jour-là. Les autres personnes du Kasten : identiques.
- Connu, hors lot : l'ancienne impression Lohnabrechnung (App.jsx) compte encore les deux lignes.

### 2.5b-bis `lohn:doppelzeile_einmal_1117`, suite (C2 : l'impression « Lohnabrechnung »)
- P7, clé déjà AN : imprimer la Lohnabrechnung d'octobre (ancien écran Lohn) → la seconde ligne du 19.10 **n'est plus imprimée**, « Brutto gesamt » = le Brutto du Lohn-Monat. AUS : les deux lignes, comme avant.

### 2.5c `lohn:feiertag_im_urlaub_1117` (B3 : un férié dans un congé est un Feiertag) — mois d'essai : décembre 2026
- P8 (Teilzeit) : Urlaub de décembre **9 jours → 8 jours** (= le compte de congés) ; le 25.12 devient **Feiertag** ; heures et euros du mois **inchangés**.
- P8b (Minijob) : même règle, même argent.
- Lohnausfallprinzip : les heures du Feiertag = les heures que l'app compte pour le jour d'absence de cette personne (son Soll/Tag), à son taux.
- Export DATEV : la ligne du 25.12 passe de la Lohnart Urlaub à la Lohnart Feiertag. Un Vollzeit avec le même congé : identique avant/après.

### 2.5d `lohn:ist_gilt_bestaetigt_1117` (lecture : l'Istzeit libérée vaut confirmation)
- P9 : Lohn-Monat **absent → présent**, payé aux heures de l'Istzeit ; Nachweis et AZK le portent ; le Prüfassistent ne réclame plus sa Bestätigung.
- P9b (Istzeit non libérée) et P10 (sans Istzeit) : **toujours absents**.
- Une Schicht « geändert » (confirmée, puis plan modifié) avec Istzeit libérée : reste hors paie, signalée « Schicht geändert, aber Istzeit freigegeben — bitte bestätigen ».
- **P9c (refusée par le Mitarbeiter, Istzeit libérée) : reste refusée et hors paie** — le refus d'un humain gagne. Le Prüfassistent affiche « Schicht abgelehnt, aber Istzeit freigegeben » (gravité moyenne) ; la Bestätigung montre toujours le refus et son motif. Corriger le refus par l'app (Einsatzleitung) → P9c entre dans la paie ; l'alerte disparaît.
- Les écrans Bestätigung et Durchführung montrent encore « offen » pour P9 : normal, ce lot n'écrit rien.
- Relever la somme du Lohn-Monat d'octobre avant/après : l'écart = P9 seul. En production l'écart sera grand (toutes les Schichten à Istzeit libérée entrent) : le relever mois par mois avant d'allumer.

### 2.5d-bis `lohn:abrechnung_gilt_bestaetigt_1117` (C4 : le décompte du Lohn-Manager vaut confirmation)
- P11 : Lohn-Monat **absent → présent**, payé 480 min (160 €).
- Une Schicht refusée avec un décompte : reste hors paie, signalée au Prüfassistent comme P9c.
- Reprendre le décompte par l'app : P11 ressort de la paie.

### 2.5d-ter `lohn:abrechnung_fenster_nur_ok_1117` (C1 : les Zuschläge d'un décompte suivent la proposition)
- P12 : minutes payées 450 avant et après ; **NZ / SZ : ceux de l'après-midi 14:00–22:00 → ceux du plan 22:00–06:00**.
- Libérer le relevé : les Zuschläge suivent alors le relevé libéré (comme avant).

### 2.5d-quater `lohn:abzug_verfuegbar_alles_1117` (D2 : le plafond d'une retenue)
- P13, Lohn › Lohnabzüge, Vorschuss à couper sur octobre : « verfügbar » **Brutto → Brutto − retenue Fuhrpark confirmée**. Couper le Vorschuss au plafond : Auszahlung d'octobre ≥ 0.
- Le calcul du Lohn-Monat lui-même : inchangé.

### 2.5d-quinquies `lohn_revue_lib` (D3 : clé EXISTANTE, fiche docs/schalter/lohn-revue-lib.md — l'arrondi des absences payées)
- Créer P14 « Probe Cent » (Vollzeit, chantier, **14,03 €/h**) : un jour d'Urlaub (8 h) et un jour UP de **7,5 h** en octobre, plus une Schicht ordinaire.
- AUS : la somme des lignes DATEV (et des catégories du Nachweis) dépasse le Brutto de la ligne de **1 centime**. AN : somme des lignes = Brutto, au centime.
- Toute personne dont les absences payées ont des heures entières : identique avant/après.

### 2.5d-sexies `lohn:ln_versionen_uez_schutz_1117` (A3 : protection, sans effet sur les données d'aujourd'hui)
- Avant/après sur tout le monde : identique (les versions LN-ABGLEICH sont déjà enregistrées). Rien d'autre à jouer.

### 2.5d-septies `lohn:nachtschicht_gestern_1117` (C5 : le poste de nuit d'hier n'est payé qu'une fois fini)
- P15, entre minuit et la fin du poste : AUS, le Lohn-Monat compte déjà la Schicht ; AN, **elle n'y est pas encore** ; après 06:00 elle y entre. Un mois passé, un poste de jour : identiques.

### 2.5d-octies `lohn:nachweis_pause_abrechnung_1117` (C3 : la colonne Pause d'un jour décompté)
- P16, Stundenzettel : décompte 600 min → colonne Pause **négative → pause du plan (jamais négative)** ; décompte 240 min → Pause **géante → pause du plan**. Heures payées : celles du décompte, avant comme après.

### 2.5d-nonies `lohn:krank_kette_feiertag_1117` (B4 : un férié collé au week-end ne coupe pas la chaîne de maladie)
- P17, Lohn-Monat de décembre 2026 puis de janvier 2027 : alerte « 7. Krankheitswoche » **absente → présente** (7e semaine dès le 28.12). Aucun montant ne change.
- Témoin : mêmes arrêts avec deux vrais jours ouvrés entre eux → pas d'alerte, clé AN ou AUS.

### 2.5d-decies `lohn:azk_journal_berlintag_1117` (D7 : la date d'une correction AZK)
- P18 : faire une correction AZK à la main **entre 00:00 et 02:00** (heure de Berlin) le 1er d'un mois → AUS, la ligne du journal porte la veille ; AN, **le jour même**. Heures et soldes de la ligne : identiques.

### 2.5d-undecies `lohn:verlauf_jahr_monatssumme_1117` (D6 : Verlauf « Jahr » = somme des mois)
- P19, Verlauf du Mitarbeiter, vue Jahr : Brutto de la rangée 2026 **= somme des trois Lohn-Monate** (AUS : un centime de plus). Vues Monat / Woche / Tag et CSV du mois : identiques.

### 2.5d-duodecies `lohn:monat_export_geldspalten_1117` (D5 : PDF et Excel du Lohn-Monat)
- P18, Lohn-Monat d'octobre, export PDF puis Excel : colonnes **« AZK-Geld » avant « Brutto », « VMA » après** ; la ligne se recalcule (Grundlohn + Zuschläge + Abw. + AZK-Geld = Brutto ; Brutto + VMA − Abzüge = Auszahlung) ; ligne Summe cohérente.
- Un mois sans AZK-Geld ni VMA ni Ausgleich : le document a ses neuf colonnes, identique à AUS. CSV du mois et DATEV : identiques.
- **Ouvrir réellement** les deux fichiers (largeurs, alignement) : ce rendu n'a pas été joué en banc.

### 2.5d-terdecies `lohn:feiertag_zusatz_behaelt_kalender_1117` (A1 lecture : un Feiertag ajouté seul garde le calendrier)
- Au staging seulement : dans l'ANCIEN éditeur (Stammdaten › Zuschläge) ajouter « 01.11.2027 ». AUS : Lohn › Konditionen › Feiertage 2027 ne montre plus que ce jour, une Schicht du 01.01.2027 n'a plus de FZ. AN : **le calendrier 2027 est là, plus le jour ajouté** ; FZ du 01.01.2027 revenu.
- Une année écrite par la porte neuve (un jour retiré) : identique AN / AUS. 2026 : identique.

### 2.5d-quaterdecies `lohn:feiertag_alteditor_kalender_1117` (A1 de fond : l'ancien éditeur écrit le calendrier)
- Au staging : dans l'ANCIEN éditeur (Stammdaten › Zuschläge) ajouter « 02.11.2027 ». AN : Lohn › Konditionen › Feiertage 2027 montre **le calendrier complet plus ce jour** ; FZ du 01.01.2027 présent. Ajouter ensuite « 03.11.2027 » : seul ce jour s'ajoute.
- 2026 et toute année déjà écrite par la maison : inchangées.

### 2.5d-quindecies `lohn:ln_versionen_marke_1117` (A2 : une version LN-ABGLEICH supprimée ne revient plus)
- Au staging seulement : Stammdaten › Zuschläge, supprimer les trois versions LN-ABGLEICH (ÜZ, FZ 150 %, NZ 20–06), **recharger avec un second navigateur**. AUS : les trois sont revenues. AN : **elles restent supprimées** ; `app:stammdaten` porte `lnAbgleichRegeln` (vérifier que le champ est bien enregistré et relu — non prouvé en banc serveur).
- **Avec un login Lohn SEUL** (ni Geschäftsführung ni administrateur), migration 20261117100000 posée : supprimer les trois versions, recharger avec un second navigateur → elles restent supprimées et `lnAbgleichRegeln` est bien dans `app:stammdaten`. Sans la migration, le serveur répond « ok » sans rien écrire (mesure CTRL) : la clé ne s'allume pas avant elle.
- Supprimer une règle de la maison : aucun champ en plus. Remettre ensuite le staging à la Sicherung.

### 2.5e `lohn:ist_schritte_schreiben_1117` (écriture : la saisie du Lohn rattrape les étapes) — session du rôle **Lohn**
- P10 : dans Lohn, poser et **libérer** l'Istzeit 07:00–15:30 → la Bestätigung passe à « bestätigt » (en procuration, au nom de la personne du Lohn), la Durchführung à « durchgeführt » ; Verlauf : deux lignes avec le motif « durch Lohnbuchhaltung (Istzeit) ».
- Reposer la même Istzeit, puis la corriger (15:45) : aucune nouvelle ligne de Bestätigung ni de Durchführung.
- P10b (refusée par le Mitarbeiter) : poser et libérer l'Istzeit → la Bestätigung **reste refusée**, la Durchführung ouverte passe à « durchgeführt ».
- Une Durchführung déjà « nicht durchgeführt » posée par l'Einsatzleitung : inchangée.
- La même saisie par l'Einsatzleitung (autre canal), ou une Istzeit non libérée : aucune étape.
- **Double écriture** : si le staging écrit aussi par la RPC serveur (`dualSchreiben`), vérifier dans la base que la confirmation de P10 existe côté tables et pas seulement en KV. Si la RPC refuse le rôle lohn : l'Istzeit reste écrite, l'étape ① ne tient qu'en KV ou sort en erreur → le noter (rôle, message, sans donnée) et le renvoyer à LOHN ; la clé reste AUS en prod.
- **Garde de rôle** : la même saisie libérée depuis une session Einsatzleitung, Teamleitung ou Geschäftsführung (même si l'écran envoie le canal « lohn ») : l'Istzeit s'écrit, **aucune étape n'est posée** (rapport `fehler: kein_lohn`), aucun motif « durch Lohnbuchhaltung » au Verlauf.
- Éteindre la clé, puis poser une Istzeit sur une autre Schicht offen : rien n'est rattrapé ; avec la session Lohn, la procuration est refusée.

### 2.6 `lohn:azk_kette_befund_1117` (D1, déjà en prod, encore AUS)
- P6 : le report AZK de septembre vers octobre suit les heures **du Zeitbefund** (comme le Lohn-Monat de septembre) et non les heures du plan. Écart attendu = l'écart du Zeitbefund, ni plus ni moins. Lohn-Monat de septembre : inchangé.

## 3. Tout allumé — contrôles d'ensemble

1. P1–P6 : chaque valeur = relevé « avant » + les seuls écarts listés en 2.1–2.6.
2. Une personne inventée **sans aucun cas** (Vollzeit, postes de jour, ni férié ni Urlaub) : identique au centime avant/après.
3. Export DATEV d'octobre : mêmes lignes qu'avant, sauf NZ (P1), FZ (P2, P2c), Urlaub (P3, P5, P8), UP (P4), la seconde ligne de P7, les lignes de P9, P10, P11, les Zuschläge de P12.
4. Lohnbuch (Dokumentation) = écran Lohn-Monat pour P1–P4.
5. Recharger avec un second navigateur : mêmes chiffres (la clé est lue à l'ouverture).

## 4. Retour arrière

Supprimer les entrées de `read_from` une à une, dans l'ordre inverse : après chaque retrait, les valeurs reviennent au relevé « avant » (sauf le mois Büro clos, qui garde sa photo — le rouvrir par l'app). Supprimer la version du réglage UP. Puis restaurer la Sicherung si le staging doit retrouver son état.

## 5. Critère « bon pour la prod »

Tous les écarts constatés sont dans la liste, aucun autre ; le retour arrière rend le relevé « avant » ; la clôture Büro reste sous une durée acceptable. Sinon : la clé concernée reste AUS et l'écart (champ, sens, taille — sans nom ni montant réel) revient à LOHN.

## Hors de ce R9 (pas encore corrigé)

Décisions du propriétaire du 17.11 : l'Istzeit saisie avec la fin décalée de la pause continue telle quelle (rien à changer) ; les jours Büro d'octobre sont à saisir dans l'app par le Büro (pas de code). Q3 : pas de lot — la règle « qui libère une Istzeit » tient par les droits (banc q3-ist-freigabe-rechte) ; une garde serveur reste à décider par M6. VMA 25 € Büro / 8 € chantier : réglage de l'app (Lohn › Konditionen), posé par le propriétaire.
