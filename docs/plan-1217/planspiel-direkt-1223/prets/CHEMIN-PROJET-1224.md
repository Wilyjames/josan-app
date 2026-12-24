# Un projet de bout en bout, jusqu'au LN préparé · P1 · 24.12.2026

Essai dans l'app montée, données inventées, clés de production du 24.12. (karte-heute, moins les clés éteintes ce matin). Le reste du chemin (heure, signature, Archiv, Rechnung) : LOTS-RESTES.

| Pas | Constaté avant | Maintenant |
|---|---|---|
| Fiche neuve : « Noch kein Einsatz trägt die Nummern » | rien ne dit quoi faire ni où | « Nächster Schritt: im Wochenplan eine Schicht anlegen mit Projekt-Nr. … oder A-Nr … », et le bouton « → Wochenplan » pour qui a cet écran |
| Projet « Infrago Büro » sans LN | « Zurzeit ist … kein Leistungsnachweis vorbereitet », sans dire ce qui le fera naître | le même pas suivant, plus « Der Leistungsnachweis entsteht daraus von selbst und steht dann hier. » |
| Mode Büro sans lettre | champ vide, aucun mot | « Buchstabe fehlt noch: ohne ihn bekommt kein Leistungsnachweis dieses Projekts eine Nummer. » |
| Mode LN, lettre, case « Unterschrift vor Freigabe » | aucun mot après l'enregistrement | « Gespeichert ✓ » ; pendant une panne « Noch nicht gesendet … » |

## Joué à l'écran, 1440, profil Chefin, tête c4/projekt-weg-1224
1. Projekte, « Neues Projekt » (titre, Kunde, P-7990, A-7990), « Anlegen » : « Projekt angelegt ✓ », la fiche s'ouvre et dit le pas suivant.
2. LN-Modus « Infrago Büro » : « Gespeichert ✓ » ; lettre U : « Gespeichert ✓ ». En base : ln_modus et ln_buchstabe = U.
3. « → Wochenplan », « ＋ Baustelle » sur un jour : nom, 08:00-16:00, Kunde, A-7990. Le Wochenplan écrit « Aus dem Projekt übernommen: Projekt-Nr. » et nomme le projet sur la Schicht.
4. Funktion 150 SA et une personne : « Aus dem Wochenplan abgeleitet: 1 Leistungsnachweis(e) ».
5. En base : LN U-2026-0001, rattaché au projet, « zu ergänzen ». La fiche du projet le montre, « Öffnen » mène au bon LN.

À 390 : pas 1 et 2, puis le bouton vers le Wochenplan ; rien ne dépasse en largeur. Les pas 3 à 5 aussi, à 390 : LN T-2026-0001 né seul, montré dans la fiche, ouvert.

## Trouvé en route
- La feuille « Wirkung dieser Änderung » restait ouverte sur Projekte et sur les Leistungsnachweise après avoir quitté le Wochenplan, par-dessus leurs boutons. Corrigé : c4/plan-wirkung-weg-1224, vu à 1440 et 390.
- Pour LOTS-RESTES : le LN né ainsi s'ouvre avec « Zu dieser Fassung ist keine Datei hinterlegt — es gibt nichts anzuzeigen » et « Pflichtangaben fehlen: LNW-Typ des Kunden bestätigen ». Le Kunde de l'essai venait d'être créé, sans LNW-Typ : le LN a pris le modèle LNW-FWD malgré le mode « Infrago Büro ».
- « Rechnung fehlt » pour une Schicht pas encore faite (reste d'A2) : déjà réglé par S5, `nurVergangen` sous `josan:zwilling_eins_1223`, allumée. Lu dans le code, pas rejoué.
- `geldAuftrag.js` : lit toujours state:nachtraege, plus les tables vides. Dans c4/projekte-warte-1224.

## Jamais essayé avant, joué maintenant à 1440 (données inventées)
- **Import Excel du LV** : deux feuilles lues juste (« 1.250 », « 38,00 », « 10,5 »), mauvais fichier refusé avec un mot. Une troisième feuille sans LV était laissée de côté sans rien dire : corrigé.
- **Paiement d'un LN** : facture confirmée dans Leistungsnachweise, Abrechnung, Zahlungseingang au 22.12. ; le Tracker montre « Bezahlt », 4.949,00 € et le Rest partout pareil. Rien à l'écran ne disait où se saisit le paiement : ajouté.
- **Impression** : la fiche d'un projet tient en 6 pages A4 lisibles, sans menu ; « Drucken » de la Dokumentation ouvre le PDF. L'intérieur de ce PDF n'a pas été relu.
- **Mehrleistung depuis le Kasten** : saisie vide refusée, double clic : une seule en base, visible dans la fiche du projet. Elle était datée d'aujourd'hui, même ouverte dans la Schicht du lundi : corrigé, vu à 1440 et 390.
- **Carte de la liste à 390** (n° 11 de l'inventaire) : déjà en ordre, rien ne déborde.
