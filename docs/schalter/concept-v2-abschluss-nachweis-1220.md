# concept:v2_abschluss_nachweis_1220 — „Meine Signale“: Nachweis läuft ab erst erledigt mit gültigem Nachweis zum Termin oder zulässiger Ersatzzuteilung (Konzept §12.1, l. 894)

**Clé** : `read_from["concept:v2_abschluss_nachweis_1220"] = "an"` — AUS par défaut (absente). Client seulement, lue dans la carte
`read_from` déjà lue par `v2Signale` (`src/modules/v2/anschluss/signale.js`, même voie que `concept:v2_abschluss_ln_1220`) ; aucune lecture de plus.
Il faut AUSSI les clés d'hier de « Meine Signale » et des faits du serveur (`concept:signale_v2_1216`, `concept:v2_signale_1218`,
`concept:v2_echte_daten_1217`, `concept:v2_terrain_l1_1218`, `concept:v2_audit_terrain_1218`) : sans elles, aucun dossier « Nachweis läuft ab » n'existe en V2.

**Retour** : sous la clé, la ligne d'un dossier « Nachweis läuft ab » dit si chaque Schicht touchée est tenue :
« Nachweis erfüllt: gültiger Nachweis zum Termin für 2 Schichten (gültig bis TT.MM.JJJJ) », « … zulässige Ersatzzuteilung für 1 Schicht »,
« Nachweis offen ab TT.MM.JJJJ: Ersatzzuteilung für 2 Schichten: nicht gelesen », ou « Nachweis zum Termin: nicht gelesen ».
Si « Ergebnis geprüft » est posé sans preuve lue, la ligne RESTE, avec « nicht abgeschlossen: … ».

**Profil** : die Profile mit Planrecht, die V2-Signale in „Meine Signale“ sehen (Verwaltung, Fuhrpark, Einsatzleitung für diesen Fakt). Ein Mitarbeiter: nichts.

**Rückweg** : clé ≠ "an" → `abschlussStand` rend l'objet d'hier, `v2Signale` n'ajoute aucun champ `nachweisAbschluss`, `meineV2Signale` rend
les lignes d'hier (banc : sérialisation identique avant/après, calculée à l'exécution dans le même processus). Aucune donnée écrite : retirer la clé suffit.

## Pourquoi
Concept §12.1, tableau, ligne « Échéance d'un titre ou d'une instruction » (l. 894) : le dossier se clôt sur « une preuve valide à la date
ou une affectation autorisée de remplacement ». Avant : seul l'événement `nachweis_ablauf` existait (propagation/ereignisse.js), et la ligne
disparaissait de « Meine Signale » dès la marque « Ergebnis geprüft » du profil qui agit, sans aucune preuve relue.

## Ce que fait la clé AN
- Dossier dont une cause est `nachweis_ablauf` : fermé seulement si la marque « Ergebnis geprüft » est posée **et** chaque Schicht touchée
  est tenue : la pièce est valide à sa date (`gueltigBis` ≥ jour de la Schicht), sinon une affectation de remplacement est autorisée (`ersatz === true`).
- Règle pure : `src/modules/v2/propagation/abschlussNachweis.js` (`nachweisZustand`, `nachweisAbschluss`). Source réelle : la Vorschau des
  Nachweise (`src/lib/vorschauAblauf.js`, un dossier par personne et par pièce : `stueck.gueltigBis`, `schichten[].tag`), rattachée au fait du
  serveur par le MÊME identifiant que l'émetteur (`dokument:<kurzHash(nachweis|id)>`, `zwillingZustand/n3Emittenten1213.js`) : `nachweisStaendeAusVorschau`.
- Preuve non lue (pièce absente de la lecture, date illisible, remplacement non lu) → « nicht gelesen », le dossier reste ouvert.
- Les autres dossiers : inchangés. Canal « still », aucun envoi, aucune écriture. Ni paie, ni Projekte, ni motif, ni personne, ni nom de pièce, ni id, ni lieu.

## Ce qui manque (dit tel quel)
- « Meine Signale » ne lit pas la Vorschau : elle est calculée dans l'écran Verwaltung (`VerwaltungBereich.jsx`, données Verwaltung) et n'est
  passée à aucune porte V2. `v2Signale` reçoit donc `nachweisStaende = null` → « Nachweis zum Termin: nicht gelesen » partout, et aucun dossier de
  titre ne se ferme. Proposition : une porte (comme `v2FaktenTorSetzen`) posée par la Verwaltung avec `nachweisStaendeAusVorschau(vorschau)` ; non faite ici.
- L'affectation de remplacement autorisée n'a aucune source lue aujourd'hui (la Vorschau ne la connaît pas) → « Ersatzzuteilung: nicht gelesen ».
- Une pièce renouvelée sort de la Vorschau : elle n'est alors plus lue → « nicht gelesen » (jamais « erfüllt » par son absence).
- Aucune migration n'est nécessaire pour la règle.

## À allumer avec
Les clés ci-dessus (déjà AN en prod pour « Meine Signale »). AN avant la porte : la ligne dit honnêtement « nicht gelesen » et ne se ferme plus sur la seule marque.

**Empfehlung: an** — client seul, AUS = octet, aucune lecture neuve, aucune écriture. **Lohn/Projekte : manuell, auf Wunsch des Chefs.**

## Fichiers
`src/modules/v2/propagation/abschlussNachweis.js` (nouveau : clé, règle, lecture de la Vorschau),
`src/modules/v2/propagation/audit12.js` (`abschlussStand` : `nachweisStaende` ; ré-export),
`src/modules/v2/anschluss/signale.js` (`v2Signale` : `nachweisStaende`, champ `nachweisAbschluss` ; `meineV2Signale`) ; ligne dans `src/modules/v2/pilot/plan.js`.
`src/modules/v2/propagation/ereignisse.js` : non touché (le critère « Gültiger Nachweis zum Termin oder zulässige Ersatzzuteilung » y est déjà).

## Bancs (UTC et Europe/Berlin)
`src/modules/v2/propagation/__tests__/abschluss-nachweis-1220.test.js` : clé AUS = octet (abschlussStand, v2Signale, meineV2Signale) ; AN : la
marque seule ne ferme pas, preuve non lue « nicht gelesen », pièce valide à la date ou remplacement autorisé → fermé, rattachement par l'identifiant
du serveur, autres dossiers inchangés, aucun appel réseau, aucun id ni nom à l'écran.

## Standardwerte
Aucune valeur à régler. Comparaison des jours au calendrier (« AAAA-MM-JJ » de la Vorschau), affichage TT.MM.JJJJ.
