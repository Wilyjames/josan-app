# Diagnostics des circuits — 07.12 soir (lecture seule, prod 4de960805e) — M3
Base du chantier « tous les circuits » demandé par la propriétaire. Aucun nom, aucune donnée réelle.

## A. Kraftstoff — Tankbelege (correctrices en cours)
- H1 envoi possible pendant la préparation des photos → Beleg absent ou accroché à la demande suivante (KraftstoffAnfrage dateiWaehlen, MeineAnfragen BelegUpload). → m3/hotfix-tankbeleg-ui-1207
- H2 un fichier refusé (HEIC, PDF > ~2,5 Mo) annule toute la sélection ; toast non traduit. → idem
- H3 belegShasLesen retélécharge chaque binaire pour lire sha256 (lenteur à l'envoi). → m3/hotfix-tankbeleg-datei-1207
- H4 réseau faible « en ligne » : 30 s par fichier puis erreur (pas de dateiNachNetzausfallWarten comme Fuhrpark). → ui
- M1 DateiLink : « nicht mehr vorhanden » pour un Beleg pas encore arrivé, compté comme ouvert. → datei
- M2 file hors ligne bloquée à vie par une entrée refusée (files.js break). → datei
- M3 index state:fileindex illisible fait échouer l'envoi (doctrine R21, à arbitrer) ; M4 photos perdues si Android recharge la page.
- Circuit : « Dokument anhängen » de l'Anfrage ≠ Tankbeleg (déposé après l'envoi de l'argent) → phrase d'aide.

## B. Mail / LN Offenbach / invitations
- Deux canaux : Supabase Auth + Brevo (invitations, mots de passe) ; Microsoft Graph via Edge Function ln-mail (LN).
- ln-mail : Testmail, journal ln_mail_versand, cloches d'échec EXISTENT, mais tout derrière la clé ln:mail_ms_1203 (absente = pas d'écran). Déploiement prod de ln-mail NON prouvé (index.ts dit « ni déployée ni planifiée »).
- LN des 4 projets Offenbach : mode « Infrago Büro » par projet (clé ln:projekt_buero_1203, saisie à la main + A-Nummern) ; génération MANUELLE (LNW-Vorbereitung) ; signature bureau ; Freigabe ; envoi AUTOMATIQUE par cron ln-mail (lundi 08:00, semaine précédente) si clés + Absender (Testmail OK) + Empfänger + « aktiv ». Retour signé lu dans la boîte, rappel à 5 jours ouvrés.
- Manque : mise en service (déploiement ln-mail, edge_url, Vault, secrets MS, clés), visibilité du battement cron (ln_mail_uhr lisible service_role seulement), cloche « LN der KW noch nicht erzeugt ».
- Invitations par notre serveur : voie Graph déjà codée (clé auth:einladung_ms_1203, OF-3) — recommandée ; staging d'abord (staging-pruefung-of2-of3.md étapes 10-14).
- À vérifier en prod (lecture seule, noms seulement) : secrets MS, Custom SMTP Auth, clés ln:mail_ms_1203 / auth:einladung_ms_1203 / ln:projekt_buero_1203, edge_url, Vault ln_mail_schluessel, cron ln-mail.

## C. Unterkunft ← Einsatztabelle
- Les écrans lisent bien le plan ; droits OK. Ruptures sur les signaux :
- D1 HAUTE le dossier de besoin ne couvre qu'UNE semaine (planBedarf.js bedarfTageImKasten) ; semaine suivante « läuft », jamais vue.
- D2 HAUTE une réservation (Belegung) n'éteint pas le besoin (bedarfJeBaustelle + serveur _uk_bedarf_soll ne comptent que les Zuordnungen).
- D3 MOY la cloche ignore l'adresse du Kasten (UnterkunftWaechter + serveur : Stammdaten seules).
- D4 MOY compteur du menu : semaine ouverte seule, sans règles (App.jsx ~4494 — arbitrage M3).
- D5 MOY « Unterkunft freigegeben » au MA envoyé à ma:<Nom> que glocke_empfaenger ne résout pas.
- S1 serveur lit plan:index/plan:week:* alors que l'écran lit les tables ; S2 noms sans NFC ; S3 Prüfung seulement dans un navigateur ouvert.
