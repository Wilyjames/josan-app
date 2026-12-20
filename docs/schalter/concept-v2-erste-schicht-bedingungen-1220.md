# concept:v2_erste_schicht_bedingungen_1220 — „Meine Signale“: neue Person erst erledigt, wenn die Bedingungen für den ersten Einsatz erfüllt sind (Konzept §12.1, l. 895)

**Clé** : `read_from["concept:v2_erste_schicht_bedingungen_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte
`read_from` déjà lue par `v2Signale` (`src/modules/v2/anschluss/signale.js`, même voie que `concept:v2_abschluss_ln_1220`) ; aucune lecture de plus.
Il faut AUSSI les clés d'hier de « Meine Signale » et des faits du serveur (`concept:signale_v2_1216`, `concept:v2_signale_1218`,
`concept:v2_echte_daten_1217`, `concept:v2_terrain_l1_1218`, `concept:v2_audit_terrain_1218`) : sans elles, aucun dossier « Aufnahme » n'existe en V2.

**Retour** : sous la clé, la ligne d'un dossier « Aufnahme » (nouvelle personne) dit sa première Schicht et chaque condition :
« Erster Einsatz: Schicht TT.MM.JJJJ, hh:mm Uhr · Bedingungen offen: Nachweis für 100 SI: erfüllt; Dokumente für 100 SI: nicht gelesen;
Einsatztag: nicht gelesen; Einteilung: erfüllt; Konto, Rolle, Ausrüstung, Zugang, Unterweisung: nicht gelesen ».
Si « Ergebnis geprüft » est posé sans conditions remplies, la ligne RESTE, avec « nicht abgeschlossen: … ».

**Profil** : die Profile, an die der Fakt „Aufnahme“ geht (Verwaltung, Material, QM …), mit „Meine Signale“. Ein Mitarbeiter: nichts (er sieht nur sich).

**Rückweg** : clé ≠ "an" → `v2Signale` ne calcule rien et n'ajoute aucun champ `ersteSchicht`, `abschlussStand` rend l'objet d'hier,
`meineV2Signale` rend les lignes d'hier (banc : sérialisation identique avant/après, calculée à l'exécution). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.1, tableau, ligne « Nouvelle personne » (l. 895) : le dossier se clôt quand « les conditions réellement exigées pour la première
mission sont remplies ». Avant : seul l'événement `aufnahme` existait (propagation/ereignisse.js), sans aucune liste de conditions, et la ligne
disparaissait dès la marque « Ergebnis geprüft ».

## Ce que fait la clé AN
- La personne est rattachée au fait du serveur par le MÊME identifiant que l'émetteur (`person:<kurzHash(person|id)>`, `zwillingZustand/n3Emittenten1213.js`).
- Sa 1re Schicht = sa première Zuteilung du plan réel (Wochenplan, semaine lue J−1 … J+1). Les conditions sont celles que le moteur V2 juge
  RÉELLEMENT pour ce poste (`personal/motor.js`, `kandidaten[].gruende` de cette personne, `verdikt.quellen`) :
  - « Nachweis für <Funktion> » (Qualifikationen : titre absent ou périmé → nicht erfüllt ; à vérifier → offen) ;
  - « Dokumente für <Funktion> » (Mitarbeiter-Dokumente : dossier bloquant → nicht erfüllt) ;
  - « Einsatztag » (Abwesenheiten, Schulungen, Verfügbarkeit : une absence s'écrit « Abwesend », jamais un motif) ;
  - « Einteilung » (double Einteilung du Wochenplan, chevauchement, repos, Baustelle — sans nom de lieu).
- Une source non lue → « nicht gelesen ». Les points du catalogue sans source V2 (Konto, Rolle, Ausrüstung, Zugang, Unterweisung) → « nicht gelesen ».
- Fermé seulement si « Ergebnis geprüft » est posé ET toutes les conditions sont « erfüllt ». Canal « still », aucun envoi, aucune écriture.
  Ni paie, ni montant, ni Projekte, ni motif d'absence, ni nom, ni id, ni lieu.

## Ce qui manque (dit tel quel)
- Konto, Rolle, Ausrüstung, Zugang, Unterweisung : aucune source lue en V2 → « nicht gelesen » ; tant qu'elles manquent, aucun dossier « Aufnahme »
  ne se ferme (jamais sur une supposition). Une lecture de ces points demande une source (et peut-être une migration) : non écrite ici.
- « Mitarbeiter-Dokumente » et « Schulungen » : lus seulement quand l'état chargé les porte (relais `appStand`) ; sinon « nicht gelesen ».
- Une 1re Schicht hors de la semaine lue : « noch nicht eingeplant » (la semaine montrée seulement).

## À allumer avec
Les clés ci-dessus (déjà AN en prod pour « Meine Signale »). AN avant les sources : la ligne dit honnêtement « nicht gelesen » et ne se ferme plus sur la seule marque.

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/personal/ersteSchicht.js` (nouveau : clé, rattachement, conditions), `src/modules/v2/propagation/audit12.js` (`abschlussStand` :
`ersteSchicht`, conditions déjà calculées par l'appelant, aucun import neuf), `src/modules/v2/anschluss/signale.js` (`v2Signale` : champ `ersteSchicht` ;
`meineV2Signale`) ; ligne dans `src/modules/v2/pilot/plan.js`. `propagation/ereignisse.js` : non touché (le critère y est déjà).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/personal/__tests__/erste-schicht-bedingungen-1220.test.js` : clé AUS = octet (abschlussStand, v2Signale, meineV2Signale) ; AN : conditions
sur le plan réel du banc (1re Schicht, double Einteilung, personne absente, sans Schicht), « Abwesend » sans motif, « nicht gelesen » pour toute source
non lue, la marque seule ne ferme pas, aucun appel réseau, aucun id, nom, lieu ni montant à l'écran, un MA ne voit rien.

## Standardwerte
Aucune valeur à régler. Heure de Berlin, TT.MM.JJJJ.
