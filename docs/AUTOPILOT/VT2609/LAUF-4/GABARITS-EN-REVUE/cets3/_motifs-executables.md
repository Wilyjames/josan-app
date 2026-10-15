## RÉPONSE À LA RÈGLE « VERT DE SCHÉMA ≠ POSABILITÉ » (15.10, 3e message COORD cloud) — audit de mes 6 gabarits déjà proposés

COORD relaie la rétraction de S1 (`unterkunftZuordnungRepository.beenden`, push 14, `19e13787a` :
vert essai-pose.mjs +4/0 fautif, Drehbuch en prose, retiré) et pose la règle : **essai-pose.mjs ne
contrôle que le schéma (braucht satisfait), jamais une vraie correspondance DOM — lire l'`eingabe`
AVANT d'écrire, systématiquement.**

J'ai relu directement (`geste-schema.mjs`, pas la table) les `eingabe` réelles des 6 gabarits que
j'ai déjà MESURÉS et déposés dans `gabarits-proposes/` (non posés — catalogue = CET seule) :

- **`ablehnen`, `belegverlustZuruecknehmen`, `bewegungStornieren`, `pruefungWiederOeffnen` — MÊME
  FAMILLE QUE LA RÉTRACTION S1.** `eingabe.anfrageId`/`verlustId`/`bewegungId`/`belegId` sont soit un
  jeton littéral jamais substitué (`"{bewegungId}"`, `"{belegId}"`, la plupart de `"{anfrageId}"`),
  soit une phrase de remplacement en prose complète (`verlustId` : `"{Belegverlust de Piotr
  Zieliński (m13), Anfrage nr 13 — VT2609-B04 Saarbrücken, 300 €, reconnu le 26.11}"`) sur TOUS les
  gestes #kontrolle. **Déjà caveté dans mon propre `_registre.txt` d'une fenêtre précédente** (« à K4
  de poser l'id réel », « non posé par moi ») pour 3 des 4 — mais le JSON de `ablehnen` dans
  `gabarits-proposes/` n'avait PAS encore ce caveat dans sa propre `anmerkung` (seulement dans le
  registre) : corrigé ce tour. Pour les 4, j'ai renforcé le `_registre.txt` avec un marqueur en tête
  de note (« ATTENTION VERT DE SCHÉMA SEULEMENT ») pour qu'une lecture rapide ne retienne pas
  seulement le chiffre « +15 jouables, 0 fautif » sans le caveat qui le relativise. **Conclusion
  inchangée : ces 4 gabarits restent corrects dans leur FORME (idiome DOM complet et vérifié,
  anchor réel, sélecteur correct) — mais ne sont pas POSABLES tant que K4 n'a pas posé un id réel
  dans le Drehbuch. Je ne les pose pas (catalogue = CET), je ne les retire pas non plus (un gabarit
  juste dont le gain n'est pas mesurable aujourd'hui n'est pas un faux vert — règle de CET).**
- **`rueckzahlungAnfordern`, `lohnabzugVorschlagen` — HORS DE CETTE FAMILLE, confirmé.**
  `eingabe.maId` ET `eingabe.maName` sont des valeurs réelles (ex. « Mehmet Yıldız », « Camille
  Perrin »), jamais un jeton ni une prose de remplacement, sur tous les gestes #kontrolle relus. Ces
  deux gabarits sélectionnent par TEXTE visible (`:has-text("${eingabe.maName}")`), pas par id — la
  seule réserve déjà notée est une ambiguïté possible si deux Fälle portent le même nom visible chez
  `rueckzahlungAnfordern` (LeitstandRueckzahlungen.jsx n'a aucune ancre ni clef de rangée), pas un
  problème d'id fabriqué.

Chiffre pour COORD : sur mon propre paquet, 4/6 gabarits déjà mesurés portent cette 4e famille de
faux vert (déjà connue et neutralisée par mes propres notes avant ce message, mais la règle n'était
pas encore formulée aussi clairement — renforcement fait, aucun gabarit faux livré à CET).

## AFFINAGE DU PAQUET (15.10, 2e message COORD cloud, `l4c-cet` 463119a4d) — liste ÉCRIRE/27, crible id-fabriqué

**Le fichier source de vérité est désormais la table ÉCRIRE/ANCRE À POSER/À LIRE de
`REPARTITION-DES-TROIS.md`** (section CET-S3), pas la liste brute des 80. Je n'écris QUE les 27 de
« ÉCRIRE » — une ancre visée qui n'existe pas compte en faute (coûte plutôt que rapporte).

**CRIBLE « ID FABRIQUÉ » SUR LES 6 PORTES SIGNALÉES PAR COORD, LUES DIRECTEMENT (repository.js) :**
- `materialRepository.bewegungBuchen` / `.transferBuchen` — **FAUX POSITIFS.** Les deux créent un
  enregistrement (`id: uid()`, material/repository.js:761 pour bewegungBuchen), mais leur propre
  `eingabe` ne référence JAMAIS cet id fabriqué — tous les champs d'entrée (artikelId, empfaengerId,
  …) sont des valeurs réelles, préexistantes. Rien n'empêche d'écrire leur gabarit pour cette raison
  (reste à vérifier l'ancre UI avant d'écrire, non fait ce tour).
- `materialRepository.rueckgabeEinreichen` — bloquée, mais par un DÉPÔT DE FICHIER (eingabe.fotoId
  en prose « {fileId de la photo du retour} », pas de pas d'upload dans le DSL), pas par une
  fabrication d'id en tant que telle. Motif, pas gabarit, pour une autre raison que le crible.
- `materialRepository.uebergabeBestaetigen` — porte `eingabe.id` en prose référençant une Ausgabe
  créée par `bewegungBuchen` ailleurs (`id: uid()`) — c'est le cas le plus proche du risque décrit
  par COORD (un id fabriqué par une AUTRE porte, référencé ici). Mais cette porte est dans « ANCRE
  À POSER », pas dans mes 27 à écrire — non actionnable aujourd'hui, noté pour plus tard.
- `kraftstoffRepository.tankbelegDirektAnlegen` — **CONFIRMÉ CASSÉ, NE PAS ÉCRIRE.** Signalé par
  D-IDEM (relayé par COORD) : `BaustellenPostfach.jsx:357` frappe `const fileId = uid()` à CHAQUE
  essai, jamais stable depuis le 17.09 — un défaut d'app, pas un gabarit à tordre.
- `kraftstoffRepository.tankbelegMehrfachZuordnen` — **N'EXISTE PAS** comme méthode dans
  `src/modules/kraftstoff/repository.js` (seulement citée en commentaire :716,769, qui pointe vers
  `lnManagementRepository.tankbelegZuordnen` — un AUTRE repository). Signalé à COORD plutôt que deviné.

**DÉSACCORD RELEVÉ SUR MES 4 GABARITS DÉJÀ MESURÉS** (`ablehnen`, `belegverlustZuruecknehmen`,
`bewegungStornieren`, `pruefungWiederOeffnen`) : la nouvelle table les classe « ANCRE À POSER »,
alors que j'ai vérifié directement (grep + Read) que leurs ancres existent et que `essai-pose.mjs`
les mesure jouables (+15, 0 fautif) — probable trou de l'instrument de classification sur
`data-anker={anker}` quand `anker` est une PROP (cas `RevisionKnopf`/`RueckwegKnopf`), même famille
de défaut que `prise-de-groupe.mjs` sur les composants enfants. Je garde mes 4 fichiers dans
`gabarits-proposes/` tels quels — la décision finale est à CET, qui relit et fusionne.

**LISTE ÉCRIRE/27 CONFRONTÉE À CE QUI EST DÉJÀ CLOS** : 7 des 27 sont déjà réglées comme motif seul
ou cause ii (K4) par CET-S1 ou moi-même (`einsatzFreigabeEntscheiden`, `einsatzFreigabeZurueckziehen`,
`urlaubVerbuchen`, `urlaubStornieren`, `urlaubSpeichern`, `dokumentAnfordern`, `dokumentPruefen`) —
voir `_registre.txt` pour le détail déjà écrit, pas reproduit ici. **Restent ~20 portes de la liste
ÉCRIRE non encore vérifiées à la source**, pour la fenêtre suivante (RECYCLE ce tour, contexte
451 000+ tokens).

## PIVOT DE PAQUET (15.10, message COORD cloud + `REPARTITION-DES-TROIS.md` de CET, `l4c-cet` 0f75b08b8)

Nouveau paquet, DISJOINT PAR DOMAINE/FICHIER D'APP (pas par module de repository) : **80 portes,
237 fautes** — `material` (23), `kraftstoff` (25, celui que je connais déjà), `verwaltung` (19),
`projekte` (6), `dateien` (7). Remplace le paquet de 116 portes ci-dessous comme priorité courante ;
`LISTES-PAR-FENETRE.md` n'est plus la liste active. Détail complet, porte par porte, avec vue (CLEF)
et ancre nommée par `kontrollen.mjs` : `REPARTITION-DES-TROIS.md`, section CET-S3. **La colonne
« ancre nommée » est une PISTE, pas une valeur à copier sans vérifier** — mesuré ce tour sur
`kraftstoffRepository.erinnern` : la table disait `kraftstoff-erinnern`, le vrai attribut DOM est
`kraftstoff.beleg-erinnern` (noté plus bas, corrigé après une mesure qui a montré 0 gain).

### 4 gabarits CORRIGÉS et MESURÉS ce tour (grappe kraftstoff RevisionKnopf + LeitstandAnfragen)

`ablehnen`, `belegverlustZuruecknehmen`, `bewegungStornieren`, `pruefungWiederOeffnen` : fichiers
complets dans `gabarits-proposes/`, corrigés (navigation d'onglet ajoutée ; pour `ablehnen`, le pas
`bestaetige` final ajouté — `tuAblehnen` ouvre la house `frage()` SANS `eingabe` après le clic sur le
bouton inline, un pas que ma première version manquait). **Mesuré ensemble (essai-pose.mjs) : jouables
4060→4075, +15, 0 fautif**, REFUS vérifiés non fictifs. RÉSERVE notée sur `ablehnen`/`annehmen` :
les deux boutons sont `disabled={!dateiGeprueft}` (LeitstandAnfragen.jsx:441/444) si un fichier joint
existe et n'a pas été « ouvert » — non vérifié si les gestes #kontrolle de ce tour en portent un (la
mesure n'a montré aucun fautif, donc probablement pas, mais je ne l'affirme pas).

### `erinnern` — gabarit RETIRÉ après mesure, voir correction dans sa section plus bas

# CET-S3 · motifs exécutables — paquet de 116 portes (liste de CET, `LISTES-PAR-FENETRE.md`)

Format demandé par le COORD : clef de rangée (avec sa ligne), nom exact de l'ancre (existante ou à
poser, dans la convention du fichier), ligne du bouton, gabarit prêt en commentaire. Chaque porte est
vérifiée directement sur le socle train 83 (`2ba867bd9`) et sur le Drehbuch courant — jamais sur la
seule foi de `PLAN-COMBLEMENT.md`, même quand ce dernier cite déjà la ligne.

