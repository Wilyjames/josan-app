MODÈLE EXIGÉ : claude-opus-5

# GS④ · gate sweep SIM5 — les 7 portes AUDIT, les 4 faux positifs, les 2 décisions

Modèle de cette fenêtre, lu par `get_session` : `session_context.model` =
`claude-opus-5`, `external_metadata.last_served_model` = `claude-opus-5`.
Clause 548 tenue.

Branche : `t10-gs-audit`, partie de `origin/v2-socle` (`71d168f3`).
Dépendances déjà prêtes (hook de démarrage, code 0).

Rapport d'entrée : `origin/rendu-gate-sweep:docs/RENDUS/gate-sweep-24-10.md`
(`bf641c85`), groupe ④.

## Canal

Message de rendu vers COORDINATION-CLOUD
(`session_01NNoQBnnREWbvfsNDpu9baf`) **REFUSÉ** :
`non-retryable (elevated_session_untrusted_device)` — même classe de refus que
d2. Le coordinateur l'avait prévu (« poussez l'info dans votre RENDU.md et je
la relèverai ») : le message intégral, tête et chiffres compris, est déposé au
`RENDU.md` §0 bis. La branche est le canal.

**Canal résolu depuis** (`PROTOCOLE-CANAL.md`, branche `coordination-cloud`,
lu à sa source) : d2 se joint par la BOÎTE
(`fire_trigger`, `trig_01Fd7bP9FKRQXPWvys7xkp3t`), jamais par `send_message` ;
COORDINATION-CLOUD ne s'écrit pas ; toute demande revient à d2, jamais à
Wilfrid. Livraison déposée à 12:19, accusé du protocole à 12:23. Les quatre
demandes en attente sont consignées au `RENDU.md` §0 ter (QUESTIONS), comme la
règle ③ le prescrit.

## État

RENDU — `RENDU.md` à la racine de la branche. Les trois volets :

**(a) les 7 portes AUDIT, vérifiées une par une sur pièces.** 3 défauts d'app
réels corrigés (`distanzRepository.adresseGeaendert`,
`fuhrparkRepository.fahrzeugDokumentAnlegen`, `kanalRepository.senden` — la
même faute aux trois : la colonne `akteur` du Verlauf portait un magasin, un
poste, un lieu, jamais la personne qui jouait, n°159). 2 faux positifs
d'instrument corrigés dans le générateur
(`qmFreigabeRepository.freigabeErteilen`, `kraftstoffRepository.einreichen`).
1 porte NON corrigée et motivée : `planungRepository.writeWeekZusammengefuehrt`
— écart d'app RÉEL mais DÉJÀ nommé, daté et verrouillé par un banc
(`BEFUNDE` de `banc-spielen.test.js`), dont le correctif vit dans
`src/legacy/App.jsx` : **JETON DEMANDÉ** (voir plus bas). 1 porte jugée « pas
un défaut » et motivée :
`verwaltungRepository.dokumentTypenDublettenZusammenfuehren`.

**(b) les 4 faux positifs confirmés.** Corrigés dans le GÉNÉRATEUR, pas dans
le produit : le rôle oublié de `backup.backupWiederherstellen`, l'homme non
résolu de `lohnRepository.nachweisErzeugt`, et le mois inventé par le juge du
verrou (`monatDes`), qui vaut pour les deux CLOSED MONTH de `monatOeffnen` et
`abrechnungNachtragen`. Pour ces deux dernières, la correction du mois rend la
mesure JUSTE sans rendre la cellule verte : leur vrai verdict est un code M
que le balayage de code doit poser (K12) — c'est écrit au rendu, chiffres en
main.

**(c) les deux décisions de la coordination.** Le trou du `feld` de
`dokumentAblage.korrekturAnfordern` est FERMÉ (le `feld` passe sous la même
matrice « dateien » que sa voisine `manager` ; `kunde` et `papier` ne bougent
pas ; le terrain garde sa porte, mesuré). `aktenRepository.konsolidieren` est
MESURÉ et tranché : l'app refuse correctement et n'écrit rien — la faute était
dans l'appel du banc (`schreibRechte: null` explicite).

Bancs du lot, en fichiers NEUFS, composition nommée :
`src/__tests__/lauf4/gs4-das-journal-nennt-die-person.test.js` (12 essais) et
`src/__tests__/lauf4/gs4-instrument-sieben-aufrufe.test.js` (8 essais).
Rouge d'abord, puis vert : **7 rouges sur 12** et **5 rouges sur 8** avant les
correctifs (mesuré, fichiers remis au socle), **0** après. Code de sortie nu
des deux bancs : **0**. Lint sur les 9 fichiers touchés : **0**.

JETON App.jsx DEMANDÉ — `src/legacy/App.jsx:9795`, la ligne qui écrit
`schicht_zugewiesen` à la place de la porte. C'est le seul correctif du groupe
④ que je n'ai pas pu poser, et il se pose AVEC la mise à jour du `BEFUNDE` de
`src/__tests__/lauf4/banc-spielen.test.js:61` (un écart nommé qui se ferme
quitte la liste par le haut, et se dit au compte rendu).

Voisins mesurés, code de sortie nu : les deux bancs du lot + `dokument/` +
`l5-kundenmodus` + `wortlaut-263` + `menue-305` + `gate-sweep.q-b1` +
`S058-7` = **0** (29 fichiers, 509 essais) ; `fuhrpark/` + `ln/` +
`einsatzsteuerung/` + `projekte/` = **0** (224 fichiers, 2995 essais).

`src/__tests__/lauf4/` : 20 fichiers rouges, TOUS attribués par mesure (rendu
§4 bis). 18 sont **déjà rouges sur le socle** — clone SUPERFICIEL de la
fenêtre, les commits historiques qu'ils comparent sont absents (`.git/shallow`,
326 commits) : ce n'est ni une régression ni mon fait, et c'est à dire à A1.
Les 2 autres (3 essais) sont les MIENS : décalage de lignes dans 4 fichiers de `src/`, que
le train ferme par `recale-un-passage.mjs` (§5.3) puis la chaîne (§5.4) — les
quatre passages mesurés à blanc, **102 remaps, 0 non résolu**, lignes de
commande au rendu §4 bis ②.

Cinq constats hors périmètre, nommés pour leurs propriétaires (rendu §5) :
les trois autres `schreibRechte: null` en dur du générateur
(`aufrufer.mjs:2171`, `:2492`, `:2506`, pour K2), le même défaut de colonne sur
`distanzRepository.setzenViele` (einsatzsteuerung/repository.js:360), les deux
codes M que le balayage doit poser (K12), le recalage des quatre fichiers
déplacés (COORD, au train) et la profondeur de clone de la fenêtre (A1).
