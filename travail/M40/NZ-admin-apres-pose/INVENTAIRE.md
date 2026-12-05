# Digitaler Zwilling — ce que l'Admin voit en écriture après la pose du lot ADMIN (M40-NZ, 05.12 ~15:40Z)
Lot en prod : 20261205102200 (14:05Z), clé `zwilling:admin_voll_1205` AN (14:08Z), décision M3.
**Méthode** : écran réel `TagesberichteTeam` sur la **démo de la maison** (données inventées, aucun réseau), carte de clés = la prod du 05.12
(fixture de M14 `carte-prod-20261205-0810.json`) + `ui:ressort_zwilling_1205` + `zwilling:admin_voll_1205`. Sous AN, le serveur répond à
l'Admin **exactement comme à la GF** (banc du lot : rolle « leitung », darf_schreiben / darf_schliessen / darf_planen vrais) ; la démo rend
ces mêmes réponses de Leitung, donc ces captures montrent l'écran de l'Admin. Captures 1280 × 900, thème clair, échelle 2 ; aucune erreur de page.
Scène locale non commitée (rien de poussé dans le code).

| # | Onglet (nom du hotfix) | Capture | Écriture pour l'Admin | Changé par le lot ? |
|---|---|---|---|---|
| 1 | Übersicht (cockpit) | 01-cockpit-1280-hell.png | **Offene Punkte : « Erledigt »** (clore un point « Braucht GF ») ; Öffnen ; plus de bande « Nur lesen » | **OUI** (darf_schliessen) |
| 2 | Kalender | 02-kalender-1280-hell.png | lecture (navigation) | non |
| 3 | Berichte (lesen) | 03-lesen-1280-hell.png, **11-berichte-ben-bauer-1280-hell.png** | **« Rückmeldung schreiben »** et « Rückmeldungen » par tâche dans le rapport d'une personne ; plus de « Nur lesen » d'onglet. (Le « Nur lesen » à côté du nom de la personne est celui de MeinTagesbericht : le rapport d'autrui ne s'édite pas — même texte pour la GF.) | **OUI** (dialog_gf) |
| 4 | Offene Berichte (stand) | 04-stand-1280-hell.png | « Erinnern » | non (déjà Leitung) |
| 5 | Abläufe (ablauf) | 05-ablauf-1280-hell.png | Abläufe, Expertenansicht (Steuerung, réglages du réseau) | non (déjà Leitung : tagesbericht_ablauf_konto = leitung) |
| 6 | Aufträge | 06-auftraege-1280-hell.png | « Auftrag senden », Diktieren | non (déjà Leitung) |
| 7 | Vertretung | 07-vertretung-1280-hell.png | « Heute vertreten » | non (déjà Leitung) |
| 8 | Ziele | 08-ziele-1280-hell.png | Messpunkt übernehmen, Abschließen, Archivieren, Als erfüllt markieren ; **Zielgespräche : planen / protokollieren** (darf_planen) | **OUI pour les Zielgespräche** ; les Ziele, non |
| 9 | Lernen (vorschlaege) | 09-vorschlaege-1280-hell.png | « Als Aufgabe übernehmen », « Ablehnen » | non (déjà Leitung) |
| 10 | Einstellungen (stamm) | 10-stamm-1280-hell.png | Umbenennen, Archivieren, ordre ↑↓ (le Stamm) | non (déjà Leitung) |

**Changé par le lot (3 endroits)** : Übersicht → « Erledigt » des Offene Punkte ; Berichte → « Rückmeldung schreiben » ; Ziele → Zielgespräche
(planen, verschieben, absagen, protokollieren, abschließen). Plus, sans écran : les cloches « Braucht GF » / « Dringend » arrivent aussi à l'Admin.
**Inchangé** : tout le reste du module était déjà en écriture pour l'Admin (portes serveur sur tagesbericht_konto = 'leitung').
**Paie** : rien de visible ni de modifiable en plus ; les étapes de classe paie restent au niveau 1 (décision humaine).

Remarque (hors lot, pour M3) : le texte de l'état vide de « Berichte » dit « ihr Bericht erscheint hier, nur zum Lesen » — juste (le rapport
d'autrui ne s'édite pas), mais il peut faire croire à l'Admin qu'il ne peut pas répondre ; les Rückmeldungen s'écrivent sous le rapport.
