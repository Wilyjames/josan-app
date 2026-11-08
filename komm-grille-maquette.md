# KOMM Dispo · grille de conformité maquette (C.rel-k4)

Source : `coord/uebergabe:maquettes/kommunikation/`, identique au zip de Wilfrid. Captures de référence 1440 et 390 en pleine page dans `komm/shots/`.

Règle de la maquette (index.html) : « Gleicher Inhalt wie in der Produktion, neue Darstellung. Navigationsleiste und Kopfzeilen bleiben. »
- Team remplace Mitteilungen, Anträge et Showroom.
- Concept « Arbeitsliste » sur WhatsApp, Bestätigungen, Durchführung et Abwesenheiten :
  - pas de tableau de bord, mais une tête calme ;
  - « Womit anfangen » ;
  - une barre de flux horizontale (étapes numérotées) ;
  - une ligne par cas, et une fiche au clic qui porte toutes les actions.
- « Team online » et « Josan denkt mit » sont intégrés en bas des écrans.
- Chaque bouton passe par une confirmation, puis montre son résultat.

## Commun aux 4 écrans « Arbeitsliste »

| Élément | Attendu |
|---|---|
| Rangée supérieure | Kommunikation · Team · WhatsApp · Bestätigungen · Durchführung · Abwesenheiten (onglet actif en pastille dorée) |
| Tête | Eyebrow « KOMMUNIKATION », un H2, une ligne de chiffres, puis 2 à 4 boutons (le premier en navy) |
| Bloc TEAM ONLINE | « Gerade niemand sonst verbunden » et le bouton « Team & Nachrichten » |
| Bloc WOMIT ANFANGEN | Groupes (OFFEN n / ABGELEHNT n…) ; chaque ligne porte un point de couleur, le MA, les Einsätze, une pastille d'état et « Öffnen › » |
| Barre de flux | Étapes numérotées 1·2·3(·4·5), avec compteur ; l'étape active est surlignée (`data-step`) |
| Fiche au clic | `fb-sh` / `fb-dlg` : chaque action passe par un dialogue de confirmation (Abbrechen / Bestätigen), puis par un résultat |
| Pied « JOSAN DENKT MIT » | Phrase, compteur, « Lage öffnen » |
| Barre du bas | Titre de l'écran et sélecteur « KW nn · jj.mm–jj.mm.aa ▾ » avec ‹ › |
| viewAs | Aucune lecture `auth.uid()` au nom du compte connecté ; actions désarmées en Nur-Ansicht |

## 1. Kommunikation (10-Team.html), la page d'accueil du module
- H2 « Kommunikation ». 5 cartes : Team (*neu*, « Der Chat auf der ganzen Seite »), WhatsApp, Bestätigungen, Durchführung, Abwesenheiten, chacune avec sa phrase.
- « ☆ » et « 🔗 Link kopieren ».

## 2. WhatsApp (11-WhatsApp.html)
- Tête : « Der Wochenplan für WhatsApp. 28/29 gesendet · 25/29 bestätigt ».
- Boutons de tête : 📨 Plan an alle senden · ⏰ Unbestätigte erinnern (n) · Alle Texte kopieren · TXT.
- Flux : 1 Offen & abgelehnt · 2 Empfänger · 3 Nachricht & Tage (`step=offen|empfaenger|nachricht`).
- Empfänger der Woche : un groupe ✓ BEST. n, une ligne par MA.
- Panneau « Nachricht an MA-n » :
  - pastille d'état ;
  - « n Einsätze · Tel » ;
  - boutons ↩ zurücknehmen · Kopieren · WhatsApp · 🖼 Als Bild senden ;
  - « BESTÄTIGUNG JE TAG ZURÜCKNEHMEN » (Tag / état / ↩ Tag zurücknehmen) ;
  - aperçu Text | 🖼 Bild du message réel, dans la langue de la Personalakte.
- Dialogues :
  - « Einsatzplan an alle Eingeplanten senden? » ;
  - « Bestätigung zurücknehmen? » ;
  - « Bestätigung dieses Tages zurücknehmen? ».
- Phrase de renvoi : « Erinnern und manuell erfassen geschieht bei den Bestätigungen ».

## 3. Bestätigungen (12-Bestätigungen4.html)
- Boutons de tête : ⏰ Alle erinnern (n).
- Flux : 1 Nicht bestätigt n · 2 WhatsApp-Validierung · 3 Planungs-Fälle · 4 Entschieden · 5 Stand der Woche (`step=offen|wa|faelle|ent|stand`).
- Sections :
  - WER HAT NICHT BESTÄTIGT (n) ;
  - WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG (n) ;
  - PLANUNGS-FÄLLE (n) ;
  - ENTSCHIEDEN (n) ;
  - Stand der ganzen Woche.
