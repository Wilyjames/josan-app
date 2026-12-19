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
| Débordements (scrollWidth > clientWidth) | 19 | 256 |
| Textes tronqués | 0 | 0 |
| Chevauchements | 5 | 158 |
| Ids ou textes internes visibles | 1 | 40 |
| « 0 » visibles (à trier : mesuré ou « nicht gelesen » ?) | 0 | 0 |
| Tailles (texte < 12 px, cible < 44 px) | 0 | 0 |
| Contrastes insuffisants | 0 | 0 |

Page qui défile en largeur : jamais.

## Débordements (scrollWidth > clientWidth)

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `svg text « Gesamt-Ziel einstellen » [data-o=zw.tuerme]` | Gesamt-Ziel einstellen | étiquette coupée (bord de la ville) · +101 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-stellen.jpg) |
| `svg text « 8 BEDINGUNGEN »` | 8 BEDINGUNGEN | étiquette coupée (bord de la ville) · +57 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Bestätigt » [data-o=g3]` | Bestätigt | étiquette coupée (bord de la ville) · +17 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Ist nicht gelesen » [data-o=g3]` | Ist nicht gelesen | étiquette coupée (bord de la ville) · +17 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Lohn · nur sichtbar » [data-o=g6]` | Lohn · nur sichtbar | étiquette coupée (bord de la ville) · +8 px | master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (24) | [jpg](visuel-390-nach/captures/master-390-hell-stellen.jpg) |
| `svg text « Teamleiter » [data-o=prof.teamleiter]` | Teamleiter | étiquette coupée (bord de la ville) · +15 px | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390 · hell,dunkel · baustelle (20) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Bilanz » [data-o=g7]` | Bilanz | étiquette coupée (bord de la ville) · +10 px | master,verwaltung · 360,390,414 · hell,dunkel · stellen (12) | [jpg](visuel-390-nach/captures/master-390-hell-stellen.jpg) |
| `svg text « Ist nicht gelesen » [data-o=g7]` | Ist nicht gelesen | étiquette coupée (bord de la ville) · +46 px | master,verwaltung · 360,390,414 · hell,dunkel · stellen (12) | [jpg](visuel-390-nach/captures/master-390-hell-stellen.jpg) |
| `svg text « Freigegeben » [data-o=g6]` | Freigegeben | étiquette coupée (bord de la ville) · +51 px | teamleiter,einsatzleiter · 360,390,414 · hell,dunkel · stellen (12) | [jpg](visuel-390-nach/captures/teamleiter-390-hell-stellen.jpg) |
| `svg text « Lohn · außen » [data-o=g6]` | Lohn · außen | étiquette coupée (bord de la ville) · +59 px | teamleiter,einsatzleiter · 360,390,414 · hell,dunkel · stellen (12) | [jpg](visuel-390-nach/captures/teamleiter-390-hell-stellen.jpg) |
| `div.pl-blatt-i > div.pl-liste > div.pl-z > em` | Klick auf „🔄 Tausch jetzt im Plan eintragen“ im Schirm SonstigeAntraegeBereich | déborde · +30 px (cadre 128 px) | einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · laeuft (8) | [jpg](visuel-390-nach/captures/einsatzleiter-390-hell-laeuft.jpg) |
| `svg text « Hände » [data-o=org.haende]` | Hände | étiquette coupée (bord de la ville) · +30 px | chefin · 360,390,414 · hell,dunkel · stellen (6) | [jpg](visuel-390-nach/captures/chefin-360-hell-stellen.jpg) |
| `svg text « Nachgewiesen » [data-o=g5]` | Nachgewiesen | étiquette coupée (bord de la ville) · +31 px | chefin · 360,390,414 · hell,dunkel · stellen (6) | [jpg](visuel-390-nach/captures/chefin-360-hell-stellen.jpg) |
| `svg text « hält das System am Laufen » [data-o=prof.master]` | hält das System am Laufen | étiquette coupée (bord de la ville) · +34 px | master · 360,390,414 · hell,dunkel · platz (6) | [jpg](visuel-390-nach/captures/master-390-hell-platz.jpg) |
| `div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste > div.pl-z` | Genehmigten Schichttausch im Plan eintragen Klick auf „🔄 Tausch jetzt im Plan e | déborde · +19 px (cadre 290 px) | einsatzleiter,verwaltung · 360,390 · hell,dunkel · laeuft (6) | [jpg](visuel-390-nach/captures/einsatzleiter-390-hell-laeuft.jpg) |
| `svg text « 6 » [data-o=g6]` | 6 | étiquette coupée (bord de la ville) · +3 px | chefin,einsatzleiter · 414 · hell,dunkel · stellen,platz (4) | [jpg](visuel-390-nach/captures/chefin-414-hell-stellen.jpg) |
| `aside.pl-seite > div.pl-frage[data-f=laeuft] > div.pl-blatt-i > div.pl-liste` | Woche anlegen und Ableitungen nachführen Klick auf „+ Woche“ im Schirm PlanEdit  | déborde · +18 px (cadre 292 px) | einsatzleiter · 360,390 · hell,dunkel · laeuft (4) | [jpg](visuel-390-nach/captures/einsatzleiter-390-hell-laeuft.jpg) |
| `svg text « 2 » [data-o=g2]` | 2 | étiquette coupée (bord de la ville) · +4 px | teamleiter · 360 · hell,dunkel · stellen (2) | — |
| `svg text « 7 » [data-o=g7]` | 7 | étiquette coupée (bord de la ville) · +5 px | einsatzleiter · 414 · hell,dunkel · stellen (2) | — |