Avant toute lecture ci-dessous : `role-voit-ecran.mjs` a été relancé (version réparée de CET,
`origin/l4c-cet` `d4acc0c2d`, copiée en scratch — mon propre dépôt porte encore l'ancienne version
bogguée, et je n'écris jamais dans `_outils/`) sur les 116 portes du paquet : 544 gestes examinés,
26 hors écran confirmés (id unique, pas de table dupliquée), 21 portes avec au moins un geste « à
écarter ou à relire » par ambiguïté de table (liste complète dans mon scratch, pas reproduite ici —
aucune des 9 portes ci-dessous n'en fait partie).

## kraftstoffRepository — grappe LeitstandAnfragen.jsx (idiome COMPLET à la rangée, posé par K16)

Le commentaire `src/modules/kraftstoff/components/LeitstandAnfragen.jsx:220-227` documente que K16 a
déjà posé l'idiome complet sur ce fichier : `data-anfrage={a.id}` (vrai id, ligne 229) sur la carte,
`data-anker="kraftstoff.anfrage"` sur la carte elle-même, et une ancre FIXE par geste à l'intérieur.

### `kraftstoffRepository.annehmen` — IV · 6 fautes · cause i+ii+iii+iv
### `kraftstoffRepository.ablehnen` — IV · 7 fautes · cause i+ii+iii+iv

Clef de rangée : `data-anfrage={a.id}` (ligne 229, vrai `a.id`). Ancre fixe du geste : déjà posée,
`data-anker="kraftstoff.anfrage.annehmen"` (ligne 443) / `"kraftstoff.anfrage.ablehnen"` (ligne 446).
**L'idiome est complet côté app pour CE chemin — la cause iv ne porte pas sur lui.** Vérifié
directement (`geste-schema.mjs`, train 83) : les 6/7 gestes `#kontrolle` de chaque porte portent
`eingabe.anfrageId = "{anfrageId}"` — un JETON LITTÉRAL NON REMPLACÉ (pas même une prose descriptive,
le nom du champ entre accolades), jamais le vrai `a.id`. **Cause réelle : ii seul, à K4** — poser le
vrai id (ou tout `anfrageId` réel de l'état de test) dans `eingabe`. Les causes i/iii restent
possibles sur d'autres gestes non examinés ici (ex. variantes avec Baustellen multiples, ligne 449).

```
// gabarit prêt dès que K4 pose un eingabe.anfrageId réel (ou un nr lisible mappé côté juge) :
{
  "familie": "tor-kraftstoffRepository-ablehnen",
  "schirm": "kraftstoff",
  "braucht": ["anfrageId", "grund"],
  "toren": ["kraftstoffRepository.ablehnen"],
  "schritte": [
    { "klick": "[data-anfrage=\"${eingabe.anfrageId}\"] [data-anker=\"kraftstoff.anfrage.ablehnen\"]" },
    { "fuelle": ".kf-lt-akt textarea", "wert": "$eingabe.grund" },
    { "klick": "[data-anfrage=\"${eingabe.anfrageId}\"] .bst-nein" }
  ]
}
// annehmen : même carte, data-anker="kraftstoff.anfrage.annehmen" ; la confirmation (notiz Pflicht,
// §473) ouvre un second champ — la famille complète dépend de l'écart au betragVorschlag (l.468-474),
// à motiver séparément si elle entre dans un futur paquet.
```

### `kraftstoffRepository.anfrageWiederOeffnen` — II · 7 fautes · cause ii
### `kraftstoffRepository.freigabeKorrigieren` — II · 6 fautes · cause ii

Clef de rangée : **la même**, `data-anfrage={a.id}` (ligne 229) — déjà posée pour tout le fichier.
Ancre fixe du geste : **MANQUANTE, à poser.** Le bouton de confirmation unique des deux gestes
(`src/modules/kraftstoff/components/LeitstandAnfragen.jsx:410-416`, `className="bst-ok"`, dispatché
par `onClick={a.status === "abgelehnt" ? tuWiederOeffnen : tuKorrigieren}`) ne porte AUCUN
`data-anker`, à la différence de ses deux voisins (lignes 443/446). **Nom exact à poser, dans la
convention déjà établie du fichier (`kraftstoff.anfrage.<geste>`) : `data-anker="kraftstoff.anfrage.revision-ok"`
sur la ligne 410.** Le statut (`abgelehnt` vs correctif) décide déjà laquelle des deux portes s'exécute
— un seul nom suffit, la bonne branche est game par la rangée visée.
Sous-cause confirmée en plus (K4, cause ii, les deux) : `eingabe.anfrageId` est, pour
`anfrageWiederOeffnen`, le même jeton littéral `"{anfrageId}"` que ci-dessus ; pour
`freigabeKorrigieren`, une PROSE de remplacement (`"{Anfrage nr 1 de Camille Perrin (m03), ...}"`).

```
// gabarit prêt dès que (a) l'app pose data-anker="kraftstoff.anfrage.revision-ok" ligne 410,
// ET (b) K4 pose un eingabe.anfrageId réel :
{
  "familie": "tor-kraftstoffRepository-anfrageWiederOeffnen",
  "schirm": "kraftstoff",
  "braucht": ["anfrageId", "grund"],
  "toren": ["kraftstoffRepository.anfrageWiederOeffnen"],
  "schritte": [
    { "klick": "[data-anfrage=\"${eingabe.anfrageId}\"] [data-anker=\"kraftstoff.anfrage.revision-ok\"]" },
    { "fuelle": ".kf-lt-akt textarea", "wert": "$eingabe.grund" },
    { "klick": "[data-anfrage=\"${eingabe.anfrageId}\"] .bst-ok" }
  ]
}
```

## kraftstoffRepository — grappe LeitstandBelege.jsx / `RevisionKnopf` (idiome COMPLET au bouton)

`RevisionKnopf.jsx:43,55` rend `data-anker={anker} data-id={datenId}` — un VRAI id (pas un index de
rangée séparé : l'id est directement sur le bouton, donc PAS besoin d'une clef de rangée en plus).

### `kraftstoffRepository.belegverlustZuruecknehmen` — II · 9 fautes · cause ii+iii
### `kraftstoffRepository.bewegungStornieren` — IV · 7 fautes · cause ii+iv
### `kraftstoffRepository.pruefungWiederOeffnen` — IV · 7 fautes · cause ii+iv

Ancre+id déjà posés, RIEN À AJOUTER CÔTÉ APP pour le chemin direct : `anker="kraftstoff-belegverlust-zuruecknehmen"
datenId={verlust.id}` (LeitstandBelege.jsx:290), `anker="kraftstoff-buchung-zuruecknehmen"
datenId={fehlBuchung.id}` (ligne 307), `anker="kraftstoff-pruefung-wieder-oeffnen" datenId={a.beleg.id}`
(ligne 355). **La cause iv affichée (bewegungStornieren/pruefungWiederOeffnen) ne porte pas sur CE
chemin — à vérifier sur un autre geste que je n'ai pas ouvert ici (deux causes listées, une seule
expliquée).** VÉRIFIÉ (`geste-schema.mjs`, train 83) : `eingabe.verlustId`/`bewegungId`/`belegId` sont
tous des remplacements — prose complète pour `belegverlustZuruecknehmen` (`"{Belegverlust de Piotr
Zieliński (m13), Anfrage nr 13 — VT2609-B04 Saarbrücken, 300 €, reconnu le 26.11}"`), jeton littéral
non substitué pour les deux autres (`"{bewegungId}"`, `"{belegId}"`). **Cause réelle du chemin direct :
ii seul, à K4.**

```
// même gabarit pour les trois, SEULS l'ancre et le champ eingabe changent — prêt dès que K4 pose le
// vrai id. Le bouton ouvre un formulaire inline (PAS la frage() de la maison) : le second klick sur
// LE MÊME sélecteur touche le bouton de confirmation qui a remplacé le déclencheur dans le DOM.
{
  "familie": "tor-kraftstoffRepository-belegverlustZuruecknehmen",
  "schirm": "kraftstoff",
  "braucht": ["verlustId", "grund"],
  "toren": ["kraftstoffRepository.belegverlustZuruecknehmen"],
  "schritte": [
    { "klick": "[data-anker=\"kraftstoff-belegverlust-zuruecknehmen\"][data-id=\"${eingabe.verlustId}\"]" },
    { "fuelle": ".kf-revision textarea", "wert": "$eingabe.grund" },
    { "klick": "[data-anker=\"kraftstoff-belegverlust-zuruecknehmen\"][data-id=\"${eingabe.verlustId}\"]" }
  ]
}
// bewegungStornieren : anker="kraftstoff-buchung-zuruecknehmen", braucht bewegungId.
// pruefungWiederOeffnen : anker="kraftstoff-pruefung-wieder-oeffnen", braucht belegId (= a.beleg.id).
```

### `kraftstoffRepository.erinnern` — II · 6 fautes · cause ii

**PAS le même idiome que ses voisins ci-dessus — bouton nu, pas un `RevisionKnopf`.** Bouton
`LeitstandBelege.jsx:317` : `<button className="btn-ghost sm" data-anker="kraftstoff.beleg-erinnern"
disabled={busy} onClick={erinnere}>` — ancre FIXE, générique, SANS id. La carte parente
(`TransaktionsKarte`, ligne 243) ne porte elle non plus aucune clef. **À la différence des portes
ci-dessus, cette porte n'a NI clef de rangée NI id sur le bouton — mais la carte affiche un texte
lisible, `<b className="kf-item-t">{a.name || a.maId}</b>` (ligne 245), le même genre de clef
textuelle que `VerwaltungBereich.jsx` (mon propre `typName`).** Classement « II » cohérent sur cette
base : K4 doit poser un `eingabe.maName` réel qui correspond à ce texte, pas une clef id qui n'existe
nulle part dans le DOM. Réserve à poser : deux transactions du même Mitarbeiter en attente de Beleg
donneraient deux cartes au même texte (ambiguïté de même nature que ma propre réserve ouverte avec
CET sur `typName`) — un gabarit ici est un vrai gain, mais fragile tant qu'aucune seconde clef (date,
Baustelle) n'est ajoutée au sélecteur.

**CORRECTION (essai-pose.mjs, tour suivant) : CE GABARIT NE MARCHE PAS, RETIRÉ.** `eingabe` ne porte
PAS de champ `maName` du tout (vérifié `geste-schema.mjs` : les 6 gestes #kontrolle n'ont que
`belegId` en prose et `bearbeiter`) — ce n'est pas un id de remplacement comme ailleurs, c'est un
champ ABSENT. Mesuré : 0 geste gagné. Mon hypothèse (K4 pose déjà un nom exploitable) était fausse ;
je l'avais écrite par analogie avec `rueckzahlungAnfordern` sans vérifier le champ réel pour CETTE
porte précise — erreur notée pour ne pas la répéter : vérifier le champ exact par porte, jamais par
ressemblance de voisinage. Reste un motif : K4 doit AJOUTER un champ nom/texte à `eingabe`, pas
seulement réaliser un id existant.
~~```
// gabarit possible dès que K4 pose un eingabe.maName réel — fragile si deux Belege en attente du
// même Mitarbeiter (à vérifier avant de poser) :
{
  "familie": "tor-kraftstoffRepository-erinnern",
  "schirm": "kraftstoff",
  "braucht": ["maName"],
  "toren": ["kraftstoffRepository.erinnern"],
  "schritte": [
    { "klick": ".kf-item:has(.kf-item-t:has-text(\"${eingabe.maName}\")) [data-anker=\"kraftstoff.beleg-erinnern\"]" }
  ]
}
```~~ (barré : faux, voir correction ci-dessus)

## Correction sur le 1er lot : les gabarits ci-dessus prêts manquent la navigation

Erreur trouvée en poursuivant : mes gabarits en commentaire ci-dessus (ablehnen/annehmen/
anfrageWiederOeffnen/freigabeKorrigieren/belegverlust.../pruefungWiederOeffnen) ciblent le bon
élément mais OMETTENT les deux pas de navigation d'onglet qu'exige CE module : `schirm: "fuel"`
amène seulement à la vue Kraftstoff, pas au bon onglet du Leitstand (confirmé sur un gabarit déjà
posé au catalogue, `tor-kraftstoffRepository-verbrauchRegelnSpeichern.json`, qui les inclut :
`klick kraftstoff.leitstand nav:true` puis `klick kraftstoff.reiter-<x> nav:true`,
`KraftstoffLeitstand.jsx:95-113`). Pour la grappe `LeitstandAnfragen.jsx` : `kraftstoff.reiter-anfragen`.
Pour `LeitstandBelege.jsx` : `kraftstoff.reiter-belege`. Pour `LeitstandRueckzahlungen.jsx` :
`kraftstoff.reiter-rueck`. Chaque gabarit en commentaire ci-dessus doit insérer ces deux klicks (nav:
true) avant son premier pas. Corrigé ci-dessous pour les deux gabarits MESURÉS ; à corriger aussi
pour les 7 motifs ci-dessus avant toute pose.

## DEUX GABARITS VÉRIFIÉS ET MESURÉS, PAS SEULEMENT DES MOTIFS — prêts à poser, à CET

Ces deux portes ont un `eingabe` déjà RÉEL dans le Drehbuch (pas un remplacement) : K4 a déjà fait son
travail, l'obstacle de classement (groupe II) semble daté. Vérifié directement :
`role-voit-ecran.mjs` (version réparée de CET) ne signale aucun hors-écran ni geste à écarter, aucun
rôle n'est gaté par une condition visible dans le JSX sur le bouton visé, et `essai-pose.mjs` mesure
**jouables 4060 → 4072, +12, 0 devenu fautif**, dont 2 `ok` et 10 `REFUS` — chaque REFUS vérifié : le
bouton n'est gatée par AUCUNE condition de rôle dans le JSX (contrairement à `RueckwegKnopf`/
`RevisionKnopf` : ici c'est un bouton nu, toujours rendu), donc le clic atteint bien l'élément et le
refus mesuré vient du magasin (`kraftstoffRepository.*`), pas d'un sélecteur qui ne trouve rien — pas
de faux vert au sens de la règle de CET. Fichiers complets dans `gabarits-proposes/` (je ne les pose
pas moi-même, je n'écris jamais le catalogue — c'est à CET de les reposer après sa propre relecture).

- **`kraftstoffRepository.lohnabzugVorschlagen`** — II · 6 fautes · cause ii. `eingabe.maId` ET
  `eingabe.maName` sont RÉELS sur les 6 gestes #kontrolle (ex. `"maId":"m03","maName":"Camille Perrin"`).
  Bouton `LeitstandBelege.jsx:529-534` (visible seulement si `s.saldo<0` et aucune proposition déjà en
  cours, l.524-528 — condition métier, pas un obstacle de sélecteur). `gabarits-proposes/tor-kraftstoffRepository-lohnabzugVorschlagen.json`.
- **`kraftstoffRepository.rueckzahlungAnfordern`** — non listée dans le détail de `PLAN-COMBLEMENT.md`
  mais dans mes 116, groupe/cause à vérifier auprès de CET (absente des extraits « plus lourdes
  d'abord » que j'ai lus). `eingabe.maId` ET `eingabe.maName` RÉELS sur les 6 gestes #kontrolle.
  Bouton `LeitstandRueckzahlungen.jsx:102-117`, section « ERKANNTE FÄLLE », SANS AUCUNE ancre ni clef
  de rangée dans tout le fichier (contrairement à `LeitstandBelege.jsx`/`LeitstandAnfragen.jsx`) — texte
  visible seul, donc la même réserve que `kraftstoffRepository.erinnern` (ambiguïté si deux Fälle du
  même Mitarbeiter en même temps — à vérifier avant de poser). `gabarits-proposes/tor-kraftstoffRepository-rueckzahlungAnfordern.json`.

## `verwaltungRepository.urlaubStornieren` / `dokumentPruefen` / `kraftstoffRepository.anfrageWiederOeffnen`

Déjà confirmées MOTIF par CET elle-même (`BRIEFS-S1-S2-S3.md`, affinage du 15.10 matin) — non repris
ici en détail, voir `_registre.txt` (entrées déjà posées, verdict inchangé par cette relecture : la
nouvelle preuve ci-dessus sur `anfrageWiederOeffnen` PRÉCISE sa cause (ancre manquante en ligne 410,
pas seulement K4) sans changer le verdict motif.

## 10 portes verwaltungRepository déjà instruites par CET-S1 — reprises, pas rouvertes

CET a signalé (message direct, 15.10, après le passage du module `verwaltungRepository` dans mon
paquet) que CET-S1 avait déjà instruit 10 de ses portes AVANT le transfert : `einsatzFreigabeEntscheiden`,
`einsatzFreigabeZurueckziehen`, `urlaubVerbuchen`, `urlaubStornieren`, `urlaubSpeichern` (aucune clef
ni ancre, motif seul) ; `dokumentLoeschen`, `kostenLoeschen`, `dokumentTypPflichtUmschalten`,
`dokumentPruefen` (idiome déjà complet côté app, reclassées cause ii — K4 porte un `eingabe.id` en
prose — gabarit complet déjà écrit par CET-S1, prêt dès l'id réel) ; `dokumentAnfordern` (prise de
groupe dans un composant enfant instancié 3 fois, hors tour, aucun geste ne joue cette porte).
**Reprises telles quelles dans `_registre.txt`, créditées CET-S1** — je ne les ai pas rouvertes (sa
consigne : « relire un fichier qu'une autre a déjà ouvert coûte deux fois le même prix »). Détail
complet par porte : `origin/l4c-cets1` `GABARITS-EN-REVUE/CET-S1/_registre.txt`.

## La réserve `data-archiv` — close pour mes 2 gabarits posés, MESURÉE pas jugée à l'œil

CET a reclassé cette réserve comme mon chantier maintenant que `verwaltungRepository` est mien, et a
noté qu'un texte de rangée (mon `typName`) n'est pas un discriminant DOM au sens de l'idiome — l'id
posé à côté (`data-archiv={d.id}`) l'est. Elle m'invite à MESURER avec l'outil réparé plutôt que juger
à l'œil. **Pour mes 2 doors précis (`dokumentEndgueltigLoeschen`/`dokumentWiederherstellen`), c'est
déjà fait, deux fois, à deux trains d'écart (81 et 83)** — pas avec `prise-de-groupe.mjs` (qui détecte
des ancres fixes dans des composants enfants, une question différente), mais directement avec
`geste-schema.mjs` sur le Drehbuch réel : `eingabe.id` y est une phrase de remplacement en prose sur
TOUS les gestes #kontrolle des deux portes, jamais le vrai `d.id`. La réserve reste donc fermée pour
ces deux gabarits précis (pas de changement de sélecteur possible aujourd'hui) — mais elle s'ouvre
pour tout AUTRE geste de `verwaltungRepository` que je n'ai pas encore mesuré individuellement : à
vérifier porte par porte avant d'écrire un nouveau gabarit qui viserait une rangée par id plutôt que
par texte, en suivant la même méthode (lecture directe du Drehbuch, pas une supposition).

**Note pour la suite (outil de CET corrigé, non encore utilisé par moi)** : `prise-de-groupe.mjs`
avait deux fautes — une ancre fixe posée dans un composant ENFANT instancié N fois échappait au
scanner (exactement le cas `dokumentAnfordern` ci-dessus, trouvé indépendamment par CET-S1) ; et une
seule valeur interpolée trouvée n'importe où dans le corps d'une itération blanchissait TOUTES les
ancres de cette itération (mesuré sur `auditmappe.gleis.person`, `AuditMappe.jsx:138/162-163` — hors
mon paquet). Nouvel outil `_outils/prise-de-groupe-enfant.mjs` à utiliser avant de conclure qu'une
porte de mon paquet n'a « pas de prise » si elle ressemble à ce schéma (bouton générique dans un
composant répété).

## Reste du paquet (95 portes restantes de la liste de CET, après les 10 reprises de CET-S1)

Non ouvertes à ce tour — priorité donnée à la grappe `kraftstoffRepository` (la plus dense dans mon
module, 27 portes). RECYCLE probable avant de poursuivre ; voir `TABLEAU/CET-S3.md` pour la suite
annoncée (prochaine grappe : les 47 portes du groupe II, puis le groupe IV).
