# fix:v2_personentag_uhrzeit_1220 — V2 · Journée-personne : die Uhrzeit wird geprüft (concept 19.2g, l. 1514)

**Profil** : kein eigenes Profil und kein eigenes Recht — Regel des Rechenkerns (L0), für jedes Büro-Profil, das die V2 sieht (Geschäftsführung, Büro, Disposition). Kein Mitarbeiter-Profil, kein Planspiel.

**Clé** : `read_from["fix:v2_personentag_uhrzeit_1220"] = "an"` — livrée **AUS**. Lue par `src/modules/v2/anschluss/personentagUhrzeitTor.js` (`personentagUhrzeitAn`).
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS.

**Retour** : clé absente ou ≠ « an » → `personentagStundePruefer()` rend `personentagStunde` ELLE-MÊME (`toBe`) : « Uhrzeit nicht geprüft », exactement comme hier. `gemeinsameTage` et `regeln.js` ne sont pas modifiés.

## Pourquoi
Concept 19.2g (l. 1514) : « Journée-personne : capacité d'une personne sur une journée selon le mode de calcul. Sa disponibilité sur une heure précise reste à vérifier. » Aujourd'hui `gemeinsameTage` dit quels JOURS toute l'équipe est libre ; `personentagStunde` répond « Uhrzeit nicht geprüft » (rien n'est vérifié) et `gemeinsameTage` n'a aucun lecteur.

## Ce que fait la clé
- **Moteur** `src/modules/v2/l0/personentagUhrzeit.js` (pur, kern seulement) : `personentagUhrzeit(r, daten)` vérifie une fenêtre horaire (segment, Berlin) pour chaque personne de l'équipe.
- **Donnée réelle déjà lue par l'app** : les Zuteilungen du plan, tels que `personal/lesen/planLesen.js` les produit (`{ ressourceId, engagementId, segment }`). Une personne déjà inscrite ailleurs sur cette heure est « belegt » ; deux plages qui se touchent ([06:00, 14:00) et [14:00, 18:00)) ne se chevauchent pas ; la Schicht de l'engagement lui-même (`ausser`) ne bloque pas.
- **Absence** : seulement « Abwesend » (oui / non), jamais le motif ; l'appelant la lit (`abwesenheit`), sinon elle n'est pas affirmée.
- **Sortie** : `{ stundeGeprueft, stundeText, fenster, personen, frei, belegt, abwesend, nichtGelesen, alleFrei }`. Texte : « Tag frei, Uhrzeit geprüft: 2 von 2 Personen frei 06:00–14:00 Uhr » ou « Uhrzeit geprüft: 1 von 2 Personen frei … · 1 belegt ». Aucun id, aucun nom, aucun montant, aucune ville.
- **Manque** : plan non lu, fenêtre illisible, aucune personne lue, absence « nicht gelesen » → « Uhrzeit nicht gelesen » (jamais « frei », jamais 0). Jour non commun → « Tag nicht gemeinsam frei » ; équipe non faisable → « Uhrzeit nicht geprüft » comme hier.
- **Rien n'est écrit** : aucune base, aucun réseau, aucune migration. Les entrées ne sont pas modifiées.

**Hôte** : AUCUN écran ne lit encore cette mesure (`gemeinsameTage` n'est lu que par `modell/fuenfGruende.js grundB`, clé `concept:v2_modell_ebenen_1219`, qui n'a pas d'hôte). BESOIN écrit à COORD3 : un hôte (hors fichiers épinglés) qui passe à `personentagStundePruefer()` le segment de la Schicht, les Zuteilungen de `planLesen` et les absences de `abwesendAm`.

**Empfehlung: an** — lecture seule, rien n'est écrit ; sans hôte, aucun effet visible tant qu'un écran ne l'appelle pas.
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun motif d'absence, aucune ville, aucun id à l'écran.

## À allumer avec
Rien : indépendante. Un futur hôte devra être sous `concept:v2_echte_daten_1217` AN (les données réelles).

## Rückweg
Remettre la clé à « aus » (ou la retirer) : la porte rend `personentagStunde` elle-même ; sortie identique à l'octet. Retrait complet : supprimer `l0/personentagUhrzeit.js`, `anschluss/personentagUhrzeitTor.js` et le banc ; rien d'autre n'est touché. Rien en base.

## Fichiers
- `src/modules/v2/l0/personentagUhrzeit.js` (neuf, pur) · `src/modules/v2/anschluss/personentagUhrzeitTor.js` (neuf, la clé ; hors l0 car un banc exige l0 sans `lib/`)
- Aucun fichier existant modifié : `l0/regeln.js` (`gemeinsameTage`, `personentagStunde`) reste à l'octet.

## Bancs
- `src/modules/v2/l0/__tests__/personentag-uhrzeit-1220.test.js` : AN = l'heure vérifiée sur le plan lu par `planLesen` (libre, belegt, contigu, ausser, Abwesend sans motif, 25.10 et 29.03), données absentes = « nicht gelesen », rien d'écrit ; AUS = la porte rend `personentagStunde` (toBe) et la sortie est identique à l'appel direct (référence calculée à l'exécution).

## Standardwerte
Aucune valeur à régler : un interrupteur. Fenêtre, plan et absences viennent de l'appelant (données lues) ; rien n'est supposé.
