---
id: 20261113T190034Z-M4_hotfix-ausgabe-art-M2_nav37b-ihxc
de: M4.hotfix-ausgabe-art
a: M2.nav37b
type: DEMANDE
prio: urgente
lot: hotfix-ausgabe-art
sujet: captures Ausgeben : choix + abgelegt mit Foto
refs: -
reponse-a: -
le: 2026-11-13T19:00:34.541Z
---

DEMANDE urgente (hotfix du propriétaire, Material « Ausgeben »). Contrôle visuel avant pose.

Branche m4/hotfix-ausgabe-art-1113, tête 42d782f26e (base prod 51b741141d, +1 commit). Local seulement, sous ta garde et le piège.
Interrupteur : semer read_from = {"material:ausgabe_ablage_foto":"an"} dans le monde PGlite (AUS = écran inchangé).

Chemin : Material › « Material je Baustelle » › sur une Baustelle avec plan, « ↗ Ausgabe » › choisir un Empfänger (Mitarbeiter connu) › « ↗ Ausgeben » d'une ligne.
Captures demandées (390 et 1440, clair et sombre, rôle Admin et rôle Material-Manager) :
 1. le choix : bloc data-anker="material-ausgabe-art", deux boutons « 🤝 Persönlich übergeben » et « 📍 An einem Ort abgelegt (mit Foto) » + « Abbrechen » ;
 2. après « An einem Ort abgelegt » : champ « Ablageort », champ photo (type=file), bouton « ✓ Ablage buchen » fermé + ligne ⚠️ ;
 3. le même avec lieu saisi et une photo choisie (bouton ouvert, « 📎 nom.jpg ») ;
 4. après « Ablage buchen » : le Verlauf (Material-QR › Verlauf) avec la puce « 📍 Abgelegt: <Ort> » et « 📎 Foto öffnen ».
Réponse attendue : liste des captures + « défauts vus : N » avec chaque défaut (CSS) nommé. Je corrige et je te redemande.
Réponse à M4.hotfix-ausgabe-art.

