# planspiel:konzept_krise_1221 — Planspiel : une crise complète (concept ch. 9) lancée depuis la ville

**Clé** : `read_from["planspiel:konzept_krise_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/konzeptKrise1221.js` (`konzeptKriseAn`), par le pied `host/pied1221/konzeptKrise.js` (registre `host/innenPied1221.js`, lu par `host/innenMotor.jsx#oeffnen`).
**Retour** : « aus » ou absente → l'intérieur de « Störungen » ne reçoit aucun pied, le morceau `host/KonzeptKrise1221.jsx` n'est jamais chargé : Planspiel identique à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre du Chef (21.12) : le Planspiel est LA fenêtre où se trouve tout le concept, on doit pouvoir tout y FAIRE. Carte `docs/plan-1217/compte2/PLANSPIEL-KONZEPT-ABDECKUNG-1221.md` : la Krise n'était lançable que par l'écran « Probe » (clés éteintes en prod), et la ville ne montrait jamais le résultat.

**Profil** : wer heute das Innere von « Störungen » öffnen darf. Beträge : nur Geschäftsführung (chefin, master ; `ziel/rahmen.js#betraegeFuer`), sonst « Beträge nur für die Geschäftsführung sichtbar ».

## Ce que fait la clé AN

Planspiel › Karte › clic sur « Störungen » (rk.stoerung) › l'intérieur d'hier, puis dessous la section **« Krise durchspielen · drei Pläne »** :
- bouton « Krise durchspielen » : calcule sur une COPIE de la semaine réelle déjà lue par l'app (`v2/anschluss/appStand.js`), avec les moteurs existants (`v2/ansicht/inverse/reelWelt.js#zielEcht` : la nuit la plus tendue, puis `zielSuche` → Referenz / sparsam / robust) ;
- **1 · Ausgangslage** (§9.1) : la nuit la plus tendue (date TT.MM.JJJJ, Schichten, Baustellen) ;
- **2 · Was der Plan verstehen muss** (§9.2) : par fonction Bedarf, offen, Reserve, Spielraum ; le goulot (l'équipe entière ne peut pas travailler) ;
- **3 · Drei Pläne im Vergleich** (§9.3) : les trois variantes du moteur, état, heures possibles, coûts (lus, sinon « nicht gemessen » ; aucun montant inventé) ;
- **4 · Belastungsprobe** (§9.4) : la perturbation proposée (« la Verstärkung de cette nuit sagt ab ») ; chaque plan : « hält die Absage aus » ou non ;
- **sur la ville** : « Störungen » et les maisons des Baustellen de cette nuit reçoivent une marque orange pointillée et l'étiquette « Krise · nur Probe » / « betroffen · Probe » ; gestes « Auf der Karte zeigen » (ferme le tiroir, centre la marque) et « Markierung auf der Karte entfernen ».
- Sans plan lu : « nicht gelesen », aucun chiffre. Bandeau permanent : « Nur durchgespielt: nichts wird im Einsatzplan geändert, nichts gebucht, nichts gesendet. »

## Empfehlung

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218`, `planspiel:innen_zwilling_1218` et `concept:v2_echte_daten_1217` (tous AN en prod).

## Rückweg

Clé à « aus » : effet immédiat (les marques déjà posées disparaissent au rechargement de la page). Retrait complet : supprimer `host/konzeptKrise1221.js`, `host/konzeptKriseModell1221.js`, `host/KonzeptKrise1221.jsx`, `host/krisenStadt1221.js`, `host/pied1221/konzeptKrise.js`, le banc, la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Fichiers

`src/modules/planspiel1215/host/{konzeptKrise1221.js,konzeptKriseModell1221.js,KonzeptKrise1221.jsx,krisenStadt1221.js,pied1221/konzeptKrise.js}` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun moteur modifié.

## Bancs

`src/modules/planspiel1215/host/__tests__/konzept-krise-1221.test.jsx` (UTC et Europe/Berlin). Banc sur l'app montée (build local, coque réelle, monde PGlite inventé, clés AN de la prod) : `node scripts/planspiel-konzept-1221/krise-app.mjs --karte <CLES-PROD-1330.tsv>` (AUS : ni section ni marque ; AN : geste → calcul → tiroir + ville, aucune écriture).

## Standardwerte

Aucun seuil, aucune durée nouvelle (la semaine de 7 nuits est celle du moteur, `ziel/angespannt.js#TAGE_STANDARD`).
