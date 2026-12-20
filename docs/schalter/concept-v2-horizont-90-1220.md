# concept:v2_horizont_90_1220 — V2 · Zeit: 90 Tage, Spannen und Annahmen statt Genauigkeit je Schicht (compte 3, 20.12.2026)

**Clé** : `read_from["concept:v2_horizont_90_1220"] = "an"` — livrée **AUS**. Agit seulement avec `concept:v2_echte_daten_1217` AN **et** l'écran Zeit (`concept:v2_ecran_zeit_1219` + `concept:v2_zeit_genau_1219`) AN.
Lue par le client seulement (`src/modules/v2/ansicht/zeitluecken1220/horizont90.js`, `horizont90An` : « an » strict des deux clés ; toute erreur → AUS).

**Retour** : concept §13.1 l. 935 (13-08) — « 90 jours : comparer des fourchettes et des hypothèses. **Une précision à la vacation serait trompeuse sans planning disponible.** »

**Pourquoi** : l'horizon « 90t » n'était qu'un texte (`HORIZONTE` de `zeit/zeitachse.js` : « Spannen und Annahmen ») ; aucune fourchette n'était calculée.

**Ce que fait la clé** : sous la Bezugszeit de l'écran Zeit, une carte « 90 Tage · Spannen und Annahmen » (lecture seule) :
- **la fourchette** : « Spanne je Woche a – b Std. · über 90 Tage c – d Std. » ;
- **la méthode, écrite à l'écran** : « kleinste und größte Wochensumme (Dauer der Schicht × Posten im Plan, ohne stornierte Schichten) aus n gelesenen Wochen (TT.MM.JJJJ – TT.MM.JJJJ); 90 Tage = Wochenspanne × 90 / 7 ». Durée calculée sur des instants Berlin (nuit et nuit du changement d'heure comprises) ; « Posten im Plan » = postes tenus + postes ouverts de la case ; arrondi une seule fois, à l'affichage ;
- **l'hypothèse, nommée** : « Annahme: die kommenden Wochen bleiben in dieser Spanne · im Wochenplan gelesen: k von 13 Wochen des Zeitraums » ;
- **jamais de précision par Schicht** : « keine Genauigkeit je Schicht: ohne Planung wäre sie irreführend » ; aucune valeur par Schicht, aucun nom, aucune Baustelle ;
- une Schicht sans heure lisible n'entre pas dans la somme et est comptée à part ; aucune semaine lue : « Spanne nicht gelesen ». Une semaine déposée sans Schicht compte 0 (lue et vide).

**Profil** : jedes Profil mit der Ansicht „plan“ ; ohne Plan-Recht (Mitarbeiter) : nur „keine Berechtigung für den Wochenplan, hier wird nichts angezeigt“.

**Empfehlung: an** — la fourchette vient seulement des semaines lues, sa méthode est à l'écran.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Lecture seule : rien n'est écrit ni envoyé ; aucun montant (des Std. de plan seulement) ; la paie n'est ni lue ni importée (banc : graphe d'import par le nom).

## À allumer avec
`concept:v2_echte_daten_1217`, `concept:v2_ecran_zeit_1219`, `concept:v2_zeit_genau_1219`.

## Ce qui est lu
Les semaines déposées par le relais du Wochenplan (`anschluss/appStand.js`, `weeks`), lues sans `lib/woche.js` par les lecteurs de la V2 : `ziel/lesen/wocheEntpacken.js` et `personal/lesen/wocheLesen.js` (`schichtenAusWochen`, ordre indifférent). Aucune requête, aucune écriture, aucune migration, aucune porte neuve.

## Standardwerte (valeurs par défaut)
Horizon : 90 jours (le concept) à partir du jour présent (Berlin), relu chaque minute. Aucun seuil, aucun coefficient inventé : 90 / 7 = le nombre de semaines du créneau. Interrupteur : la clé ET `concept:v2_echte_daten_1217`.

## Rückweg
Remettre la clé à « aus » : `horizont90Dazu()` rend null — aucun hook, aucun nœud : l'écran Zeit identique **à l'octet** (banc : 8 variantes + deux semaines déposées, contre la référence calculée dans le même processus, clé absente).
Retrait complet : supprimer `zeit/horizont90.js`, `ansicht/zeitluecken1220/horizont90.js` + `Horizont90.jsx`, `horizont90Dazu` dans `dazu.js`, le nom importé et l'appel dans `ansicht/zeit/V2ZeitBand.jsx` (`v2ZeitDazu`), la ligne de `pilot/plan.js`.

## Fichiers
`src/modules/v2/zeit/horizont90.js` (neuf, voisin de `zeitachse.js`, non exporté par `zeit/index.js` : la liste d'exports de `zeit/index.js` est épinglée par des bancs ; `zeitachse.js` inchangé), `src/modules/v2/ansicht/zeitluecken1220/{horizont90.js,Horizont90.jsx,dazu.js (ajout)}`, `src/modules/v2/ansicht/zeit/V2ZeitBand.jsx` (+1 nom importé, +1 appel dans la ligne de montage), `src/modules/v2/pilot/plan.js` (1 ligne), cette fiche.

## Bancs
`src/modules/v2/ansicht/zeitluecken1220/__tests__/horizont-90-1220.test.jsx` (UTC + Europe/Berlin) : clé AUS = octet (référence calculée), identité (toBe) ; AN = carte montée, 0 requête ; durée Berlin (nuit, changement d'heure de printemps et d'automne), fourchette, × 90 / 7, stornierte exclues, heure illisible comptée ; méthode et hypothèse écrites ; aucune valeur par Schicht ; Mitarbeiter sans détail ; texte visible ; graphe sans paie.
