# Carte — Tank & Rückzahlung sur Schicht annulée (24.10, SIM5)

## CANAL

Tentative d'ouverture du canal direct vers `session_0191VVw41w8MN1WPX7jXawsh` (coordination
d2), demandée par cette session elle-même via `send_message`. Appel
`mcp__claude-code-remote__send_message` avec ce `session_id` → refus, texte exact :

> non-retryable (elevated_session_untrusted_device): the session you named needs proof of
> a trusted device, and the server would not vouch for this session. Nothing was sent or
> changed. Tell the user what you were trying to send, and that they can send it themselves
> by opening that session in the Claude app on a trusted device.

Aucun `content_digest` (64 hex) dans ce refus — `confirm_repository_trust` n'est donc pas
appelable (il exige un digest exact d'un refus `[repository_trust_required]`, forme
différente de celle reçue ici). Pas de nouvelle tentative : canal fichier (cette branche)
seul chemin.

Mesure seule. Aucune ligne de code touchée. Base : `v2-socle@71d168f34`.
Brief : implémenter la règle de Wilfrid (24.10) — Schicht storniert/Ausfallschicht ⇒
remboursement du Tank dû, SAUF exception du Tankmanager, strictement documentée et
vue par GF + Teamleiter + Einsatzleiter + QM.

---

## ① Les états de Schicht — « storniert, Ausfallschicht, usw. »

L'autorité unique est `statusWirkung()` — **`src/lib/lohn.js:88-98`**. Elle est
EXHAUSTIVE : tout statut non reconnu tombe dans la branche finale (ligne 98, `fuel:true`,
Schicht normale). Quatre statuts de la Schicht elle-même y sont nommés, un par un, dans
le **wortlaut du 16.07** cité en commentaire à `src/modules/notifications/ereignisse.js:66-69` :

| statut (clé normalisée) | zaehlt | lohn | fuel | source |
|---|---|---|---|---|
| `storniert` | false | false | **false** | `lohn.js:89` |
| `ausfallschicht unbezahlt` (+ graphie classeur `ausfallschicht nicht bezahlt`) | false | false | **false** | `lohn.js:94-95` |
| `ausfallschicht bezahlt` | **true** | **true** | **false** | `lohn.js:96` |
| `ausfallschicht` (décision ouverte, pending) | false | false | **false** | `lohn.js:97` |

Le point qui compte pour la règle de Wilfrid : **`fuel` est `false` dans les QUATRE**, y
compris « Ausfallschicht bezahlt » où le salaire, lui, est versé. C'est précisément le cas
où « le Mitarbeiter est quand même allé au Schicht parce qu'il ne savait pas » — la maison
paie déjà le salaire dans ce cas, mais pas le carburant.

La liste canonique de ces quatre états porte un nom et une constante dans le code :
`STORNO_STATUS` — **`src/modules/notifications/ereignisse.js:30-32`** :
```js
export const STORNO_STATUS = ["Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"];
```
C'est la MÊME famille que `niemandVorOrt()` — **`src/lib/woche.js:1088-1091`** —
qui répond à la question « la personne est-elle allée sur place ? » :
```js
export const niemandVorOrt=(dayStatus)=>{const s=clean(dayStatus); if(!s)return false;
  return s==="Storniert"||/^Ausfallschicht/i.test(s);};
```
Deux implémentations textuellement différentes de la MÊME famille (comparaison exacte à 4
chaînes vs regex `/^Ausfallschicht/i`), mais convergentes — risque de divergence future à
surveiller, pas un bug mesuré aujourd'hui.

**Le « usw. » — deux états VOISINS, hors de cette famille-là, qui mettent aussi `fuel:false` :**

