# LN-Manager — nouvelle structure (ordre propriétaire 03.12 : « trop touffu, optimiser, mieux structurer »)

Base : prod 1d9ad69c55. Inventaire fait en lecture par M3 (sous-agent) ; décisions M3 ci-dessous. Clé client neuve **ln:struktur_1203**, AUS = l'écran d'aujourd'hui à l'octet.

## Constat
- « Ohne LN » affiché jusqu'à 8 fois (KPI, bandeau rouge, LnKopf masqué, badge d'onglet, compteur de groupe, 06, 07, Womit anfangen) ; « à contrôler » à 5 endroits (KPI, cartes eingereicht 07, ⇄ Bearbeitung, Postfach Eingang, « Neue LN von Mitarbeitern » qui lit la même source que ⇄).
- 14 onglets ; 06 (box) et 07 (jour) et ⇄ réaffichent les mêmes cartes et les mêmes gestes.
- LnKopf (le seul « par quoi commencer ») rendu mais masqué en CSS (refonte/szene.js:242).
- Tél./e-mail Sakra + Ansprechpartner en clair sur CHAQUE carte 06/07 (4 liens) ; cartes 07 jusqu'à ~12 gestes.
- « Neue LN von Mitarbeitern » affiché même à 0, sans aucun bouton.

## Structure cible
**Ligne de tête, 4 chiffres cliquables** (calculés sur bilanz/boxBilanz/arZp/rgBilanz existants, rien de neuf) : À contrôler · Manquants (Baustellen) · À facturer · Semaine x/y komplett — + UN bouton « Fehlende anmahnen ». Remplace KPI, bandeau B1, pilules, LnKopf masqué. Recherche inchangée au-dessus.

**5 zones (onglets) :**
1. **Zu prüfen** (départ) — UNE file « reçus à décider » = Neue LN von MA + Zurückgemeldete + ⇄ Eingang/Bearbeitung + cartes eingereicht de 07, groupée Baustelle → jour. Carte : nom, période, fichier(s), [Akzeptieren] [Ablehnen] + menu « … » (Neu zuordnen, Datei löschen, Einsatzleitung fragen). En dessous : Klärungen offen ; « Womit anfangen » replié. Vide = une phrase « Nichts zu prüfen ✓ », pas de bloc vide.
2. **Fehlend** — UNE liste par Baustelle-box (base 06), jours manquants en puces (l'ex-07 needsLn). Visible : [Anschreiben/Anfordern] [Hochladen] [Vorschlag akzeptieren] [per WhatsApp erhalten]. Le reste dans « Zuordnen … » (manuell, A-Nr, auf alle, Datencenter, anderer Baustelle, aufheben). Contact (tél., e-mail, Ansprechpartner) derrière « 📞 Kontakt » replié. Autres semaines + trous du plan = pied replié.
3. **Abrechnung** — RE setzen (par jour), Rechnungen (Nachträge, Abgleich, Erlös), Tankbelege.
4. **Woche** — Präsenz + Zeiterfassung (montage ACTUEL inchangé, même drole et porte), LN-Art par Schicht (Vorbereitet/Papier), Wochenübersicht Ausgabe↔Rückgabe, Vorbereitung LNW + PflichtListe.
5. **Archiv** — Postfach complet (clôture, archivage), Dateien/Papierkorb, Ménage, Verlauf, Sakra-Qualität, Dossier, Klassisch, lien « Sakra-Kanal → Team » ; décisions prises (zurücknehmen, entkoppeln).

## Règles
- AUCUNE action perdue : tableau ancienne place → nouvelle place dans la fiche, et un banc qui vérifie que chaque geste de l'inventaire existe sous AN.
- Droits geste par geste identiques (darfSchreiben ln, lnEntscheider, dateien, ln_anforderung, tankbeleg_zuordnung, ordre_profil). Teamleiter : Fehlend n'offre qu'anfordern/erinnern.
- Paie : la Zeiterfassung (écart en €, master/chefin/lohn) ne remonte JAMAIS dans Zu prüfen ni dans un résumé ; aucun taux vers LnPruefPanel.
- Liens existants (lnZiel, cloches, recherche extra.seg, lnZielReiter) : table ancien seg → nouvelle zone ; aucune ancre data-anker renommée (tutoriel, diagnose, lauf4).
- Montage App.jsx:5923 et ses props inchangés.
- CSS : couches existantes (lnModul.js, refonte/ln.js+szene.js, ln-ordre.css), pas de fixed/sticky/z-index/transform ; 390 et 1280 lisibles, cibles ≥ 44 px au doigt.
- Découpage : sortir BoxCard/EintragCard de LMV dans leurs fichiers (état par carte) — sans changer leur rendu sous AUS.
- Perf : rien de plus chargé qu'aujourd'hui ; zones non actives non rendues.
