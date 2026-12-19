# Planspiel · audit visuel (téléphone et bureau) — PLANSPIEL-3, 19.12.2026

> Les captures (`captures/*.jpg`, ~25 Mo) et `befunde.json` ne sont PAS dans le dépôt (ordre COORD 19.12 07:07 / 07:14) : ils restent chez PLANSPIEL-3 ; `node scripts/planspiel-1219/visuel-390.mjs` les refait. Chiffres clés : `PLANSPIEL-VISUEL-390-ZAHLEN.md`.

> Généré par `scripts/planspiel-1219/visuel-390.mjs` (ne pas éditer à la main). Ordre de COORD 01:33.

Build mesuré : **ce dépôt** · clés : carte read_from de prod `ist-prod-1219-0050.json` + 7 clés allumées à 01:40 (en prod, les intérieurs « innen » sont AUS : une ouverture montre la fiche de prod).
Profils : chefin, master, teamleiter, einsatzleiter, verwaltung · largeurs : 360, 390, 414, 1280 · thèmes : clair, sombre · vues : Überblick, Läuft, Mein Platz, Einstellen + fiches Baustelle, Mitarbeiter, Ablauf (Netz der Abläufe), Signal. « Wenn? » exclu (PLANSPIEL-2).
Données inventées (Übungswelt de la ville), aucune requête hors 127.0.0.1 (0 hôte bloqué), erreurs de page : 0.
Le texte peint dans le <canvas> de la ville (étiquettes des maisons) n'est pas mesurable par le DOM : **non mesuré** ici, vu sur les captures.

## Synthèse

| Catégorie | Défauts uniques | Occurrences |
|---|---|---|
| Débordements (scrollWidth > clientWidth) | 12 | 2116 |
| Textes tronqués | 0 | 0 |
| Chevauchements | 3 | 78 |
| Ids ou textes internes visibles | 15 | 248 |
| « 0 » visibles (à trier : mesuré ou « nicht gelesen » ?) | 0 | 0 |
| Tailles (texte < 12 px, cible < 44 px) | 22 | 826 |
| Contrastes insuffisants | 3 | 19000 |

Page qui défile en largeur : jamais.

