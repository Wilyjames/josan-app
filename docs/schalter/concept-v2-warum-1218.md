# concept:v2_warum_1218 — V2 · « Warum? » sous chaque verdict, lien du cas et retour (concept 5.2, 10.1 ; plan 1217, V2-MZ Lot C)

**Clé** : `read_from["concept:v2_warum_1218"] = "an"` — AUS par défaut (absente).
Lue par `src/modules/v2/ansicht/warum/schalter.js` (`warumAn`) ; montée par `src/modules/v2/ansicht/Teile.jsx`
`VerdiktBlock` (lignes existantes complétées, aucune ajoutée) : partout où un verdict V2 s'affiche (Lage, Wochenplan,
Dossier, Mein Zwilling), avec les écrans dont la clé est déjà AN.

**Profil** : wie die V2-Bildschirme, die ein Verdikt zeigen (Lage, Wochenplan, Dossier, Mein Zwilling), nur lesend; ohne Recht weder Name noch Grund, nur „nicht freigegeben“.

**Rückweg** : clé absente ou ≠ "an" → `warumDazu` rend null : le bloc de verdict est identique à l'octet, rien n'est calculé. L'app est identique à l'octet ; rien n'est écrit, aucune migration, rien ne reste en base.

## Ce que fait la clé
- « Warum? » (5.2) : Baustelle · Team ── Schicht, puis les conditions : Funktionen und Besetzung, Abwesenheiten (nur ob,
  nie warum), Fahrer/Fahrzeug/Plätze, Material, Bett — chacune « geprüft », « offen » ou « unbekannt » (source non lue :
  jamais « geprüft »), avec ses sources et ce qui en dépend ; la suite (Ausführung → LN → Freigabe → Bilanz → Rechnung)
  « nicht gemessen ». Le motif privé d'une absence ne sort jamais.
- Lien du cas (10.1) : jour, Baustelle, Schicht, empreinte ; un lien périmé rouvre la version courante avec le résumé des
  changements ; un cas devenu invisible ne montre aucun libellé. « Link kopieren » : presse-papiers local seulement.
- Lien planning ↔ dossier (C2) : l'adresse du cas est `?v2fall=<lien>` (jamais le # : la bibliothèque d'auth le
  consomme). L'écran qui porte ce verdict l'ouvre de lui-même — Wochenplan copie et réel (la ligne du cas), Lage (verdicts
  dépliés) — « Warum? » ouvert avec « aktuell » ou « veraltet » + résumé des changements ; cas invisible : « Der verlinkte
  Fall ist hier nicht sichtbar. », aucun libellé. Hôtes : V2WochenplanBand.jsx, V2LageKopf.jsx, anschluss/EchtAnsicht.jsx
  (lignes existantes complétées, aucune ajoutée). Clé AUS : l'adresse n'est pas lue.