- Filtres : Nur unbestätigte zeigen | Alle · Noch nicht vollständig | Vollständig bestätigt.
- Fiche : ✓ Ganze Woche bestätigt · ✕ Ganze Woche abgelehnt · 💬 Rückmeldung erfassen · WhatsApp · « Schicht nicht bestätigt › ».
- Dialogue : « Unbestätigte erinnern? ».

## 4. Durchführung (13-Durchführung.html)
- Boutons de tête : ✓ Alle offenen als durchgeführt bestätigen.
- Flux : 1 Durchführung feststellen n · 2 Präsenz-Kontrolle · 3 Zeiterfassung (`step=fest|praesenz`, puis la vue Zeiterfassung).
- Sections :
  - Schicht nicht bestätigt ;
  - BEENDETE SCHICHTEN (n) ;
  - PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT, avec des cartes par Baustelle.
- Fiche :
  - ✓ Durchgeführt · ✗ Nicht durchgeführt ;
  - 🟢 anwesend · 🔴 abwesend ;
  - ✓ Situation bestätigen · 🔒 Kontrolle abschließen ;
  - Alle anwesend · Planzeiten übernehmen · Kasten durchgeführt ;
  - Abwesenheit über einen Zeitraum ;
  - Letzten Schritt zurücknehmen ;
  - An den Nachweis / An die LNW-Vorbereitung / Monat abschließen.
- Bascule : ✅ Durchführungs-Board | 🕐 Zeiterfassung.
- Dialogues :
  - « Alle noch offenen Schichten als durchgeführt bestätigen? » ;
  - « Schicht als nicht durchgeführt festhalten? » ;
  - « Abwesenheit festhalten — Grund ist Pflicht » (motif obligatoire) ;
  - « Kontrolle abschließen? ».

## 5. Abwesenheiten (16-Abwesenheiten.html)
- Boutons de tête : ⬇ CSV-Export · 🖨 Drucken.
- Flux : 👥 Übersicht · 🏖 Urlaub n · 🤒 Krank · ⛔ Nicht verfügbar · 🕐 Zeiterfassung (`step=ueb|urlaub|krank|nv`).
- Section : ABWESENHEITEN — WER FEHLT WANN, avec un filtre « kommend » et « Alle Mitarbeiter ▾ ».
- Gestes : Abwesenheit über einen Zeitraum · Letzten Schritt zurücknehmen · Monat abschließen · ← Fluss.

## 6. Team (team-app.html), « Team Dispo », le chat plein écran
- Liste des Chats avec compteurs et filtres : Alle · Ungelesen n · Gruppen · Aufgaben · Archiviert. Bandeau « Benachrichtigungen … Auf diesem Gerät aktivieren ».
- Fils :
  - Alle Mitarbeiter ;
  - Schwarzes Brett ;
  - Ganzes Team ;
  - Eingänge von Mitarbeitern (« weiter in Anträge ») ;
  - Verwaltung Dispo ;
  - fils 1:1 avec statut (« Im Büro bis 17 Uhr », « In Besprechung ») ;
  - fils de Baustelle (BS-nnn).
- Fil ouvert :
  - les membres ;
  - « Nur Mitglieder dieses Teams sehen diese Nachrichten » ;
  - un séparateur par jour ;
  - pièce jointe PDF ;
  - réactions 👍 ✅ 🙏 avec compteur ;
  - une carte d'événement avec « n Zusagen » et un bouton Zusagen ;
  - une Erinnerung avec « Als erledigt markieren » ;
  - une étiquette Baustelle.
- Types de message du composeur : Nachricht · Frage · Aufgabe · Empfehlung · Verweis · Erinnerung · Dringend.

## Méthode à chaque tête
1. Capture de l'app réelle (vite, compte Dispo de démo) à 1440 et 390, à côté de la capture de la maquette, écran par écran et état par état (`step`, fiche ouverte, dialogue).
2. Liste mécanique : chaque H2 / H3, bouton, étape et dialogue de la grille présent dans le DOM. Ce qui manque est un écart. Un écart de contenu (bouton ou étape absent) est **Majeur** ; un écart de présentation non trompeur est **mineur**.
3. Chaque bouton passe par une confirmation, puis montre un résultat réel (pas de bouton mort), et le refus porte un motif quand la maquette l'exige (Abwesenheit, Grund ist Pflicht).
4. viewAs : chaque lecture est faite au nom de la personne regardée, sinon pas de lecture (leçon B.k5 / 03dd56b250).
5. Le responsive (C.rel-css) et les droits / SQL (C.aud-droits) ne sont pas mon rôle, je ne les juge pas.