- **« Nicht durchgeführt »** — constat *a posteriori* de l'Einsatzleitung (module
  `durchfuehrung`, pas un statut de `Schicht.status` mais un sidecar KV `state:durchfuehrung`
  indexé par `dwKey(tag, nom)` — **`src/data/repositories/planung.js` / clé posée par
  `src/modules/durchfuehrung/logic.js:35`**). Enum complet : `DURCH_STATUS = ["offen",
  "durchgefuehrt", "nicht_durchgefuehrt"]` — **`durchfuehrung/logic.js:39`**. Un motif
  (`grundId`, un parmi six) est **obligatoire** pour poser « nicht_durchgefuehrt » —
  **`durchfuehrung/logic.js:76`** (`ausfallGrundFehler`). Combiné dans `wirk` à
  **`src/lib/woche.js:836-847`** : `const basis = nd ? NICHT_DURCHGEFUEHRT : statusWirkung(D.status)` —
  priorité ABSOLUE sur le statut de la Schicht elle-même.
- **« Nicht bestätigt »** — la Schicht n'a pas été confirmée avant le Bestätigungs-Tor
  (deadline `BESTAETIGUNG_PFLICHT_AB = "2026-08-04"`, **`woche.js:70`**). Posé en dernier
  recours à `woche.js:877` : `if (e.zusagePflicht && !torBestaetigt(...)) { e.wirk = NICHT_BESTAETIGT; ... }`
  — constante `NICHT_BESTAETIGT` à **`woche.js:112`**, même quadruplet `{zaehlt:false,
  lohn:false, zuschl:false, fuel:false}`. Exempté si c'est déjà un « Ausfall bezahlt »
  (`ausfallBezahlt` ligne 868) — la promesse du Mitarbeiter n'a pas de sens sur une Schicht
  que la maison a déjà annulée en la payant.