## Débordements (scrollWidth > clientWidth)

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `main.pl-buehne > details.pl-zeichen > ul > li` | Goldenes Licht · eine Stunde | déborde · +15 px (cadre 81 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · ueberblick,laeuft,platz,stellen,baustelle,mitarbeiter,ablauf,signal (880) | [jpg](visuel-390/captures/chefin-1280-hell-ueberblick.jpg) |
| `details.pl-zeichen > ul > li > span` | Goldenes Licht · eine Stunde | déborde · +15 px (cadre 45 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · ueberblick,laeuft,platz,stellen,baustelle,mitarbeiter,ablauf,signal (880) | [jpg](visuel-390/captures/chefin-1280-hell-ueberblick.jpg) |
| `div.pl-o5 > section > button > small` | Schloss | déborde · +6 px (cadre 46 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · ablauf (80) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `div.pl.pl-in-app > main.pl-buehne > details.pl-zeichen > ul` | Goldenes Licht · eine StundeKleiner Zug · ein Dossier: ein Ablauf unterwegsLicht | déborde · +25 px (cadre 109 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · ueberblick,laeuft,platz,stellen,baustelle,mitarbeiter,ablauf,signal (80) | [jpg](visuel-390/captures/chefin-1280-hell-ueberblick.jpg) |
| `svg text « Ist nicht gelesen » [data-o=g7]` | Ist nicht gelesen | étiquette coupée (bord de la ville) · +18 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · ueberblick,laeuft,platz,signal (76) | [jpg](visuel-390/captures/chefin-360-hell-ueberblick.jpg) |
| `svg text « Ist nicht gelesen » [data-o=g1]` | Ist nicht gelesen | étiquette coupée (bord de la ville) · +15 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Lohn · nur sichtbar » [data-o=g6]` | Lohn · nur sichtbar | étiquette coupée (bord de la ville) · +58 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390/captures/chefin-360-hell-baustelle.jpg) |
| `div.pl-blatt-i > div.pl-o5 > section > button` | Träger (Hauptperson, Vertretung, Rang) Schloss | déborde · +7 px (cadre 256 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390 · hell,dunkel · ablauf (20) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `div.pl-blatt-i > section.pl-dran.echt.pl-echt > h4 > em` | 2 | déborde · +2 px (cadre 7 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360 · hell,dunkel · platz (10) | [jpg](visuel-390/captures/chefin-360-hell-platz.jpg) |
| `div.pl-o5 > section > button > span` | mitarbeitergespraech | déborde · +9 px (cadre 160 px) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360 · hell,dunkel · ablauf (10) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `svg text « 7 » [data-o=g7]` | 7 | étiquette coupée (bord de la ville) · +3 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 414 · hell,dunkel · baustelle (10) | [jpg](visuel-390/captures/chefin-414-hell-baustelle.jpg) |
| `div.pl-blatt-i > div.pl-liste > div.pl-z > span` | Auslagenerstattung eines Mitarbeiters | déborde · +7 px (cadre 134 px) | master,einsatzleiter,verwaltung · 360 · hell,dunkel · laeuft (10) | — |

## Textes tronqués

Aucun.

## Chevauchements

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `svg text « Administrator » [data-o=prof.master]` | Administrator | avec svg text « Kraftstoff » [data-o=prof.kraftstoff] · 19 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · laeuft (30) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `svg text « ein Signal startet »` | ein Signal startet | avec svg text « Der Mitarbeiter » [data-o=prof.mitarbeiter] · 16 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · ablauf (30) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `svg text « Lohn · außen » [data-o=g6]` | Lohn · außen | avec svg text « Nachgewiesen » [data-o=g5] · 21 px² | teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (18) | [jpg](visuel-390/captures/teamleiter-390-hell-stellen.jpg) |

## Ids ou textes internes visibles

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `aside.pl-seite > div.pl-frage[data-f=ueberblick] > div.pl-blatt-i > div.pl-liste` | Schicht auf Problem-Status — Ursache klären LN fehlt LN abgelehnt — Eskalation ( | « doublon « Anforderung überfällig » » | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · ueberblick (40) | [jpg](visuel-390/captures/chefin-360-hell-ueberblick.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=stellen] > div.pl-blatt-i > div.pl-liste` | Netz der Abläufe nicht gelesen Einsatzleitung nicht gelesen LN-Management nicht  | « doublon « Unterkunft nicht gelesen » » | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · stellen (40) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-blatt > div.pl-blatt-i > div.pl-o5 > section` | Einstellen · Netz der Abläufe Hier gestellt · 449. Erst die Probe, dann „Ja“: di | « doublon « nicht gelesen in der App » » | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · ablauf (40) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Abwesenheit ungeklärt Abwesenheit ungeklärt | « doublon « Abwesenheit ungeklärt » » | chefin,teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (16) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Ist-Stunden weichen vom Plan ab Ist-Stunden weichen vom Plan ab | « doublon « Ist-Stunden weichen vom Plan ab » » | chefin,teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (16) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Stunden vom Lohn-Manager abgerechnet — noch nicht angesehen Stunden vom Lohn-Man | « doublon « Stunden vom Lohn-Manager abgerechnet — n » » | chefin,teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (16) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Monat lässt sich so nicht abschließen Monat lässt sich so nicht abschließen | « doublon « Monat lässt sich so nicht abschließen » » | chefin,teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (16) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Ausfall (aus Krankmeldung) Ausfall (aus Krankmeldung) | « doublon « Ausfall (aus Krankmeldung) » » | chefin · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Arbeitsunfall Arbeitsunfall | « doublon « Arbeitsunfall » » | chefin · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Kritischer Bericht Kritischer Bericht | « doublon « Kritischer Bericht » » | chefin · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Schicht auf Problem-Status — Ursache klären Schicht auf Problem-Status — Ursache | « doublon « Schicht auf Problem-Status — Ursache klä » » | teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Aufgabe überfällig Aufgabe überfällig | « doublon « Aufgabe überfällig » » | teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Aufgabe blockiert Aufgabe blockiert | « doublon « Aufgabe blockiert » » | teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Arbeitsunfall gemeldet Arbeitsunfall gemeldet | « doublon « Arbeitsunfall gemeldet » » | teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Neuer Antrag Neuer Antrag | « doublon « Neuer Antrag » » | teamleiter · 360,390,414,1280 · hell,dunkel · laeuft (8) | [jpg](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) |

## « 0 » visibles (à trier : mesuré ou « nicht gelesen » ?)

Aucun.

## Tailles (texte < 12 px, cible < 44 px)

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `div.pl-fach-i > div.pl-st > div.pl-stell > button.pl-pm` | − | cible 40×44 | chefin,master · 360,390,414 · hell,dunkel · stellen (120) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `aside.pl-seite > div.pl-blatt > header.pl-blatt-k > button.pl-zu` | × | cible 36×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle,mitarbeiter,ablauf,signal (120) | [jpg](visuel-390/captures/chefin-360-hell-baustelle.jpg) |
| `div.pl-fach-i > div.pl-st.lesen > div.pl-st-k > button.pl-info` | i | cible 28×44 | teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (90) | [jpg](visuel-390/captures/teamleiter-390-hell-stellen.jpg) |
| `div.pl-fach-i > div.pl-st > div.pl-st-k > button.pl-info` | i | cible 28×44 | chefin,master · 360,390,414 · hell,dunkel · stellen (60) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-fach-i > div.pl-st > div.pl-stell > div.pl-schiene` |  | cible 59×40 | chefin,master · 360,390,414 · hell,dunkel · stellen (60) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt.lesen > div.pl-st-k > button.pl-info` | i | cible 28×44 | master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (42) | [jpg](visuel-390/captures/master-390-hell-stellen.jpg) |
| `div.pl-blatt > header.pl-blatt-k > div.pl-blatt-t > span.pl-fam` | BAUSTELLE | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · baustelle,mitarbeiter,ablauf,signal (40) | [jpg](visuel-390/captures/chefin-1280-hell-baustelle.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=ueberblick] > header.pl-blatt-k > button.pl-zu` | × | cible 36×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · ueberblick (30) | [jpg](visuel-390/captures/chefin-360-hell-ueberblick.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=laeuft] > header.pl-blatt-k > button.pl-zu` | × | cible 36×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · laeuft (30) | [jpg](visuel-390/captures/chefin-360-hell-laeuft.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=platz] > header.pl-blatt-k > button.pl-zu` | × | cible 36×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · platz (30) | [jpg](visuel-390/captures/chefin-360-hell-platz.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=stellen] > header.pl-blatt-k > button.pl-zu` | × | cible 36×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (30) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-fach-i > div.pl-st.fest > div.pl-st-k > button.pl-info` | i | cible 28×44 | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (30) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt > div.pl-stell > button.pl-pm` | − | cible 40×44 | chefin,master · 360,390,414 · hell,dunkel · stellen (24) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt > div.pl-wahl > button` | Ich informiere | cible 118×36 | chefin · 360,390,414 · hell,dunkel · stellen (24) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-frage[data-f=stellen] > div.pl-blatt-i > div.pl-haupt > p.pl-haupt-k` | DAS GESAMT-ZIEL: EIN WERT FÜR DEN GANZEN BETRIEB | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · stellen (20) | [jpg](visuel-390/captures/chefin-1280-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt > div.pl-st-k > button.pl-info` | i | cible 28×44 | chefin,master · 360,390,414 · hell,dunkel · stellen (18) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt > div.pl-stell > div.pl-schiene` |  | cible 90×40 | chefin,master · 360,390,414 · hell,dunkel · stellen (12) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |
| `div.pl-frage[data-f=ueberblick] > header.pl-blatt-k > div.pl-blatt-t > span.pl-fam` | AUS DER APP | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · ueberblick (10) | [jpg](visuel-390/captures/chefin-1280-hell-ueberblick.jpg) |
| `div.pl-frage[data-f=laeuft] > header.pl-blatt-k > div.pl-blatt-t > span.pl-fam` | AUS DER APP | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · laeuft (10) | [jpg](visuel-390/captures/chefin-1280-hell-laeuft.jpg) |
| `div.pl-frage[data-f=platz] > header.pl-blatt-k > div.pl-blatt-t > span.pl-fam` | AUS DER APP | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · platz (10) | [jpg](visuel-390/captures/chefin-1280-hell-platz.jpg) |
| `div.pl-frage[data-f=stellen] > header.pl-blatt-k > div.pl-blatt-t > span.pl-fam` | DER ZWILLING, WIE DU IHN WILLST | schrift 11 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 1280 · hell,dunkel · stellen (10) | [jpg](visuel-390/captures/chefin-1280-hell-stellen.jpg) |
| `div.pl-haupt > div.pl-st.pl-echt > div.pl-wahl > button.an` | Ich schlage vor | cible 127×36 | chefin · 360,390,414 · hell,dunkel · stellen (6) | [jpg](visuel-390/captures/chefin-360-hell-stellen.jpg) |

## Contrastes insuffisants

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `div.pl-o5 > section > button > small` | in der App | 2.64 (soll ≥ 4.5) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · mitarbeiter,ablauf (18320) | [jpg](visuel-390/captures/chefin-360-hell-mitarbeiter.jpg) |
| `div.pl-o5 > section > button > span` | Schutz-Deckel: Lohn | 2.36 (soll ≥ 4.5) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · ablauf (600) | [jpg](visuel-390/captures/chefin-360-hell-ablauf.jpg) |
| `div.pl-blatt-i > div.pl-o5 > section > p` | An diesem Element gibt es keine eigene Einstellung. | 2.88 (soll ≥ 4.5) | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · baustelle,signal (80) | [jpg](visuel-390/captures/chefin-360-hell-baustelle.jpg) |

## Relevé à l'œil (ce que le DOM ne mesure pas)

| Défaut | Ce qu'on voit | Capture |
|---|---|---|
| Onglets d'une fiche sur deux rangées | Au téléphone, « Was ist das? · Was passiert hier? · Einstellen · Was wäre, wenn? » passe sur deux lignes ; le trait de l'onglet actif se retrouve sur la seconde (la finition de la porte pose flex-wrap). | [jpg](visuel-390/captures/chefin-360-hell-signal.jpg) |
| Sous-titres des gares hors de leur pastille | Les gares 1–7 de la ville : « Ist nicht gelesen » / « Lohn · nur sichtbar » sortent de la pastille et se lisent sur les maisons voisines (mesuré aussi : étiquettes coupées par le bord, chevauchements). | [jpg](visuel-390/captures/chefin-414-dunkel-ueberblick.jpg) |
| Noms internes dans « Einstellen » | La carte Einstellen montre des noms de chantier : « MA1 · Mein Stand (Zwilling MA) », « MA2 · MaZwilling (Bande + Tiroir in …) », « Regel 10 · Terrain », la clé brute « mitarbeitergespraech », et « Hier gestellt · 449 » (un nombre sans unité). | [jpg](visuel-390/captures/chefin-1280-hell-mitarbeiter.jpg) |
| Carte crème dans un panneau sombre | La carte Einstellen garde la crème de la maquette V23 dans le panneau sombre ; ses gris (2,4–2,9:1) et son or foncé (4,3:1) ne passent pas le contraste 4,5:1. | [jpg](visuel-390/captures/chefin-390-hell-ablauf.jpg) |
| « Mein Platz » : « keins », « keine », « nicht gelesen » mêlés | « Kette der Stunde: keins » (mot fautif, et inventé quand rien n'est lu), « Bedingungen: keine » de même ; « Schritte: nicht gelesen » au-dessus de « Deine offenen Schritte · 2 ». | [jpg](visuel-390/captures/chefin-390-hell-platz.jpg) |
| La ville réduite à une bande au téléphone | Une fiche ou une question ouverte couvre la ville : il en reste une bande d'environ 130 px ; l'élément choisi y est à peine visible (forme du panneau, poignée « Karte kleiner oder größer »). | [jpg](visuel-390/captures/chefin-390-hell-baustelle.jpg) |

## Captures à 390

- chefin : Überblick ([clair](visuel-390/captures/chefin-390-hell-ueberblick.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390/captures/chefin-390-hell-laeuft.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390/captures/chefin-390-hell-platz.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390/captures/chefin-390-hell-stellen.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390/captures/chefin-390-hell-baustelle.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390/captures/chefin-390-hell-mitarbeiter.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390/captures/chefin-390-hell-ablauf.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390/captures/chefin-390-hell-signal.jpg) · [sombre](visuel-390/captures/chefin-390-dunkel-signal.jpg))
- master : Überblick ([clair](visuel-390/captures/master-390-hell-ueberblick.jpg) · [sombre](visuel-390/captures/master-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390/captures/master-390-hell-laeuft.jpg) · [sombre](visuel-390/captures/master-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390/captures/master-390-hell-platz.jpg) · [sombre](visuel-390/captures/master-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390/captures/master-390-hell-stellen.jpg) · [sombre](visuel-390/captures/master-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390/captures/master-390-hell-baustelle.jpg) · [sombre](visuel-390/captures/master-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390/captures/master-390-hell-mitarbeiter.jpg) · [sombre](visuel-390/captures/master-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390/captures/master-390-hell-ablauf.jpg) · [sombre](visuel-390/captures/master-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390/captures/master-390-hell-signal.jpg) · [sombre](visuel-390/captures/master-390-dunkel-signal.jpg))
- teamleiter : Überblick ([clair](visuel-390/captures/teamleiter-390-hell-ueberblick.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390/captures/teamleiter-390-hell-laeuft.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390/captures/teamleiter-390-hell-platz.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390/captures/teamleiter-390-hell-stellen.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390/captures/teamleiter-390-hell-baustelle.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390/captures/teamleiter-390-hell-mitarbeiter.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390/captures/teamleiter-390-hell-ablauf.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390/captures/teamleiter-390-hell-signal.jpg) · [sombre](visuel-390/captures/teamleiter-390-dunkel-signal.jpg))
- einsatzleiter : Überblick ([clair](visuel-390/captures/einsatzleiter-390-hell-ueberblick.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390/captures/einsatzleiter-390-hell-laeuft.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390/captures/einsatzleiter-390-hell-platz.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390/captures/einsatzleiter-390-hell-stellen.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390/captures/einsatzleiter-390-hell-baustelle.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390/captures/einsatzleiter-390-hell-mitarbeiter.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390/captures/einsatzleiter-390-hell-ablauf.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390/captures/einsatzleiter-390-hell-signal.jpg) · [sombre](visuel-390/captures/einsatzleiter-390-dunkel-signal.jpg))
- verwaltung : Überblick ([clair](visuel-390/captures/verwaltung-390-hell-ueberblick.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390/captures/verwaltung-390-hell-laeuft.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390/captures/verwaltung-390-hell-platz.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390/captures/verwaltung-390-hell-stellen.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390/captures/verwaltung-390-hell-baustelle.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390/captures/verwaltung-390-hell-mitarbeiter.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390/captures/verwaltung-390-hell-ablauf.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390/captures/verwaltung-390-hell-signal.jpg) · [sombre](visuel-390/captures/verwaltung-390-dunkel-signal.jpg))