## Textes tronqués

Aucun.

## Chevauchements

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `svg text « arbeitet hier »` | arbeitet hier | avec svg text « nicht gemessen » [data-o=bs.B] · 670 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (50) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « Administrator » [data-o=prof.master]` | Administrator | avec svg text « Kraftstoff » [data-o=prof.kraftstoff] · 27 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · laeuft (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-laeuft.jpg) |
| `svg text « meldet »` | meldet | avec svg text « Projekte der Woche » [data-o=bs.B] · 256 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · baustelle (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-baustelle.jpg) |
| `svg text « ein Signal startet »` | ein Signal startet | avec svg text « Der Mitarbeiter » [data-o=prof.mitarbeiter] · 65 px² | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · ablauf (30) | [jpg](visuel-390-nach/captures/chefin-360-hell-ablauf.jpg) |
| `svg text « Lohn · außen » [data-o=g6]` | Lohn · außen | avec svg text « Nachgewiesen » [data-o=g5] · 42 px² | master,einsatzleiter,verwaltung · 360,390,414 · hell,dunkel · stellen (18) | [jpg](visuel-390-nach/captures/master-390-hell-stellen.jpg) |

## Ids ou textes internes visibles

| Où (élément) | Texte | Détail | Vu dans (profils · largeurs · thèmes · vues) | Capture |
|---|---|---|---|---|
| `aside.pl-seite > div.pl-frage[data-f=stellen] > div.pl-blatt-i > div.pl-liste` | Netz der Abläufe nicht gelesen Einsatzleitung nicht gelesen LN-Management nicht  | « doublon « Unterkunft nicht gelesen » » | chefin,master,teamleiter,einsatzleiter,verwaltung · 360,390,414,1280 · hell,dunkel · stellen (40) | [jpg](visuel-390-nach/captures/chefin-360-hell-stellen.jpg) |

## « 0 » visibles (à trier : mesuré ou « nicht gelesen » ?)

Aucun.

## Tailles (texte < 12 px, cible < 44 px)

Aucun.

## Contrastes insuffisants

Aucun.

## Relevé à l'œil (ce que le DOM ne mesure pas)

| Défaut | Ce qu'on voit | Capture |
|---|---|---|
| Onglets d'une fiche sur deux rangées | Au téléphone, « Was ist das? · Was passiert hier? · Einstellen · Was wäre, wenn? » passe sur deux lignes ; le trait de l'onglet actif se retrouve sur la seconde (la finition de la porte pose flex-wrap). | [jpg](visuel-390-nach/captures/chefin-360-hell-signal.jpg) |
| Sous-titres des gares hors de leur pastille | Les gares 1–7 de la ville : « Ist nicht gelesen » / « Lohn · nur sichtbar » sortent de la pastille et se lisent sur les maisons voisines (mesuré aussi : étiquettes coupées par le bord, chevauchements). | [jpg](visuel-390-nach/captures/chefin-414-dunkel-ueberblick.jpg) |
| Noms internes dans « Einstellen » | La carte Einstellen montre des noms de chantier : « MA1 · Mein Stand (Zwilling MA) », « MA2 · MaZwilling (Bande + Tiroir in …) », « Regel 10 · Terrain », la clé brute « mitarbeitergespraech », et « Hier gestellt · 449 » (un nombre sans unité). | [jpg](visuel-390-nach/captures/chefin-1280-hell-mitarbeiter.jpg) |
| Carte crème dans un panneau sombre | La carte Einstellen garde la crème de la maquette V23 dans le panneau sombre ; ses gris (2,4–2,9:1) et son or foncé (4,3:1) ne passent pas le contraste 4,5:1. | [jpg](visuel-390-nach/captures/chefin-390-hell-ablauf.jpg) |
| « Mein Platz » : « keins », « keine », « nicht gelesen » mêlés | « Kette der Stunde: keins » (mot fautif, et inventé quand rien n'est lu), « Bedingungen: keine » de même ; « Schritte: nicht gelesen » au-dessus de « Deine offenen Schritte · 2 ». | [jpg](visuel-390-nach/captures/chefin-390-hell-platz.jpg) |
| La ville réduite à une bande au téléphone | Une fiche ou une question ouverte couvre la ville : il en reste une bande d'environ 130 px ; l'élément choisi y est à peine visible (forme du panneau, poignée « Karte kleiner oder größer »). | [jpg](visuel-390-nach/captures/chefin-390-hell-baustelle.jpg) |

## Captures à 390

- chefin : Überblick ([clair](visuel-390-nach/captures/chefin-390-hell-ueberblick.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390-nach/captures/chefin-390-hell-laeuft.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390-nach/captures/chefin-390-hell-platz.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390-nach/captures/chefin-390-hell-stellen.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390-nach/captures/chefin-390-hell-baustelle.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390-nach/captures/chefin-390-hell-mitarbeiter.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390-nach/captures/chefin-390-hell-ablauf.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390-nach/captures/chefin-390-hell-signal.jpg) · [sombre](visuel-390-nach/captures/chefin-390-dunkel-signal.jpg))
- master : Überblick ([clair](visuel-390-nach/captures/master-390-hell-ueberblick.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390-nach/captures/master-390-hell-laeuft.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390-nach/captures/master-390-hell-platz.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390-nach/captures/master-390-hell-stellen.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390-nach/captures/master-390-hell-baustelle.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390-nach/captures/master-390-hell-mitarbeiter.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390-nach/captures/master-390-hell-ablauf.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390-nach/captures/master-390-hell-signal.jpg) · [sombre](visuel-390-nach/captures/master-390-dunkel-signal.jpg))
- teamleiter : Überblick ([clair](visuel-390-nach/captures/teamleiter-390-hell-ueberblick.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390-nach/captures/teamleiter-390-hell-laeuft.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390-nach/captures/teamleiter-390-hell-platz.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390-nach/captures/teamleiter-390-hell-stellen.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390-nach/captures/teamleiter-390-hell-baustelle.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390-nach/captures/teamleiter-390-hell-mitarbeiter.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390-nach/captures/teamleiter-390-hell-ablauf.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390-nach/captures/teamleiter-390-hell-signal.jpg) · [sombre](visuel-390-nach/captures/teamleiter-390-dunkel-signal.jpg))
- einsatzleiter : Überblick ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-ueberblick.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-laeuft.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-platz.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-stellen.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-baustelle.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-mitarbeiter.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-ablauf.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390-nach/captures/einsatzleiter-390-hell-signal.jpg) · [sombre](visuel-390-nach/captures/einsatzleiter-390-dunkel-signal.jpg))
- verwaltung : Überblick ([clair](visuel-390-nach/captures/verwaltung-390-hell-ueberblick.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-ueberblick.jpg)) · Läuft ([clair](visuel-390-nach/captures/verwaltung-390-hell-laeuft.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-laeuft.jpg)) · Mein Platz ([clair](visuel-390-nach/captures/verwaltung-390-hell-platz.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-platz.jpg)) · Einstellen ([clair](visuel-390-nach/captures/verwaltung-390-hell-stellen.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-stellen.jpg)) · Baustelle ([clair](visuel-390-nach/captures/verwaltung-390-hell-baustelle.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-baustelle.jpg)) · Mitarbeiter ([clair](visuel-390-nach/captures/verwaltung-390-hell-mitarbeiter.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-mitarbeiter.jpg)) · Ablauf (Netz der Abläufe) ([clair](visuel-390-nach/captures/verwaltung-390-hell-ablauf.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-ablauf.jpg)) · Signal ([clair](visuel-390-nach/captures/verwaltung-390-hell-signal.jpg) · [sombre](visuel-390-nach/captures/verwaltung-390-dunkel-signal.jpg))
