# concept:v2_dossier_akte_1220 — Dossier einer Schicht: auslösendes Ereignis, Vorfall, erreichte Objekte mit Version, schon getan (Konzept §12.2, l. 908)

**Clé** : `read_from["concept:v2_dossier_akte_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte `read_from`
déjà lue par le dossier (`src/modules/v2/anschluss/SignalMarken.jsx`, même lecture que `fix:bestaetigung_version_1219`) ; aucune lecture de plus.
Le dossier n'existe que sous `concept:v2_signal_zustaende_1218` (droit « plan », Wochenplan V2) et les clés de « Meine Signale »
(`concept:signale_v2_1216`, `concept:v2_signale_1218`, `concept:v2_echte_daten_1217`) : sans elles, rien, comme avant.

**Retour** : sous la clé, le dossier d'un signal montre une petite liste « Akte des Dossiers » :
« Vorfall: Schicht 16.12.2026, 06:00 Uhr », « Auslösendes Ereignis: Schicht ohne Besetzung · Schicht 16.12.2026, 06:00 Uhr · Meldezeit: nicht gelesen »,
« Erreicht: Schicht … · Version: nicht gelesen » (+ « Version der Bestätigung: … » si elle est lue), « Schon getan (dein Profil): Gelesen am … ».

**Profil** : die Profile mit Planrecht (Wochenplan V2 des Büros). Ein Mitarbeiter: nichts (kein Dossier, kein Planspiel).

**Rückweg** : clé ≠ "an" → `akte` vaut null, rien n'est rendu : le dossier d'hier, à l'octet (banc renderToStaticMarkup, avant/après
calculés à l'exécution). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.2 (l. 908) : « Le dossier conserve un identifiant d'événement source, un identifiant d'incident, la version de chaque objet atteint et
les actions déjà réalisées. » Avant : `dossierAkte` (`propagation/audit12.js`) n'avait aucun appelant hors legacy, aucun écran ne montrait la
source ni l'incident, et les versions des Schichten n'étaient jamais fournies.

## Ce que fait la clé AN
- **Aucun id technique à l'écran** : chaque identifiant devient une référence lisible — sorte du fait (titre du catalogue §12.1) + objet + date
  TT.MM.JJJJ et heure (Berlin). L'id d'événement `ereignis:<art>:<objet>` = « Auslösendes Ereignis: <titre> · <objet> » ; l'id d'incident
  (`dossier:<objet>`) = « Vorfall: <objet> » (+ « n Ursachen » si deux incidents touchent le même objet : deux causes, gardées).
- Objets atteints (`dossierAkte`) : la Schicht source et les Schichten touchées, une fois chacune ; « Version: nicht gelesen » tant qu'aucune version
  entière n'est lue ; la version de la Bestätigung (A15) s'ajoute quand elle est lue.
- Actions déjà faites : les quatre marques du profil (table v2_signal_marken, déjà lue) ; l'heure seulement si le cycle K-R4 l'a lue, sinon
  « (Zeit nicht gelesen) » ; marques non lues → « Schon getan: nicht gelesen ».
- Santé : jamais le motif (« Schicht ohne Besetzung »). Projekte/Geld : aucune fiche. Aucun nom, aucune ville, aucun montant, aucune écriture.

## Ce qui reste « nicht gelesen » (dit tel quel)
- **Meldezeit** : les événements du dossier ne portent pas l'heure de leur signalement (événements V2 des verdicts : aucune ; faits du serveur :
  `ereignisseAusFakten` ne la reprend pas).
- **Version de chaque objet** : aucune version entière par Schicht n'existe côté V2 (`appStandVersion` est la version de tout l'état, pas d'un objet).
- **Heure des actions** sans la clé du cycle (`concept:v2_signal_kreislauf_1219`).

## À allumer avec
`concept:v2_signal_zustaende_1218` (le dossier) et les clés de « Meine Signale » ; utile aussi avec `concept:v2_signal_kreislauf_1219`
(heure des actions) et `fix:bestaetigung_version_1219` (version de la Bestätigung).

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/audit12.js` (`dossierAkteAn`, `OBJEKT_WORT`, `zeitpunkt`, `objektReferenz`, `akteZeilen` ; appelle `dossierAkte`),
`src/modules/v2/anschluss/signale.js` (réexport : seul ce fichier importe audit12.js), `src/modules/v2/anschluss/SignalMarken.jsx`
(lignes complétées, aucune ajoutée) ; ligne dans `src/modules/v2/pilot/plan.js`. `propagation/audit1218.js` : non touché.

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/dossier-akte-1220.test.jsx` : AUS = octet (SignalMarken rendu sans la clé = clé « aus », avec marques et
autres clés) ; AN : références lisibles, aucun id technique, « nicht gelesen » pour ce qui manque, aucune écriture, aucun réseau.

## Standardwerte
Aucune valeur à régler. Heure : Europe/Berlin. Format : TT.MM.JJJJ, hh:mm Uhr.
