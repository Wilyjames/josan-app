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