- Dans le Dossier 17.2 (section « 6 · Warum? », repris de la fenêtre V2, reprise/v2-warum-1218 @341f01f673 — une seule
  clé, celle-ci) : la chaîne d'une Schicht du besoin au paiement (Bedarf → Einsatz → Schicht → Team und Reserve →
  Bedingungen ; puis « Danach » : Ausführung, LN, Freigabe, Bilanz, Rechnung, Zahlungseingang « noch nicht », jamais un
  chiffre), les conditions geprüft / offen / unbekannt avec « zur Quelle » (module et contexte Tag · Baustelle · Schicht ;
  désactivé quand l'écran ne sait pas naviguer ; jamais la paie), « Was hängt davon ab? » depuis une personne
  (dossier/graph.js, mêmes ids de Schicht que la Lage), le Machbarkeitsnachweis (szenario/nachweis.js, heure de Berlin).
  Profil sans droit : ni nom ni motif, « nicht freigegeben ». Hôte : V2Dossier.jsx (lignes existantes complétées).
- Retour Dossier → Wochenplan : « Im Dossier ansehen » garde la sélection et la position ; « Dossier schließen » (sur la
  ligne ou dans le dossier) les rend, focus sur le geste de départ. Hôte : V2WochenplanBand.jsx (lignes complétées).
- Retour : la position de lecture et le focus reviennent au geste de départ ; arrivé par un lien, le paramètre v2fall est
  retiré de l'adresse (history.replaceState, sans rechargement).

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune migration.

## Lot C · A (18.12, plan 1217, concept l. 280, E1-155) — la tuile du Leitstand : période et retour
- `warum/kachelWeg.js` : clé AN, une tuile du Leitstand qui ouvre un module (`onGehZu`) prend l'adresse de la maison
  `/<vue>/kw<s>-<année>` avec la semaine lue au Leitstand (un `?v2fall=` présent suit) ; la coque relit l'adresse et juge.
  Le point de départ (adresse, période choisie, défilement, tuile) reste en mémoire de l'onglet ; au Retour, le Leitstand
  reprend la période choisie, la position et le focus sur la tuile. Rien n'est écrit, aucun stockage.
- Montage (arbitrage de la coordination, 18.12 21:31) : l'hôte `zwillingRegler/leitstand/Leitstand.jsx`, l.343 (la ligne du rendu de la vue) complétée
  (`onGehZu={kachelGehZu(onGehZu, { heute })} zeitraumStart={kachelRueckZeitraum() || undefined}`) et l'import sur la l.348
  (la l.346 reste à SELBST) ; 350 lignes comme la base ; `LeitstandPremium.jsx` (épinglé) intouché. Les bancs lage-voll ⑤,
  terrain ⑤ et ecrans-echt ⑤ retirent EXACTEMENT ce complément de leur comparaison à l'octet. La période choisie est lue
  AU CLIC au curseur de semaine (`.zqz[data-versatz]`, q6/Zeitregler.jsx). Hôte nommé dans la garde `v2/zeit` (V2_HOSTS).
  AUS : la porte d'hier elle-même, `zeitraumStart` absent.
- Banc : `src/modules/v2/ansicht/warum/__tests__/warum-kachel-1218.test.jsx` (AUS = même porte ; aller, retour, focus ;
  rendu du Leitstand identique AUS / AN au repos).

## Lot C · D (18.12, concept 16.8, E1-398) — « Seit der Simulation » : ce qui a changé, ce qui reste valable
- `anschluss/seitSimulation.js` (pur) : entre l'état de l'app au premier affichage (le point de la simulation) et l'état de
  maintenant, `aenderungenErkennen` / `invalidierung` (neuberechnen.js, tableau 16.8) sur les deux lectures `lauf` : les lignes
  16.8 touchées (en nombres), les engagements à recalculer, restés valables, disparus ; gestes suspendus si un droit change.
- `anschluss/SeitSimulation.jsx` : le bandeau des vues réelles Vergleich et Krise (EchtAnsicht.jsx, lignes complétées) ;
  « Neuen Stand übernehmen » fait du nouvel état le point de départ. Aucun nom, lieu ni id ; sans droit Plan : rien.
  Lecteur et sortie inscrits dans `sicht.js` (LAUF_LESER, AUSGAENGE). AUS : null.
- Banc : `src/modules/v2/anschluss/__tests__/seit-simulation-1218.test.jsx`.

## Lot C · C (18.12, concept 5.2, E1-176) — « un clic sur le véhicule affiche tous les trajets qui en dépendent »
- `ansicht/warum/fahrten.js` (pur) : sur la copie du ch. 09 (`kriseWelt`) et le plan choisi (P0 · P1 · P2), une Fahrt par
  Einsatz ; relations fahrt → fahrzeug (`faehrt_mit` = mis par `gesamtPruefen`, `kandidat` = admis, pas mis), person → fahrt
  (`mitfahrer`). Le véhicule cliqué : `dossier/graph.js wasHaengtAb(g, fahrzeug, { zielArt: "fahrt" })` ; chaque Fahrt garde
  son chemin (ids de relation). Véhicule à l'atelier : ses Fahrten « fallen aus » ; rien n'est changé au Fuhrpark.
  Profil sans droit : Mitfahrer « nicht freigegeben ».
- `ansicht/warum/FahrzeugFahrten.jsx` : un bouton par véhicule (`aria-pressed`, `data-geste="v2-fz-fahrten"`), la liste
  annoncée (`aria-live`). Hôte `ansicht/V2Krise.jsx` : l.13 (import) et l.82 (rangée « Fahrzeuge ») complétées, aucune ligne
  ajoutée. AUS : null, l'écran Krise est celui d'avant.
- Banc : `src/modules/v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx`.

## Lot C · E (18.12, concept 10.7 « Chargement », E1-396) — la dernière valeur datée, jamais une autre semaine sous « heute »
- Constat (AUS, inchangé) : Mein Zwilling (« Meine Aufgaben heute ») prend les verdicts de la semaine que MONTRE le Wochenplan ;
  le plan sur la semaine suivante, ses verdicts apparaissent sous « heute ».
- `anschluss/heuteDatiert.js` : la semaine montrée contient heute → rien ne change ; sinon, la semaine de heute chargée par
  l'app → le calcul se fait sur elle ; pas chargée → la dernière valeur datée SI le contexte est identique (même jour, même
  lecteur donc mêmes droits), avec « Letzter gelesener Stand von heute (Mi 16.12., 21:00) » et « Erneut prüfen » ; sinon
  « Die Woche von heute ist gerade nicht geladen » et aucun verdict. Mémoire de l'onglet seulement (aucun stockage).
  Lit echt.js : inscrit dans `sicht.js` LAUF_LESER ; sa sortie passe par `EchtAnsicht.jsx`.
