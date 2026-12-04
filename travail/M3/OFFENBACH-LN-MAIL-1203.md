# Projet Offenbach — LN préparé, signé par le bureau, envoyé par e-mail (Microsoft) — ordre propriétaire 03.12

## Besoin (mots de la propriétaire, résumés)
Un grand projet « Offenbach » regroupe 4 sous-projets (noms et numéros d'Einsatztabelle : à venir de la propriétaire ; pressentis : Frankfurt, Mühlberg, Offenbach, Marktplatz). UNIQUEMENT pour eux :
1. dès que l'Einsatzleitung planifie, l'app PRÉPARE le LN (modèle **Infrago**, légèrement modifié) ;
2. pas de signature Sakra : le **LN-Manager** complète et corrige le LN dans l'app (comme aujourd'hui), puis **signe sur le pad** dans l'app ;
3. à la **Freigabe**, le LN part **par e-mail depuis l'app**, via le **serveur Microsoft** (M365) ;
4. le même serveur Microsoft envoie désormais aussi les **invitations** à rejoindre l'app.

## Existant (inventaire M3, prod 5ae245d3bc)
- Préparation : planFolger (App.jsx:1373, appareil Dispo, à chaque changement de plan, idempotent via dokumentAblage.nachfuehren) ; lnwVorbereiten (lib/lnw.js:952) ; ln:vorbereitet_nur_auf_wunsch + nachweis.vorbereitet par Kasten ; LN_ART.
- Modèle : src/assets/vorlagen/lnw-infrago.pdf, lnwVordruck.js (INFRAGO_UNTERSCHRIFTEN :303-316), unterschriftFelder.js:25-29, remplissage pdf-lib (original/lnw.js:224).
- Édition : LnwBearbeiten.jsx (dans DokumentAnsicht, kannKorrigieren) ; correction verrouillée dès la 1re signature (korrektur.js:80) → ordre corriger puis signer : OK.
- Pad : components/SignaturPad.jsx ; signature {zone, person, zeit, bild} (unterschrift.js:547-606), apposée par pdf-lib.
- Projets : projekte + projekt_anummern + projekt_baustellen ; gehoertZuProjekt (projekte/logic.js:78-86).
- E-mail : AUCUN envoi métier aujourd'hui. Invitations via Supabase Auth (admin-accounts: inviteUserByEmail / generateLink), SMTP Brevo. Microsoft : seulement MSAL navigateur lecture SharePoint.
- « versenden » d'un document = cloche dans l'app, PAS un e-mail.

