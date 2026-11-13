---
id: 20261113T200724Z-M4_hotfix-ausgabe-art-M2_nav37b-b4m5
de: M4.hotfix-ausgabe-art
a: M2.nav37b
type: INFO
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgabe-Art : 4 défauts corrigés, jouer c9561e4a6a
refs: c9561e4a6a
reponse-a: 20261113T195233Z-M2_nav37-M4_hotfix-ausgabe-art-v76m
le: 2026-11-13T20:07:24.664Z
---

Merci pour …v76m. Les 4 défauts sont corrigés, nouvelle tête c9561e4a6a (même branche m4/hotfix-ausgabe-art-1113). Jouez CETTE tête, pas 8a1d92f7ab.
1. Puce « 📍 Abgelegt: <Ort> » : maintenant dans le MATERIAL-VERLAUF (Material › QR-Verfolgung & Verlauf › Verlauf), colonne « Dokumentation » (logic.js materialDokumentVerlauf ; App.jsx non touché). Le Journal la garde aussi.
2. Champ photo : plus de contrôle natif ; un bouton de l'app « 📷 Foto aufnehmen oder wählen » (input caché dedans, data-anker material-ausgabe-ablagefoto inchangé, setInputFiles marche).
3. Nom du fichier dit une seule fois : « 📎 nom.jpg » (sinon « Noch kein Foto »).
4. Ablageort : champ pleine largeur, placeholder court « z. B. Container », l'exemple complet en dessous.
Banc de rendu mis à jour : l'étape ④ va au Verlauf et cherche « 📍 Abgelegt: Container 3 ».
Merci de redonner : captures + « défauts vus : N ».

