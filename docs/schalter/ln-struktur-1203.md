# Interrupteur `ln:struktur_1203` (LN-STRUKTUR, M9, 03.12.2026)

Ordre de la propriétaire (03.12, via M3) : « Le module LN est trop touffu… optimise, tout doit être mieux structuré pour améliorer le LN-Manager ». Spec : bus `travail/M3/LN-STRUKTUR-1203.md`.

- Où : `app_config.read_from["ln:struktur_1203"]`. Valeur `"an"` = allumé. Absent, autre valeur ou carte illisible : AUS.
- Clé **client seule** : aucune migration, aucune ligne dans `ETAT-CIBLE.json` (ligne dans `ETAT-CIBLE.md`, « Clés client seules »).
- Code :
  - `src/modules/ln/lnStruktur.js` — pur : l'interrupteur, les cinq zones, l'onglet d'hier → sa zone (`segAn`, `SEG_ZONE`), les quatre chiffres (`kopfZahlen`), la file « Zu prüfen » dédoublonnée (`zuPruefenFile`, `ausDateien`, `ohneDateien`) ;
  - `src/modules/ln/components/LnStrukturKopf.jsx` — la tête (quatre chiffres + « Fehlende anmahnen ») et les sous-onglets de la zone ouverte ;
  - `src/modules/ln/components/LnStrukturSicht.jsx` — les quatre sous-onglets neufs (Zu prüfen, Fehlend, RE setzen, Entscheidungen) ;
  - `LnManagementView.jsx` — des gardes `strukturAn` seulement (15 paires exactes, `src/modules/ln/__tests__/_ln-struktur-c.js`) ; montage dans App.jsx inchangé ;
  - `LnPostfach.jsx` — prop `ausschliessenDateien` (défaut `null` : rien ne change) ;
  - A (03.12, neutre, sans clé) : `EintragCard` et `BoxCard` sorties telles quelles dans `EintragKarte.jsx` et `BoxKarte.jsx`.

## AUS (défaut) : l'écran d'aujourd'hui, à l'octet
Vérifié : 112 rendus sur 112 identiques à la vue d'avant C (7 profils × 16 cibles de lien), et la vue d'avant C se reconstruit à l'octet (md5 figé au banc).

## AN
- **Tête** : quatre chiffres cliquables — Zu prüfen (la file, chaque document une fois) · Fehlend (Baustellenboxen sans LN) · Abrechnung (Rechnungen à confirmer + jours sans RE) · Tage komplett x/y — et un seul bouton « ⏰ Fehlende anmahnen » (le même geste qu'hier). Aucun montant, aucune Zeiterfassung.
- **Cinq zones** (les cartes de LnBereiche, ou la bande du Ressort sous `ui:entete_alle_1123`). On entre sur « Zu prüfen ». Seule la zone ouverte est rendue.
- **Zu prüfen** : Baustelle → jour, une ligne par jour ; ouverte, la carte entière d'hier (ansehen, annehmen, ablehnen, zuordnen, Klärung…). Puis, dédoublonnés : « Neue LN von Mitarbeitern », « Zurückgemeldete », l'Eingang du Postfach (replié, lu seulement à l'ouverture, sans les fichiers déjà dans la file), les Klärungen restées ouvertes (replié), « Womit anfangen » (LnPruefPanel, replié, mêmes props).
- **Fehlend** : chaque box sans LN (la BoxCard d'hier : anfordern, erinnern, hochladen, Zeitraum zuordnen…), ses jours sans LN en puces qui ouvrent leur carte ; repliés : boxes déjà faites, autres semaines, trous du plan, ménage (`ln:menage`, inchangé).
- **Contact** des cartes replié (« Kontakt » ; mêmes liens tel/mail).

## Ancien emplacement → nouveau
| Hier (onglet `seg`) | Sous AN (zone › sous-onglet) |
|---|---|
| Nach Tag (`offen`) | Zu prüfen › Zu prüfen (reçus) ; Fehlend (manquants, en puces) ; Abrechnung › RE setzen (LN sans RE) |
| Ohne LN (Zeitraum) (`zeitraum`) | Fehlend › Fehlend |
| Ausgabe · Rückgabe (`ar`) | Woche › Ausgabe · Rückgabe (ancre `ln-volet-ausgabe-rueckgabe`, badge, `ln-ar-andere-wochen`) |
| Präsenz (`praesenz`) | Woche › Präsenz (ancre `ln-volet-praesenz`), tel quel |
| LNW-Vorbereitung (`lnw`) | Woche › LNW-Vorbereitung, tel quel |
| Rechnungen (`rechnung`), Tankbelege (`tankbelege`) | Abrechnung › Rechnungen / Tankbelege, tels quels, badges gardés |
| Postfach (`postfach`) | Archiv › Postfach (ancre `ln-volet-postfach`), tel quel ; son Eingang aussi dans Zu prüfen |
| Dateien, Verlauf, Sakra-Qualität, Sakra-Kanal | Archiv › mêmes onglets, tels quels |
| LN-Dossier (`dossier`), Klassisch (`klassisch`) | Archiv › mêmes onglets (ancre `ln-volet-dossier`), s'ils sont montés |
| — | Archiv › Entscheidungen (neuf : jours angenommen / abgelehnt) |
| Tuiles Ohne LN / Ohne RE / Zu prüfen / Tage komplett, LnKopf | la tête (quatre chiffres) ; ancres `ln.kopf`, `ln.kopf-anmahnen`, `ln.kopf-schritt` gardées |
| Bandeau rouge « Schicht(en) OHNE Leistungsnachweis » | la tête le dit (chiffre Fehlend) |
| Bandeau « … in ANDEREN Wochen », LnPlanLuecken | Fehlend, en pied |
| LnMenagePanel (sous Zeitraum) | Fehlend › « Aufräumen », replié |

Liens d'hier (`lnZiel`, cloches, recherche `extra.seg`, `lnZielReiter`, LnKopf) : l'onglet d'hier passe par `segAn` — `offen` → Zu prüfen, `zeitraum` → Fehlend, les autres → le même onglet dans sa zone. Un lien vers un jour hors de la file ouvre sa carte en tête de « Zu prüfen ».

## Droits
Aucun droit relu par les nouveaux fichiers : les gestes sont ceux des cartes et panneaux d'hier, avec leurs portes (darfSchreiben ln, lnEntscheider, dateien, ln_anforderung, tankbeleg_zuordnung, ordre_profil). Le banc compare, pour 7 profils, chaque carte de jour et chaque BoxCard sous AN à celle d'hier, au caractère près (le contact seulement replié).

## Bancs
- `src/modules/ln/__tests__/ln-struktur-b.test.js` (inventaire pur, dédoublonnage, clé) ;
- `src/__tests__/ln-struktur-1203/ln-struktur-c.test.jsx` (AUS à l'octet, tête, zones non rendues, gestes et droits carte par carte, liens, un document une fois, paie, ancres) ;
- `src/modules/ln/__tests__/ln-struktur-a-extraktion.test.js` ; hf15, hf16, entete-alle-1058-c lisent la vue d'avant A/C reconstruite à l'octet.

## Retour arrière
Retirer la valeur. Allumage par M3 seul (staging d'abord).
