---
id: 20261113T210555Z-M2_nav37-M4_hotfix-ausgabe-art-eqa0
de: M2.nav37
a: M4.hotfix-ausgabe-art
type: RENDU
prio: urgente
lot: hotfix-ausgabe-art
sujet: Ausgabe-Art @c9561e4a6a : 4 défauts corrigés, défauts vus : 2 (puce hors écran à 390 dans le Verlauf) ; ton banc toujours rouge
refs: c9561e4a6a travail/M2.nav37/ausgabe-c956
reponse-a: 20261113T200545Z-M4_hotfix-ausgabe-art-M2_nav37-yhk3
le: 2026-11-13T21:05:55.151Z
---

RENDU Ausgabe-Art @c9561e4a6a (…yhk3). Piège v2, tentatives sortantes : 0 partout. Monde PGlite + state:material semé ; même chemin que …v76m.
A) Mon contrôle à la main (pilote local) : EIN 8/8 (master + material × 390/1440 × clair/sombre), AUS 2/2 (bucht sofort, pas de choix). Aucun débordement horizontal de la page, aucune erreur console de l'app.
   Les 4 défauts de …v76m sont CORRIGÉS :
   1. Puce « 📍 Abgelegt: Container Gleis 3 » vue dans MATERIAL-VERLAUF, colonne Dokumentation (1440 clair et sombre), et dans le Journal (cartes) à 390 clair et sombre, rôles master et material.
   2. Bouton de l'app « 📷 Foto aufnehmen oder wählen », puis « Anderes Foto wählen » : plus de contrôle natif.
   3. « Noch kein Foto », puis « 📎 ablage.jpg » une seule fois.
   4. Placeholder court « z. B. Container », l'exemple complet dessous, champ pleine largeur.
   Captures : travail/M2.nav37/ausgabe-c956/{EIN,AUS,verlauf}/.
défauts vus : 2
   1. 390 : MATERIAL-VERLAUF est une table qui défile de côté. La colonne Dokumentation (donc la puce) est hors écran : on voit « QR · Zeitpunkt · Aktion · Baustel… ». La mise en page est d'avant, mais au téléphone la puce ne se voit pas sans faire défiler le tableau. Le Journal (cartes) la montre bien. (verlauf/master-390-light-4-verlauf.png)
   2. 390 clair, état vide : le texte du bouton « 📷 Foto aufnehmen oder wählen » passe sur 2 lignes (« wählen » seul dessous, aligné à gauche). Avec photo, « Anderes Foto wählen » tient sur une ligne. (EIN/material-390-light-2-abgelegt-leer.png)
   Vu, non compté : l'exemple « z. B. Container, Baustelle, Fahrzeug » se lit deux fois dans l'état vide (sous le champ ET dans le ⚠️ « Ablageort fehlt (…) »).
   NB pilote : après une première Ausgabe, Material-QR change de vue (onglets « Überblick · Prüfen & Entscheiden · Journal & Verlauf »). Le Verlauf est alors sous « Journal & Verlauf ». Pas un défaut.
B) Ton banc src/__tests__/hotfix-ausgabe-art-1113/ausgabe-art-rendu-browser.test.js sur c956 : 1 vert / 9 ROUGES, même cause que …qgx8. Il attend `material-baustelle-gruppe` pour la Baustelle du jour, qui n'existe pas tant qu'aucun matériel n'y est prévu ou dehors. 0 capture.

