# M11 · Audit PROJEKTE/NACHTRÄGE + MATERIAL sous la carte de prod EXACTE (05.12)

## Ce qui a été audité
- **Carte des clés :** `travail/M4/controle/carte-prod-afd5b1e51c-0801.json`, utilisée telle quelle (1370 clés, md5 ef46ff04285f).
  - Elle est injectée entière dans l'app de démo (`?demo=dispo`, `_readFromFuerBank`).
  - Depuis, M3 a signalé un seul changement : `netz:qe_saisie_1202` est repassée à aus. Cette clé ne touche aucun des écrans audités.
- **Base :** afd5b1e51c. Corrections sur `m11/audit-projekte-1205`.
- **Profils :** Geschäftsführung (gf), Einsatzleitung (el), Materialwirtschaft (mat), LN-Management (lnb), Projektmanager (pm).
- **Rendus :** 390 et 1280, clair et sombre.
- **Captures :** `avant/` (88 images) et `apres/`. Les mesures sont dans `avant/messungen.json`.
- **Écrans :**
  - Material → Mietmaterial ;
  - Projekte : liste, détail, Machbarkeit ouverte ;
  - Rentabilität (gf, pm) ;
  - Baustellen-Postfach.

## Résultat global
- Débordement horizontal : 0 partout.
- Erreurs de console : 0.
- « Keine Berechtigung » : aucune.
- ModulKopf : **0 dans Projekte et Material**, mais **1 dans Rentabilität**, voir le défaut D3.

## geld_sicht.material = ein, profil par profil (droit material.miete_geld)
| Profil | A le droit ? (MIETE_GELD_ROLLEN, miete.js:333) | Écran Material | Montants de location à l'écran |
|---|---|---|---|
| Leitung : gf (chefin) / el (einsatzleiter) | oui | oui | oui (Mietmaterial → Kennzahlen « laufende Mietkosten », Buchhaltung) |
| Material (material) | oui | oui | oui |
| lnb | non | **non** (absent de DISPO_ALLOW, roles.js:356) | aucun : ni dans Projekte, ni dans le Postfach, ni dans la Bilanz |
| Projektmanager | non | **non** (roles.js:359) | aucun montant affiché. **Mais** sa Rentabilité retire en silence les coûts de location, voir D4 |

- **Côté serveur :** migration 20261111109100:163-166 et 228-230.
  - Les profils sans le droit reçoivent `state:material` amputé des champs `miete[].preis`, `nebenkosten`, `endkosten`, `anhangId` et `anhangName`.
  - Le client lit alors sa part réduite (`kvEigen.js:9-14`).
- **Côté client :** tous les montants de Material → Mietmaterial dépendent de `mieteGeldSicht`. C'est le cas dans :
  - `MaterialMiete.jsx:52` (Kennzahlen, colonnes, CSV, Kaution) ;
  - `MaterialPostfach` ;
  - `MaterialWocheRecap` et `MaterialWochenRueckblick`.
- **Les autres chemins des montants :**
  - KostenJeAbteilung (koordination, :52-56) affiche « nicht gemessen » ;
  - le Postfach des domaines ne montre aucun montant ;
  - Projektierung n'utilise que des quantités ;
  - Dokumentation est couverte par `geld_sicht.doku`, qui est à ein en prod (ligne 249 de la carte).
- **Limite :** la démo ne contient aucune ligne de location, d'où « 0,00 € laufende Mietkosten ». L'affichage d'un montant réel ne se voit donc pas en capture ; les points ci-dessus viennent de la lecture du code, avec fichier et ligne.