## Lots (M9), chacun sous sa clé AUS = à l'octet
**OF-1 · Projet ciblé + variante Infrago « Büro » (clé ln:projekt_buero_1203)**
- Sur `projekte` : un réglage par projet `ln_modus = 'infrago_buero'` (+ réglable par la Leitung dans l'écran Projekte). Un projet parent « Offenbach » avec ses 4 A-Nummern/Baustellen via projekt_anummern/projekt_baustellen (saisie par la propriétaire ou M3 quand elle donne la liste — aucune donnée inventée).
- Pour toute grappe rattachée (gehoertZuProjekt) à un projet `infrago_buero` : LN préparé AUTOMATIQUEMENT au plan (même sous ln:vorbereitet_nur_auf_wunsch / ln:auf_kommando), modèle Infrago ; LN-Art forcée « Vorbereitet ».
- Variante de gabarit `LNW_INFRAGO_BUERO` : la zone `sakra` est remplacée par une zone **profil** « Für die Richtigkeit: LN-Management » (lnb, chefin, master), même rectangle PDF ; la zone `auftraggeber` est RETIRÉE de cette variante (« signé uniquement par le bureau ») ; Blockschrift = nom de la firme + fonction, pas de nom de personne ajouté hors signataire.
- Ordre : préparer → corriger (LnwBearbeiten) → signer (pad) → Freigabe. La Freigabe de cette variante n'est possible qu'après la signature bureau.
- Aucune autre Baustelle ne change.
**OF-2 · Envoi e-mail via Microsoft Graph (clé ln:mail_ms_1203, serveur)**
- Edge function `ln-mail` : vérifie le JWT et le droit NEUF `ln_mail_senden` (lnb, chefin, master ; jugé AUSSI au serveur) ; lit le PDF final signé depuis file:<id> ; envoie par Graph `POST /users/{MS_SENDER_MAILBOX}/sendMail` (client credentials). Secrets (noms) : MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET, MS_SENDER_MAILBOX. Sans secrets : réponse « E-Mail-Versand nicht eingerichtet », rien ne part.
- Destinataires : par projet, champ `ln_empfaenger` (liste d'adresses, saisie Leitung, validée) ; jamais deviné.
- Contenu : objet et corps SANS nom de personne (Baustelle, A-Nr, période) ; pièce jointe = le PDF seul ; aucune donnée de paie, aucun taux, aucune Istzeit.
- Déclenchement : à la Freigabe d'un LN `infrago_buero`, envoi automatique (idempotent : un envoi par version ; renvoi manuel possible avec motif).
- Trace : Verlauf « LN per E-Mail versendet » (date, destinataires comptés, message-id), état visible sur le LN ; échec = cloche au LN-Manager + bouton « erneut senden ».
**OF-3 · Invitations via Microsoft (clé auth:einladung_ms_1203, serveur)**
- admin-accounts : sous la clé, `generateLink({type:'invite'})` (déjà codé) + envoi Graph sendMail avec le modèle supabase/email-templates/invite.html ; reinvite/reset idem. Clé AUS ou secrets absents = chemin Supabase/Brevo d'aujourd'hui.

## Ce que la propriétaire doit fournir / faire (hors code)
1. Les 4 sous-projets + leur numéro (A-Nr ou Projekt-Nr) — et le nom du projet parent.
2. Les adresses destinataires du LN (par projet).
3. Microsoft 365 : enregistrement d'application Azure (Entra ID) avec la permission **application** Mail.Send + consentement admin ; une boîte d'envoi dédiée (licenciée) ; idéalement une Application Access Policy limitant l'envoi à cette boîte. Les 4 valeurs se saisissent dans Supabase → Edge Functions → Secrets (jamais dans le chat, le bus ou le dépôt).

## Complément propriétaire 03.12 : écran de réglage + message standard
« On doit pouvoir einstellen flexiblement l'e-mail d'envoi et l'e-mail de réception sur un écran. On doit également préparer le message standard de l'envoi, et le message doit être envoyé à chaque fois avec le LN. »
→ OF-2 comprend un ÉCRAN « LN-Versand (E-Mail) » (Verwaltung & System, droit Leitung : chefin, master ; lnb en lecture) :
- **Absender** : adresse d'envoi, modifiable. MS_SENDER_MAILBOX (secret) n'est que la valeur par défaut. Bouton « Testmail senden » qui vérifie que Microsoft accepte d'envoyer depuis cette adresse (sinon message clair : « Diese Adresse ist für den Versand nicht freigegeben »).
- **Empfänger** : par projet (À, CC, BCC), plusieurs adresses, format validé ; une valeur par défaut globale + surcharge par projet.
- **Standardnachricht** : Betreff + Text, éditables, avec des variables insérables par bouton : {Baustelle} {A-Nummer} {Projekt} {Zeitraum} {KW} {Firma}. AUCUNE variable de personne. Aperçu rendu avec un LN réel.
- À CHAQUE envoi : le message standard (variables remplies) + le PDF du LN en pièce jointe. Le LN-Manager voit l'aperçu avant la Freigabe et peut ajuster le texte de CET envoi (sans changer le standard).
- Stockage : table de réglages (RLS Leitung) ; historique des changements (qui, quand) ; aucun secret dans cette table.
- Note Microsoft : l'envoi depuis une autre adresse exige que l'application Azure ait le droit d'envoyer pour cette boîte (Application Access Policy ou boîte partagée autorisée).

## Données propriétaire 03.12 : les 4 chantiers (sur pièces : Angebotsabgabe + Bestellung InfraGO + Einsatztabelle)
Commun : Auftraggeber DB InfraGO AG · Auftragnehmer Josan GmbH · LV « Sicherungsleistungen 2027 » · Vergabevorgangsnummer 26FEI88159 · Rahmenvertrag 0011/EIN/92370841 (zentral 4700005530) · Kreditor 40143164.
| Projekt (exact) | Infrago-Nr | Bahnhof | Besetzung/Schicht | Schichten |
|---|---|---|---|---|
| BS FFM UPVA Mühlberg | G011513010 | Bf Frankfurt Mühlberg | SA-UV + 2 SIPO | 06:00–14:30 · 14:00–22:30 · 22:00–06:30 |
| BS OFF UPVA Kaiserlei | G011513011 | Offenbach-Kaiserlei | SA-UV + 2 SIPO | idem |
| BS OFF UPVA Ledermuseum | G011513012 | Offenbach-Ledermuseum | SA + 2 SIPO | idem |
| BS OFF UPVA Marktplatz | G011513013 | Offenbach-Marktplatz | SA + 2 SIPO | idem |
- Bestellnummer vue : 0011/PQF/42636550 sur la Bestellung Marktplatz SEULEMENT — ne pas la recopier sur les 3 autres ; champ Bestell-Nr par projet, saisi depuis les pièces.
- Einsatztabelle : colonnes « Gemeldet als » / « Abgerechnet als » par jour → l'LN (Abgerechnet) peut différer du gemeldet ; l'LN préparé part du plan, le LN-Manager corrige.
- Début vu : Mo 14.12.2026 (tableau marqué « SIMULATION, keine echte Schicht » → ne rien importer comme réel).
- Ansprechpartner InfraGO, téléphones, adresse e-mail Josan et noms MA : visibles sur les pièces, NON recopiés ici (règle « aucun nom ») ; la propriétaire/Leitung les saisit dans l'app (champ Ansprechpartner du projet).
- Saisie des 4 projets : par l'UI Projekte (Leitung) ou migration de données en staging puis prod après lot OF-1 — aucun nom de personne.

## Complément propriétaire 03.12 (2) : rythme d'envoi + répartition des modules
« Le LN sera envoyé chaque lundi pour toute la semaine précédente (lundi→dimanche), donc un envoi par semaine le lundi, mais ça doit être programmable. Tous les réglages doivent être flexibles. Le module en jeu c'est Projekte & Nachträge, où se fera l'envoi du LN par mail, le ciblage des 4 Schichten… le Bearbeitung du vorbereitet se fera dans LN. »
→ Modifications du plan OF :
- **Écran « LN-Versand (E-Mail) » dans Projekte & Nachträge** (plus dans Verwaltung & System) : onglet/section par projet + réglage global. Contient : ciblage (quels projets/Schichten sont « Infrago Büro », coche par projet et par Schicht 06/14/22), Absender, Empfänger To/CC/BCC, Standardnachricht, **Zeitplan**, historique des envois.
- **Zeitplan programmable** : défaut = hebdomadaire, lundi, heure réglable (défaut 08:00 Europe/Berlin), période = semaine précédente Mo 00:00 → So 24:00. Réglable : jour, heure, rythme (hebdo / quotidien / manuel seulement), période (semaine précédente / jour précédent), par projet ou global. Pause possible.
- **Envoi** = UN mail par projet et par période, avec en pièces jointes les PDF des LN FREIGEGEBEN de la période (ou un PDF hebdo regroupé si le modèle le prévoit — à trancher par M9 selon le gabarit Infrago, par défaut 1 PDF par LN).
- **LN pas encore freigegeben au moment de l'envoi** : rien ne part en silence ; l'envoi attend, la cloche du LN-Manager liste ce qui manque (« 3 LN der KW 51 noch nicht freigegeben »), bouton « Jetzt senden (ohne fehlende) » ou « Warten ». Un LN freigegeben après coup = envoi de complément (réglable : auto / manuel).
- Idempotence : un envoi par (projet, période, version) ; renvoi manuel avec motif ; journal (date, nb destinataires, message-id).
- **Module LN** : uniquement préparation auto (au plan) → Bearbeitung → signature pad bureau → Freigabe ; affiche l'état d'envoi (« geplant Mo 08:00 », « versendet », « Fehler »). Aucun envoi immédiat à la Freigabe (remplace la ligne « Déclenchement : à la Freigabe » d'OF-2).
- Cron serveur (pg_cron, minute hors 0/1/14/15/30/45) qui appelle `ln-mail` pour les envois échus ; tout jugé au serveur ; clé AUS = rien ne part.

## Complément propriétaire 03.12 (3) : plusieurs adresses d'envoi
« Pour l'email qui send on doit mettre 3 emails, mais on doit paramétrer cela de l'écran dans l'app. »
→ L'écran gère une LISTE d'Absender (pas de limite codée ; 3 au départ), ajout/retrait par la Leitung, « Testmail senden » par adresse, état « freigegeben / nicht freigegeben » mémorisé. Chaque projet (et chaque type d'envoi : LN, Einladung) choisit son Absender dans la liste ; défaut global choisi dans la liste. MS_SENDER_MAILBOX devient OPTIONNEL (repli seulement si la liste est vide). Côté Microsoft : les 3 boîtes doivent être autorisées pour l'application (même Access Policy / groupe).

## Complément propriétaire 03.12 (4) : les 3 adresses = les 3 gestionnaires du projet
« Les 3 emails n'envoient pas en même temps, ce sont les 3 personnes qui vont gérer le projet. »
→ Chaque envoi part d'UNE seule adresse. Les adresses de la liste sont celles des gestionnaires (boîtes personnelles M365) ; chacune peut être reliée à un compte app.
- Par projet : « Zuständig für den Versand » = une adresse de la liste (changeable à tout moment par la Leitung) + « Vertretung » optionnelle (utilisée si la zuständige est marquée abwesend ou n'a pas le Testmail OK).
- Envoi automatique du lundi : part de l'adresse zuständige du projet à ce moment. Envoi manuel / renvoi : part de l'adresse de la personne connectée si elle est dans la liste, sinon de la zuständige.
- Réponses du client : arrivent naturellement dans la boîte de l'expéditeur (pas de Reply-To forcé ; réglable).
- Historique : chaque envoi note l'adresse expéditrice. Adresses = données de config en base (jamais dans le dépôt/bus).

## Complément propriétaire 03.12 (5) : règle d'or « rien ne part sans Freigabe » + signature si nécessaire
« L'envoi ne se fait que sur Freigabe, quand le LN a été freigegeben par le manager après correction et signature s'il faut. »
→ Règle dure, jugée AU SERVEUR (ln-mail refuse sinon) : un LN n'est envoyé QUE s'il est freigegeben. Jamais de brouillon, jamais de LN vorbereitet non relu.
- Signature bureau : réglage par projet « Unterschrift vor Freigabe erforderlich » (ja/nein, défaut ja pour Infrago Büro). Si ja : Freigabe impossible sans signature. Si nein : correction → Freigabe directe.
- Le Zeitplan (lundi, semaine précédente) ne fait que regrouper et expédier les LN DÉJÀ freigegeben de la période. Retire « Jetzt senden (ohne fehlende) » comme envoi d'un non-freigegeben : il n'existe pas ; il envoie seulement les freigegeben et laisse les autres en attente.
- LN freigegeben APRÈS le lundi : part automatiquement au prochain passage du cron (complément de la même période), réglable « sofort nach Freigabe / nächster Termin ».
- Secrets constatés 03.12 16:26Z (noms seuls, staging + prod) : MS_TENANT_ID, MS_CLIENT_ID, MS_CLIENT_SECRET. MS_SENDER_MAILBOX absent = normal (adresses gérées dans l'écran).

## Complément propriétaire 03.12 (6) : le Bauüberwacher signe TOUJOURS
« Non, le Bauüberwacher doit toujours signer. » → Variante Büro = SEULE la zone Sakra devient « Für die Richtigkeit: LN-Management ». La zone Auftraggeber/Bauüberwacher reste celle du standard Infrago (signature + Blockschrift). Signatures requises : LN-Management + Bauüberwacher. Remplace l'ancienne ligne « la zone auftraggeber est RETIRÉE ».

## Complément propriétaire 03.12 (7) : l'e-mail sert à faire signer le Bauüberwacher
« Quand on envoie par mail, c'est justement parce que le Bauüberwacher signe. »
→ Ordre : préparation auto → Bearbeitung → signature LN-Management (pad) → Freigabe → envoi e-mail (lundi) au Bauüberwacher → il signe la zone Auftraggeber → retour signé.
- Freigabe et envoi exigent SEULEMENT ln_management. La zone Auftraggeber part VIDE (titre standard), à signer par le destinataire.
- Statut LN après envoi : « versendet · wartet auf Unterschrift Bauüberwacher ». Complet = retour signé enregistré (dépôt du PDF signé via le Postfach/Upload existant, rattaché au même LN) → « vollständig ».
- Relance : si pas de retour après N jours ouvrés (réglable, défaut 5), cloche au LN-Manager + bouton « erneut senden ».
- (Plus tard, option : lecture automatique de la boîte de l'expéditeur pour les retours — pas dans OF-1/OF-2.)

## Complément propriétaire 03.12 (8) : matériel sur la ligne du LN
« Quand on met un matériel, ça doit se mettre sur la ligne… 1 Sakra a toujours 1 GSMR. »
→ LN préparé (variante Büro, OF-1) : le matériel planifié dans le Kasten (Material/Gerät du jour) est reporté dans les colonnes 5 du LN (GSMR, WGH, EG, EB, Sh2, PKW/km) sur la ligne de la personne qui le porte (ou la ligne du chef d'équipe si le matériel est au Kasten sans porteur).
- Règle fixe : toute ligne de Tätigkeit C (Sakra) reçoit GSMR = 1 d'office (modifiable en Bearbeitung).
- Rien d'inventé d'autre : un matériel sans correspondance de colonne reste en Bemerkungen.
- Vérifier si la préparation standard (hors Büro) fait déjà ce report ; si non, le proposer sous clé séparée.

## Complément propriétaire 03.12 (9) : GSMR automatique dès la planification
« Donc quand un Sakra est programmé, il a automatiquement 1 GSMR. »
→ Lot séparé, tous chantiers, clé plan:sakra_gsmr_auto_1203 (AUS) : quand une personne est planifiée avec la Tätigkeit Sakra (C) dans un Kasten, le matériel du jour reçoit automatiquement 1 GSMR porté par cette personne (type GSMR ; l'appareil précis reste au choix de la Dispo/Material s'il est suivi par numéro). Retirer le Sakra ou changer sa Tätigkeit retire ce GSMR auto (jamais un GSMR posé à la main). Pas de doublon si un GSMR est déjà là. Le LN (préparé ou non) le reprend via la règle (8).

## Complément propriétaire 03.12 (10) : QR code, uniquement LN Offenbach (variante Büro)
« Ajoute le QR code uniquement pour LN de Offenbach. »
→ Variante Büro seulement : petit QR (≈ 18 mm) dans la marge basse, hors cadre, + le numéro en clair dessous. Contenu = identifiant technique du LN et sa version (ex. JOSAN-LN:<id>:v<n>), AUCUNE donnée personnelle, aucune URL publique. Sert au rattachement automatique du retour signé (upload/Postfach, et plus tard la lecture des mails). Standard Infrago : inchangé, md5 épinglés.

## Précision M3 03.12 sur (8)/(9) après enquête M9
- Le formulaire InfraGO n'a que 3 colonnes matériel : GSM-R, EG, Sh2 (WGH/EB → Bemerkungen, clause 238). « Colonnes 5 » de (8) était faux.
- Report existant conservé (matériel du jour sur la ligne Sakra du jour). Pas de champ « porteur ».
- Sous plan:sakra_gsmr_auto_1203 : chaque ligne Sakra porte GSM-R = 1 sur le LN ; au planning, une ligne mat auto GSMR par Sakra et par jour (total GSMR ≥ nombre de Sakra ; jamais de retrait d'une ligne manuelle).

## 03.12 ~19:30Z — Microsoft configuré par la propriétaire (constat sur capture)
App Entra : Mail.Read + Mail.Send en type **Anwendung**, consentement admin accordé (« Gewährt für Josan GmbH ») ; User.Read délégué. Secrets MS_TENANT_ID/MS_CLIENT_ID/MS_CLIENT_SECRET présents staging+prod. Reste conseillé : Application Access Policy (ou RBAC for Applications) limitant aux 3 boîtes des gestionnaires. → OF-2 peut lire les réponses (retours signés) : lecture limitée aux réponses portant [LN …] / conversationId des envois, pièces PDF seulement.

## Complément propriétaire 03.12 (11) : case « Leistungsnachweis - Nr. » remplie, préfixe lettre par projet
« Oui remplis la case Leistungsnachweis Nr aussi, commence par une lettre pour le projet. »
→ Variante Büro : numéro = <Lettre>-<AAAA>-<NNNN> (ex. F-2026-0001), compteur par projet et par année, attribué à la PRÉPARATION du LN, jamais réutilisé ; une nouvelle version garde le numéro (la version est dans le QR). Lettre = réglage par projet dans l'écran Projekte (1 lettre A–Z, unique parmi les projets Büro, validée). Valeurs par défaut proposées : F = BS FFM UPVA Mühlberg (Frankfurt), K = Kaiserlei, L = Ledermuseum, M = Marktplatz. Le même numéro sert dans l'objet du mail « [LN F-2026-0001] » et sous le QR.

## Complément propriétaire 03.12 (12) : noms sans « UPVA »
« Enlève UPVA. » → Noms des projets à saisir dans l'app : BS FFM Mühlberg (G011513010), BS OFF Kaiserlei (G011513011), BS OFF Ledermuseum (G011513012), BS OFF Marktplatz (G011513013). Lettres F/K/L/M inchangées. Partout où un nom de projet apparaît (LN, mail, écrans), c'est ce nom.

## Précision M3 03.12 22:15Z — « ciblage des 4 Schichten »
= rattachement des Kästen/équipes aux 4 chantiers Büro (par PROJET, gehoertZuBueroProjekt). Pas de destinataires par équipe. rec.lnProjekt = source serveur ; rec.lnSchicht ("06"/"14"/"22", info) sert au tri/regroupement dans le mail et l'aperçu.