- Montage : `useV2Verdikte` prend l'option `heuteWoche` (EchtAnsicht.jsx, lignes existantes complétées) ; `V2MeinZwilling.jsx`
  l.113 la passe à `warumAn()` (import sur la l.18). AUS : l'appel d'avant, à l'identique.
- Banc : `src/modules/v2/anschluss/__tests__/heute-woche-1218.test.jsx`.

## Lot C · F (18.12, E1-374 avec E1-179 et E1-239) — le parcours entier : manque → contrôle commun → dossier → retour
- Banc Chromium `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218-chromium.test.js` (vrais composants, une coque
  qui relit l'adresse au popstate comme celle de l'app, 390 clair et 1280 sombre) : la Lage montre B « nicht möglich » →
  « Warum? » (Besetzung offen, lien du cas) → le cas ouvert par son lien dans le Wochenplan (`/plan/kw51-2026?v2fall=…`,
  « aktuell », même id) → « Im Dossier ansehen » (Dossier 17.2 de la même Schicht ; « Was hängt davon ab? » : les mêmes ids)
  → « Dossier schließen » (focus sur la ligne B) → Retour du navigateur : la Lage, « Warum? » de B rouvert (focus sur
  « Zurück zum Verdikt ») → « Zurück zum Verdikt » (focus sur le geste de départ). Aucune requête, aucune erreur.
- Deux défauts d'assemblage trouvés par ce parcours, corrigés :
  · arrivé par le lien, le « Warum? » de B s'ouvrait AUSSI dans le Dossier et empilait son point ; « Dossier schließen »
    dépilait ce point et fermait la ligne B → `useWochenplanRueck` dépile jusqu'à son propre point (`wochenplan:`) :
    ce qui a été ouvert dans le dossier se ferme avec lui ;
  · au Retour, la Lage remontait avec « Warum? » fermé et la liste repliée (E1-179) → `ruecksprung.js` retient l'adresse
    où « Warum? » était ouvert quand l'écran disparaît par une navigation (`offenVerlassen`) ; à cette adresse, le cas se
    rouvre une fois (`wiederOffen`, dans les 30 min) et la Lage déplie sa liste (`wiederDa`, V2LageKopf.jsx : import l.16 et
    ligne de la liste complétés, 0 ligne ajoutée) ; « Zurück zum Verdikt » l'oublie. Mémoire de l'onglet, aucun écouteur,
    aucun stockage.
- Banc node : `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218.test.jsx`. AUS : « Warum? » n'est pas rendu, rien
  n'est retenu, la Lage est celle d'avant.

## Pose N — Empfehlung (V2-RACCORD, 19.12.2026, ordre COORD 08:46Z)

**Empfehlung: an** — explique un verdict déjà affiché (conditions geprüft / offen / unbekannt, sources) ; jamais un motif d'absence, jamais un chiffre de paie ni de facture (« noch nicht »). Sur données réelles, rien d'inventé.
**À allumer avec** : `concept:v2_echte_daten_1217` et `fix:v2_sans_kopie_1219` (sinon « Warum? » explique la Kopie) ; les écrans qui montrent un verdict (Lage, Wochenplan, Dossier, Mein Zwilling).
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/v2/ansicht/warum/schalter.js`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie, les projets, Aufträge ou Nachträge.