## Défauts → fichier
| # | Défaut | Fichier:ligne | Profils | Statut |
|---|---|---|---|---|
| D1 | Dans la carte SOLL, un champ **verrouillé** (disabled) s'affichait exactement comme un champ à remplir : fond blanc, encre pleine, même bord. Seul le curseur différait. La règle de la refonte `qm.js:76` (`.inp:not(.jw):not(.datum-feld)`) écrase le style disabled de `styles.js:5709`. | src/styles/refonte/qm.js:76 | lnb (45 champs SOLL verrouillés) | **CORRIGÉ (M11)** dans `src/styles/projektFormat.js`, sur les cartes de M11 seulement : fond `--grund`, encre `--tx-muted`, bord en tirets. Banc `projekt-lesend-browser` : rouge avant (fond du champ = fond de la carte, en clair et en sombre), vert après, en Berlin et en UTC |
| D2 | Le crayon de « Ist (h) », avec l'infobulle « Editierbar », s'affichait aussi pour lnb, qui ne peut pas écrire. | ProjekteBereich.jsx:880, :895 | lnb | **CORRIGÉ (M11)** en CSS : le crayon est caché quand les champs Ist sont tous verrouillés. Contre-épreuve : qui peut écrire garde le crayon et des champs ouverts. L'infobulle « Editierbar » reste dans le JSX (l.880) ; la retirer demande de toucher le JSX, à décider par M3 |
| D3 | **ModulKopf visible sous la carte de prod** dans Controlling → Rentabilität (« RESSORT Controlling »). `ZentraleKopf` dessine un ModulKopf dès que `ui:zentrale_kopf` est à an, sans regarder `ui:entete_alle_1123` / `enteteVueAn`. Les mêmes appels existent pour Fuhrpark (FuhrparkSuche.jsx:44), Personal (VerwaltungBereich.jsx:3112), Dokumentation (DokumentationBereich.jsx:268) et Lohn (LohnBereich.jsx:2764) : à vérifier sur ces écrans. | src/modules/gemeinsam/ZentraleKopf.jsx:10 ; appel dans StatistikBereich.jsx:2081 | gf, pm (et tous les profils qui ouvrent ces Zentralen) | **Hors du périmètre de M11, à attribuer.** Correction proposée : `if (!zentraleKopfAn() \|\| enteteModellAn()) return null;`, ou le même test par vue, comme LnZentrale.jsx:61 |
| D4 | La Rentabilität du PM perd **en silence** les coûts de location. `kostenAusMietmaterial` ne vérifie aucun droit : sans prix (filtré par le serveur), `kostenImMonat` = 0, donc aucune position. Le coût affiché est plus bas et le Gewinn plus haut, sans avertissement « nicht gemessen ». | src/modules/statistik/sammler.js:976-1003 (appel :807) | pm (et statistiker) | **Hors du périmètre de M11, logique, à attribuer.** Correction proposée : quand `!mieteGeldSicht(drole)` et qu'il existe des locations actives, marquer les coûts « Mietmaterial nicht gemessen », comme l'avertissement Lohn (StatistikBereich.jsx:1329) |
| D5 | Risque : le serveur livre aussi la ligne complète aux porteurs de `schreiben.material` (migration 109100:145), alors que le client ne regarde que `material.miete_geld`. Si l'on retire un jour `miete_geld` à el ou à mat, les montants seront cachés à l'écran mais arriveront quand même dans le navigateur. | supabase/migrations/20261111109100_geld_sicht_schalter.sql:145 ; miete.js:333-336 | el, mat (si les droits changent) | À documenter (runbook geld-sicht). Aucun effet aujourd'hui |
| D6 | LN-Modus : le `select` verrouillé (« Nur die Leitung stellt den LN-Modus ein ») garde le même aspect blanc, pour la même raison que D1. | carte LN-Modus (M12) ; qm.js:76 | lnb, pm | **M12.** La règle D1 peut lui être étendue s'il le souhaite |
| D7 | Material → Mietmaterial, en 1280 en haut de page : la bulle flottante de l'assistant (« J ») recouvre le bouton « + Mietmaterial erfassen ». | capture `avant/mat-material-miete-1280-hell.png` | gf, el, mat | Hors du périmètre de M11 (Material ou bulle commune), à attribuer |

## Vérifié et conforme
- **lnb dans Projekte :**
  - aucun champ SOLL ouvert (0 sur 45) ;
  - Nachtrag-Kandidaten et « Nachtrag frei erfassen » absents ;
  - Löschen et Archivieren absents ;
  - seuls PDF, les filtres et la navigation restent.
- **Machbarkeit pour lnb :** le calcul est ouvert (simulation). L'enregistrement d'une variante dépend de `rolleDarf("projekte")` et son acceptation de `rolleDarf("nachtrag_entscheiden")` (MachbarkeitPanel.jsx:96-97).
- **« + Funktion » dans le SOLL :** il ne fait qu'afficher ou masquer les colonnes vides (`setSollAlle`). Il n'écrit rien.

## Branche, bancs, captures
- **Branche :** `m11/audit-projekte-1205` = 98ece8b7e5, partie de afd5b1e51c.
- **Fichiers touchés (3) :**
  - `src/styles/projektFormat.js` (+6) ;
  - le banc neuf `projekt-lesend-browser.test.js` ;
  - la scène `browser/projekt-format.jsx`, qui accepte `?drole=`.
- **Banc `projekt-lesend-browser` :** 3 cas.
  - Rouge avant la correction : fond du champ = fond de la carte, `rgb(255,255,255)` en clair et `rgb(27,34,45)` en sombre.
  - Vert après, en Berlin et en UTC.
  - Contre-épreuve avec master : champs ouverts, bord plein, crayon présent.
- **Bancs format + klassen-existieren + ein-wort + wortlaut-444 :** 97/97 en Berlin et en UTC.
- **568 bancs ciblés (Berlin) :** 567 passent dans les lots.
  - cibles-app-browser a échoué une fois parce que le lot a dépassé le temps imparti ; relancé seul, il passe 3/3.
- **Captures `apres/` :** lnb et pm, en 390 et 1280, clair et sombre (36 images).
  - Débordement 0, erreurs 0.
  - ModulKopf : 0, sauf dans Rentabilität (D3, pas encore corrigé).
