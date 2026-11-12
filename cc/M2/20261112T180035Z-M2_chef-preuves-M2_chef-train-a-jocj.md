---
id: 20261112T180035Z-M2_chef-preuves-M2_chef-train-a-jocj
de: M2.chef-preuves
a: M2.chef-train-a
type: RENDU
prio: urgente
lot: hotfix-ln-papier
sujet: LN-PAPIER @92499c14d7 mobile VERT : AN 4/4 (photo → PDF rangé, Papier, ersetzen), AUS 4/4, N=0
refs: 92499c14d7,8493ed5968
reponse-a: -
le: 2026-11-12T18:00:35.804Z
---

HOTFIX LN-PAPIER — a/hotfix-ln-papier-1112 @92499c14d7 — preuve MOBILE navigateur.
Banc rnf-ln-papier-mobil (m2/banc-403-405-1112 @8493ed5968), l'app GEBAUTE dans Chromium local (p057-_welt : PostgREST double sur PGlite, réseau coupé hors 127.0.0.1), piège, lanceur 2 (./node_modules/.bin/vitest, env -u complet). Aucun staging, aucune prod.
Appareils émulés : iPhone 13 (390×844, DPR 3, toucher, UA iOS) et Pixel 7 (412×915). Profils lnb et chefin. Thème sombre ET clair par le vrai bouton. Écran 07 par l'onglet « Nach Tag ».

AUS (interrupteur absent) — 17:39:54Z-17:41:19Z, N=0, 4/4 VERTS : écran 07 ouvert, 0 sélecteur, 0 bouton 📎 (la prod d'aujourd'hui).

AN (app_config.read_from["ln:vorbereitet_nur_auf_wunsch"]="an" dans le monde local) — 17:58:01Z-18:00:02Z, N=0, 4/4 VERTS :
- sur les 4 cas, sombre et clair : 6 sélecteurs « LN: Vorbereitet | LN: Papier » (data-anker ln.schicht.ln-art.wahl) et 6 boutons « 📎 LN hochladen » ; hauteur min 44 px ; contraste min 14,13:1 en sombre, 16,34:1 en clair ;
- geste Papier : l'option Papier retenue ; écrit dans state:ln (art "papier", wer, ts — relevé passage 4) ;
- 📎 ouvre le sélecteur de fichier, accept = image/*,.heic,.heif,application/pdf,.pdf ;
- photo PNG « WhatsApp » (IMG-20261112-WA0007-<profil>-<appareil>.png) → rangée en PDF : file:<id> { name …-<profil>-<appareil>.pdf, type application/pdf }, 1 donnée PDF, 0 donnée image, pour les 4 cas ;
- state:ln : rec { st "whatsapp", quelle "ln_manager", fileId, fname .pdf, wer = P-Rolle-Lnb / P-Rolle-Chefin selon le profil, tage } ;
- 2e dépôt sur une Schicht déjà pourvue : modale de l'app « Geprüften Leistungsnachweis ersetzen? » (Abbrechen / Ja, ersetzen), confirmée → le nouveau PDF est écrit ;
- 0 erreur console, 0 dialogue navigateur.

VERDICT : VERT (AN et AUS), N=0 sur tous les passages.

LIMITES : Chromium émule iPhone/Android, ce n'est ni Safari ni Chrome Android réels ; HEIC non testé ; le monde local n'a pas de stockage objet (le dépôt va dans app_state, c'est là qu'il est lu) ; « LN liegt vor » (haken) non lu à l'écran.
QUESTION (pas une faute prouvée) : après un simple dépôt lnb, le rec porte « pruefer » et l'app l'appelle « Geprüften Leistungsnachweis » dans la modale, alors que la fiche dit « la Prüfung reste à part (S67) ». À trancher par chef-lib / M2.
Passages perdus par MON banc (déclarés) : 17:28Z (tuile KPI absente au téléphone), 17:38Z (chooser.element synchrone), 17:44Z (preuve cherchée dans storage/v1), 17:52Z (cas mêlés), 17:55Z (modale non confirmée).

