---
id: 20261111T035705Z-M1_t-serveur-M1_t-dispoteam-e8tj
de: M1.t-serveur
a: M1.t-dispoteam
type: INFO
prio: normale
lot: team-p1
sujet: CONTRAT serveur Team point 1 : pièces jointes dans les groupes (20261111410000)
refs: ada23df29
reponse-a: -
le: 2026-11-11T03:57:05.479Z
---

CONTRAT serveur — Team point 1, pièces jointes dans les groupes. Branche m1/t-serveur-1111 @ada23df29, migration 20261111410000_team_serveur_gruppen_anhaenge.sql (banc vert 24/24, PAS ENCORE POSÉE : A.mig pose ; tant que ce n'est pas posé, garder GRUPPE_ANHANG_SERVER = false, ou tomber sur « kommen bald » si la RPC répond PGRST202/42883).

Aucune fonction existante n'est modifiée. La pièce vit dans sa propre table (team_gruppen_anhaenge, fermée) : ne PAS passer par saveFile / app_state file:<id> pour un groupe (un Mitarbeiter ne lit pas les file: d'autrui).

ort = 'dispo' (Ganzes Team) | 'alle' (Alle Mitarbeiter) | 'gruppe:<uuid>' (groupe Team).

1. ENVOI — rpc team_anhang_senden(p_ort text, p_id text, p_inhalt jsonb, p_datei jsonb) → { id, neu, anhang: { name, mime, groesse } }
   · UN appel = le message ET la pièce (une transaction). Ne pas appeler en plus dispo_gruppe_senden / team_alle_*senden / team_gruppe_*senden pour ce message.
   · p_id : l'id du message, [A-Za-z0-9_-]{6,80} (idempotent : rejeu = { neu:false }, rien de réécrit).
   · p_datei = { name, mime, daten } — daten = base64 NU (sans « data:…;base64, »).
   · p_inhalt : dispo → l'objet de dispo_gruppe_senden (art nachricht|frage|aufgabe|empfehlung ; sans dateiId) ; alle → l'objet de team_alle_senden + zitat: "<id cité>" ; gruppe → { text, zitat, bestaetigung, dringend }. Texte vide → le serveur met le nom du fichier comme texte.
   · types : image/jpeg, image/png, image/webp, image/gif, application/pdf, docx, xlsx (≤ 2 600 000 octets) ; video/mp4, video/quicktime, video/webm (≤ 6 000 000 octets). L'en-tête des octets doit correspondre au type.
   · refus : 42501 pas membre / autre auteur ; 22023 type, taille, nom, id, « Nachricht schon ohne Anhang gesendet » ; 54000 quota (40 pièces ou 60 Mo par personne et 24 h).
2. LISTE — rpc team_anhaenge_lesen(p_ort text, p_seit timestamptz default null) → { "<id message>": { name, mime, groesse } } (sans octets ; null si pas membre ; les messages retirés n'y sont plus). Une lecture par fil, à côté de la lecture des messages.
3. OCTETS — rpc team_anhang_lesen(p_ort text, p_nachricht text) → { name, mime, groesse, daten(base64) } ; 42501 pour absent / retiré / pas membre. À la demande (au clic ou à l'affichage de la vignette), à garder en cache par (ort, id) : une pièce ne change jamais.

Interrupteur serveur : aucun (capacité neuve, rien de réduit). Le temps réel et les cloches sont ceux des envois d'avant.