**Ordre de priorité mesuré** (le même Einsatz ne peut porter qu'UN `wirk` final) :
`nicht_durchgefuehrt` (durchfuehrung) **>** statut Storniert/Ausfallschicht* (Schicht) **>**
`nicht_bestaetigt` (Bestätigungs-Tor, et seulement si la Schicht n'était PAS déjà « Ausfall
bezahlt »). Les six états, dans cet ordre, sont la liste complète trouvée dans le code
aujourd'hui — Wilfrid tranche s'il en manque un (ex. une Absenz Urlaub/Krankheit du module
`abwesenheit` n'a pas été incluse : c'est un axe « le Mitarbeiter est absent », pas
« la Schicht est annulée/non exécutée », et rien dans le code mesuré ne la fait toucher à
`wirk.fuel` — à confirmer que c'est voulu).

Le point de passage unique pour LIRE l'état d'une Schicht depuis une référence externe
(Kraftstoff, Check-in, Antrag) est `src/data/schichtTor.js` (né de la **décision n°245**,
lignes 1-77 du fichier, en commentaire) : `schichtTorFehler()` — **`schichtTor.js:136-140`**
— délègue à `schichtLage()` (**:121-132**) qui délègue à `niemandVorOrt()`. **Il ne couvre
QUE la famille storno/Ausfall** (`niemandVorOrt`), pas « nicht_durchgefuehrt » ni « nicht
bestätigt » — ces deux-là sont jugés plus tard, côté Lohn/Statistik, jamais à cette porte.

---

## ② L'argent du Tank — `src/modules/kraftstoff/`

Modèle (sidecar KV, clé `FUELREQ_KEY`, forme par défaut à **`repository.js:100-102`** et
liste des sous-registres à **`:112`**) :
```
{ anfragen: [], bewegungen: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] }
```

- **`anfragen[]`** — une Tank-Anfrage. Champs clés : `id`, `maId`/`maName`, `schichtId`,
  `status`, `betragFreigegeben`. Le lien à la Schicht est le champ **`schichtId`**, de la
  forme `${weekTag}_${bloc}_${jour}_${pers}` — exigé au dépôt (**`logic.js:503`** :
  « Bitte Schicht wählen » si absent). Décomposé par `schichtKoordinaten()` —
  **`logic.js:1547-1554`** — qui lit **depuis la fin** (3 derniers champs), une SECONDE
  implémentation du même parsing que `schichtOrt()` de `schichtTor.js:98-115` (deux lectures
  indépendantes de la même adresse — même observation de duplication qu'en ①).
- **Cycle de vie du statut d'une Anfrage** : `GENEHMIGT_STATUS = ["angenommen",
  "ausgezahlt", "beleg_erhalten", "abgeschlossen"]`, testé par `istGenehmigt()` —
  **`logic.js:1043-1044`**. L'argent part dès `"angenommen"` (commentaire exprès à
  **`logic.js:1518-1535`** : le statut `"ausgezahlt"` n'est en fait jamais écrit par
  `annehmen()` — bug historique déjà corrigé une fois, Test final S-078).
- **`bewegungen[]`** — le ledger du Kraftstoff-Konto par `maId` (solde dérivé via
  `saldoAus`, jamais stocké ; dette lisible par `kontoSchuld()` — **`logic.js:1690-1696`**).
- **`betragFreigegeben`** / `betragDerAnfrage()` — le montant réellement versé pour CETTE
  Anfrage (utilisé dans la Rückforderung, voir ③).

**Un mécanisme de remboursement EXISTE DÉJÀ** — contrairement à l'hypothèse du brief
(« probablement rien »). Grep `rueckzahl` touche 26 fichiers du module. Voir ③.

---

## ③ Le croisement — storno de Schicht ↔ Tankgeld : ÇA EXISTE DÉJÀ, PARTIELLEMENT

Le brief supposait qu'il n'y avait « probablement rien ». **Faux** : il y a déjà une
détection automatique, nommée, testée (`messung-wortlaut-8-rueckzahlung.test.js`,
`agenten-bau7-rueckwege-kraftstoff.test.js`, etc.) — mais **sans aucune porte
d'exception**.

**`rueckzahlungsFaelle()`** — **`src/modules/kraftstoff/logic.js:1616-1651`**, née du
« Wortlaut 23.07 (8) » (commentaire **:1503-1506**) : « L'argent DÉJÀ ENVOYÉ (dès
"angenommen") doit revenir quand le Schicht est STORNIERT / AUSFALLSCHICHT, ou que le MA
n'y est PAS ALLÉ ». Pour chaque Anfrage genehmigt et pas déjà traitée, elle relit le plan
(`weeks`) à l'adresse `schichtId` et pose un `grund` :

```js
// logic.js:1636-1643
if (status === "Storniert") grund = "storniert";
else if (status.startsWith("Ausfallschicht")) grund = "ausfall";          // les 3 variantes, SANS distinction bezahlt/unbezahlt
else if (!nameJetzt || (nom actuel ≠ nom de l'Anfrage)) grund = "nicht_erschienen";
else if (durchfuehrungNicht(...)) grund = "nicht_durchgefuehrt";          // Bloc 17
```
Cinq motifs nommés dans `RUECKZAHLUNG_GRUND` — **`logic.js:1508-1516`** :
`storniert`, `ausfall`, `nicht_erschienen`, `geloescht`, `nicht_durchgefuehrt`. **Absent :
un 6ᵉ motif « nicht_bestaetigt »** pour l'état voisin trouvé en ① (Bestätigungs-Tor) — à
soumettre à Wilfrid si ce cas doit aussi réclamer (il ne devrait en pratique jamais
survenir : le Bloc 17 bloque déjà la création d'une Anfrage sur une Schicht non confirmée —
`schichtTor.js`/Bloc 17 cité dans son en-tête).

**Sœur immédiate** : `gegenstandsloseAnfragen()` — **`logic.js:1580-1605`** — le même
diagnostic mais pour les Anfragen *encore* en attente de décision (pas encore `genehmigt`) :
signale sans annuler, laisse la décision au gestionnaire.

**Ce que `rueckzahlungsFaelle` ne fait PAS** : elle ne relit pas `schichtTor.js` (le point
de passage unique décrété au n°245, cf. ①) ; elle re-dérive le statut inline
(`status.startsWith("Ausfallschicht")`), une TROISIÈME implémentation locale de la même
règle que `niemandVorOrt` et `STORNO_STATUS`. Et surtout : **aucune Anfrage marquée
`"ausfall"` (Ausfallschicht bezahlt OU unbezahlt) n'est distinguée** — le code réclame la
TOTALITÉ, qu'il s'agisse d'un Ausfall payé (le Mitarbeiter a quand même eu son salaire) ou
non payé.

**Cycle de la créance elle-même**, dans `src/modules/kraftstoff/repository.js` :
- `rueckzahlungAnfordern()` — **:2605-2646** — pose `{id: uid(), anfrageId, maId, betrag,
  grund, status:"offen", ...}` dans `rueckzahlungen[]`. Verrouillée par
  `entscheidungsRechtFehler(rolle, schreibRechte)` (**:2612**, domaine `"kraftstoff"`, voir
  ④) et par `monatsTor()` (mois clos, **:2626**). Garde anti-doublon : refuse si une entrée
  `status:"offen"` existe déjà pour cet `anfrageId` (**:2615-2616**) — c'est CETTE garde,
  pas une Kennung déterministe, qui tient aujourd'hui l'idempotence (voir ⑤, critère I1).
  Cloche **kritisch** au seul Mitarbeiter (**:2632-2636**, `typ: "kraftstoff_rueckzahlung"`).
  `logEreignis({domaene:"kraftstoff", aktion:"rueckzahlung_angefordert", ...})` — **:2641**.
- `rueckzahlungErledigen()` — **:2647-2684** — ferme en `status:"erledigt"`,
  `erledigtArt: "zurückgezahlt" | "mit Lohn aufgerechnet"`. Même verrou de rôle et de mois.
- `rueckzahlungWiederOeffnen()` — **:2154-2186** — rouvre une créance soldée (traçée,
  `aktion:"rueckzahlung_wieder_geoeffnet"`).
- **Aucun statut `"ausnahme"` / `"exoneriert"` n'existe.** Le filtre
  `rueckzahlungen.filter(r => r.status !== "storniert")` à **`logic.js:1617`** laisse
  deviner qu'un statut d'annulation de la CRÉANCE a été envisagé un jour, mais grep
  confirme : **aucune porte du code n'écrit jamais `status:"storniert"` sur une
  `rueckzahlungen[]`** (le seul `"storniert"` trouvé dans `repository.js` appartient à
  `lohnabzuege[]`, une autre table — **`repository.js:1945`**, sans rapport). C'est un
  champ mort, pas un mécanisme d'exception.

**Conclusion ③ : le croisement « Schicht annulée → Tank à rembourser » existe et
fonctionne déjà, automatiquement, pour 5 des 6 états. Ce qui manque entièrement est
l'exception du Tankmanager — exactement ce que le lot de correction doit ajouter.**

---

## ④ Les rôles

**Tankmanager = le profil `kraftstoff`** — `DROLE_LABEL.kraftstoff = "Kraftstoff"` (icône
⛽) — **`src/lib/roles.js:42,61`**. Le domaine d'écriture `kraftstoff` (celui que
`entscheidungsRechtFehler` interroge, `kraftstoff/repository.js:263`) a pour rôles standard
**`["master", "chefin", "kraftstoff"]`** — **`roles.js:1255`**. Donc : le Tankmanager
lui-même, plus les deux super-rôles maison (`chefin` = Geschäftsführung, `master` =
Administrateur) peuvent déjà agir sur `rueckzahlungAnfordern`/`rueckzahlungErledigen`.

**Précédent exact pour la visibilité « GF + Teamleiter + Einsatzleiter + QM »** : le
registre des Nichtkonformitäten, domaine `nichtkonformitaet_massnahme` —
**`roles.js:1681-1682`** :
```js
nichtkonformitaet_massnahme: { label: "Maßnahmen zu Nichtkonformitäten erfassen & melden",
  standard: ["master", "chefin", "teamleiter", "qm", "einsatzleiter"] },
```
Exactement les quatre rôles métier nommés par Wilfrid (plus `master`, toujours présent par
convention). Le commentaire voisin (**:1627-1629,1677-1679**) explique le choix : « LES
QUATRE QUI L'AVAIENT DÉJÀ LE GARDENT » — un domaine de droit se réutilise, il ne se
réinvente pas pour un geste voisin. C'est le patron à copier pour le domaine à créer
(ex. `kraftstoff_rueckzahlung_ausnahme` ou une extension du domaine `kraftstoff` existant —
décision d'architecture, voir ⑤).

**Le patron « streng dokumentiert »** : pas un dossier à part — `logEreignis({domaene,
aktion, ref, vorher, nachher, grund, details})`, le même point d'entrée partout dans la
maison (`src/lib/verlauf.js`). Vu à l'œuvre :
- Kraftstoff lui-même : `kraftstoff/repository.js:2641,2679,2176` (`aktion:
  "rueckzahlung_angefordert" | "rueckzahlung_erledigt" | "rueckzahlung_wieder_geoeffnet"`).
- NK-Register : `src/lib/audit/nichtkonformitaeten.js:440` — `logEreignis({domaene:"audit",
  ...})`, même forme.

Le motif OBLIGATOIRE (`grund`) est un idiome maison répété à l'identique dans au moins huit
modules — gardé : `if (!clean(grund)) throw new Error("Grund ist Pflicht")` —
**`src/modules/antraege/repository.js:1205`**, **`src/modules/koordination/repository.js:1380`**,
**`src/modules/projekte/repository.js:545`**, **`src/modules/projekte/qmFreigabe.js:175`**
(message adapté à chaque geste). Le geste d'exception du Tankmanager doit porter la MÊME
garde — jamais un `grund || null` optionnel comme `rueckzahlungAnfordern` l'a aujourd'hui
(**`kraftstoff/repository.js:2628`**, motif facultatif).

---

## ⑤ Le plan du lot de correction

**Ce qui existe déjà et ne se réécrit PAS** (doctrine maison : une créance dérivée ne se
duplique pas) :
- La détection automatique du cas (`rueckzahlungsFaelle`, `logic.js:1616`) — reste
  l'unique porte d'entrée.
- Le cycle `offen → erledigt` de la créance (`rueckzahlungAnfordern`/`rueckzahlungErledigen`,
  `repository.js:2605-2684`).
- Le verrou de rôle (`entscheidungsRechtFehler`, domaine `kraftstoff`) et le verrou de mois
  clos (`monatsTor`).

**Ce qui manque et que le lot doit poser :**

1. **Le déclencheur** — déjà posé : l'arrivée dans un des 4 (ou 6, question ouverte à
   Wilfrid) états listés en ① EST le déclencheur, via `rueckzahlungsFaelle`. **Rien à
   ajouter ici** sinon, si Wilfrid tranche que « nicht_bestaetigt » doit aussi réclamer,
   ajouter ce sixième `grund` à `RUECKZAHLUNG_GRUND` (`logic.js:1508`) et à la branche
   `if/else` de `rueckzahlungsFaelle` (`logic.js:1636-1643`). **Taille : S.**

2. **Où vit la créance** — ne PAS créer de nouveau sous-état kraftstoff ni de registre
   séparé. Étendre l'enum de statut de `rueckzahlungen[]` d'un troisième terminal :
   `"offen" → "erledigt" | "ausnahme"` (au lieu du `"storniert"` mort jamais écrit,
   `logic.js:1617`). Un enregistrement `status:"ausnahme"` ferme le cas exactement comme
   `"erledigt"` le fait pour `rueckzahlungsFaelle` (même filtre `schon`,
   `logic.js:1617` — zéro changement nécessaire à la détection). **Taille : S.**

3. **Le geste d'exception du Tankmanager** — nouvelle fonction sœur de
   `rueckzahlungAnfordern`/`rueckzahlungErledigen` dans `kraftstoff/repository.js`, p. ex.
   `rueckzahlungAusnahmeGewaehren({ anfrageId, grund, bearbeiter, rolle, schreibRechte })` :
   - même verrou `entscheidungsRechtFehler(rolle, schreibRechte)` (domaine `kraftstoff` —
     ou un domaine dédié `kraftstoff_rueckzahlung_ausnahme` si Wilfrid veut séparer le
     pouvoir d'exonérer de celui de réclamer ; question à trancher) ;
   - **`grund` OBLIGATOIRE**, idiome maison exact : `if (!clean(grund)) throw new
     Error("Grund ist Pflicht")` ;
   - même `monatsTor()` (l'exonération touche un mois de paie comme la créance) ;
   - **Kennung déterministe (critère I1 du Gate Sweep, `scripts/v10/gardes/gate-sweep.mjs:1049`)** :
     ne PAS suivre l'id `uid()` de `rueckzahlungAnfordern` (qui ne tient que par une garde
     métier annexe, `logic.js:2615-2616`, pas par une clé stable). Poser directement
     `id: \`ausnahme:${anfrageId}\`` et UPSERT (remplacer l'entrée existante pour cet
     `anfrageId`, pas l'empiler) : un rejeu réseau du même geste reste alors sans effet
     double par construction, sans dépendre d'une garde séparée qui pourrait être oubliée
     ailleurs ;
   - `logEreignis({domaene:"kraftstoff", aktion:"rueckzahlung_ausnahme_gewaehrt", ref, vorher:
     "offen", nachher:"ausnahme", grund, details:{mitarbeiter, betrag, anfrage, wer}})` —
     même forme que ses sœurs ;
   - **cloche aux 4 rôles** : PAS la cloche `kritisch` au Mitarbeiter seul
     (`melde({an:"ma:"+id, ...})`, le canal de `rueckzahlungAnfordern`) — une diffusion aux
     quatre adresses de rôle, sur le patron déjà posé ailleurs dans la maison pour une
     diffusion à profil (`an:"dispo:material"` cité en tête de
     `notifications/ereignisse.js:8` est l'idiome « diffusion à UN profil » ; il faudra
     quatre appels `melde({an:"dropdown:chefin"|"dropdown:teamleiter"|"dropdown:einsatzleiter"|"dropdown:qm", ...})`
     ou l'équivalent exact que porte `notificationsRepository` pour une diffusion à
     plusieurs profils — **à vérifier dans `notifications/repository.js` avant d'écrire,
     non mesuré ici**). Le Mitarbeiter concerné devrait aussi être informé qu'il n'a PAS à
     rembourser (cloche normale, pas kritisch). **Taille : M.**

4. **L'écran** — `LeitstandRueckzahlungen.jsx` (déjà le composant qui affiche les cas de
   `rueckzahlungsFaelle`/`rueckzahlungen`) gagne un second bouton « Ausnahme » à côté de
   « Zurückfordern », ouvrant une saisie de motif obligatoire avant d'appeler la nouvelle
   porte. Un filtre/onglet "Ausnahmen" pour que GF/Teamleiter/Einsatzleiter/QM retrouvent
   le registre (pas un nouvel écran — la même liste, un statut de plus à afficher).
   **Taille : M.**

5. **Les bancs rouges d'abord** (ordre de pose, chacun d'abord ROUGE avant la fonction
   écrite) :
   - a. `rueckzahlungAusnahmeGewaehren` refuse sans `grund` (« Grund ist Pflicht »).
   - b. `rueckzahlungAusnahmeGewaehren` refuse sans droit `kraftstoff` (même message que
     `entscheidungsRechtFehler`).
   - c. Après l'exception, `rueckzahlungsFaelle` ne re-signale PLUS ce cas (le filtre
     `schon`, `logic.js:1617`, doit l'absorber tel quel — banc de non-régression plutôt que
     de nouveauté).
   - d. Rejouer DEUX FOIS le même geste (même `anfrageId`) ne crée pas deux entrées — la
     Kennung déterministe tient seule, sans la garde métier annexe (banc qui appelle la
     porte deux fois d'affilée, vérifie `rueckzahlungen.length`).
   - e. La cloche part aux 4 rôles ET au Mitarbeiter (deux chemins distincts, un seul
     appel) — et PAS en `kritisch` pour le Mitarbeiter (il ne doit rien).
   - f. `logEreignis` porte bien le motif, le montant et l'Anfrage visés (banc Verlauf,
     patron S-071/n°158 déjà utilisé par les tests `agenten-kraftstoff-spur.test.js`).
   - g. Mois clos : l'exception est verrouillée comme la créance (`monatsTor` sur le mois
     de l'Anfrage visée).

**Question ouverte pour Wilfrid avant d'écrire** : le sixième état « nicht bestätigt » doit-
il, lui aussi, déclencher une réclamation (point 1) ? Et le pouvoir d'exonérer doit-il
rester dans le même domaine `kraftstoff` que celui de réclamer, ou en être séparé (un
Tankmanager qui ne pourrait QUE réclamer, l'exonération restant réservée à
chefin/teamleiter/qm/einsatzleiter) ?
