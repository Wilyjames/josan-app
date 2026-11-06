# REJETÉ — relecture adverse du tour 5 ma-erreichbarkeit (458f3af59)

Lot : `origin/coord/ma-erreichbarkeit` @ 458f3af59, en avance rapide depuis a1d5f4678 (vérifié avec `merge-base --is-ancestor`). Le patch-id `--stable` vaut `62547444ba709b25…`, comme annoncé. Relecture faite dans un worktree jetable, sur pglite seulement, avec des données inventées.

## Bloquant

**B1' — Avec un homonyme, le lien wa.me écrit encore une clé partagée : la Schicht de l'AUTRE passe pour reçue.**
`src/modules/einsatzsteuerung/planSenden.js:275-288` (`zellNamenImText` / `waSchluesselImText`), avec `App.jsx:12830` (écran canonisé par `personenKanon`).

Scénario (sonde `sondes/zz-probe-t5.test.jsx`, rejouée sur une semaine normale et sur une semaine à cheval sur deux mois) :
- ma-1 a pour fiche « Maxi Muster ». Ses cellules sont « Max Muster » le mercredi et « Maxi Muster » le jeudi.
- ma-2 a pour fiche « Max Muster ». Sa cellule est « Max Muster » le vendredi.
- L'écran WhatsApp montre deux destinataires : « Max Muster » et « Maxi Muster ».
- On envoie wa.me à « Maxi Muster ». Le texte porte mercredi et jeudi, et les clés écrites sont `max muster` et `maxi muster`.
- Conséquence : le vendredi de ma-2 n'est jamais parti, et pourtant `planSendenLage.zuSenden=[]` et `nichtGesendeteSchichten` ne donne aucune marque. ma-2 apparaît « gesendet » dans la liste. Sa Bestätigung s'ouvre et D4 lui rappelle une Schicht qu'il n'a pas reçue.

Le tour 4 tenait cette règle (« jamais une clé partagée avec un homonyme », filtre `fremd`). Le tour 5 l'a perdue, et a **supprimé le banc qui la gardait** (`tour4-p1-p3-p4.test.jsx`, l'assertion « marquer Maxi Muster n'écrit PAS la clé Max Muster »). Plus aucun banc ne nomme ce cas. Le nouveau banc homonyme ne couvre que deux homonymes au même nom unique.

**B1'' — Même défaut quand une cellule sans maId porte un nom de cellule de la personne.**

Scénario : ma-7 a « Jon Doe » le lundi et « John Doe » le mardi. Une cellule « Jon Doe » **sans maId** existe aussi le mercredi.
- On envoie wa.me à « John Doe ». Le texte porte lundi et mardi, et les clés écrites sont `jon doe` et `john doe`.
- Le mercredi n'est pas dans le texte. Pourtant `zuSenden=[]`, aucune marque, et l'entrée « Jon Doe » de l'écran passe à « gesendet ».

Une clé state:wa vaut pour **toutes** les cellules d'un nom. La règle juste est donc la suivante : n'écrire la clé `k` que si **toutes** les cellules de `eins` dont le nom de cellule a la clé `k` sont dans le texte.

## Majeur

**M1' — M1 ne tient qu'à l'écran. Au clic, la panne de lecture écarte la personne.**
`planSenden.js:409-413` (`abwesenheitsLeser`) relit `state:verwaltung` par `sGet`. En cas de panne sans miroir, il obtient `f = null`. Or `deckendeAbwesenheit` traite `freigaben = null` comme « pas de saisine », donc un Urlaub genehmigt couvre la Schicht. Le bouton (`PlanSendenKnopf.jsx:106`) ne passe pas `freigaben`.

Sonde (`sondes/zz-probe-t5-m1.test.jsx`), avec Anna en Urlaub genehmigt dont la Freigabe réelle est inconnue :

```
{"stand":"fehler","ligne":["Anna Muster","Bernd B"],"boite":"Bernd B","envoyes":["Bernd B"]}
```

La ligne dit « Prüfung nicht möglich » et compte Anna. La marque est cohérente. Mais le clic n'envoie qu'à Bernd. Anna n'est pas expressément « écartée », mais elle disparaît de la boîte de confirmation sans un mot. La porte de l'envoi doit lire avec `urlaubFreigabenLesen` ; si l'état vaut `fehler`, elle passe `freigaben: undefined` à la doctrine de `planAusschluss`.

**R1 — Le lot pose `src/diagnose/gate-sweep.json`** (horodatage, et trois numéros de ligne de `lohn/sammelfreigabe.js`). C'est un artefact refabriqué au train : `lauf4-lot` (« naissent à la pose, chez la coordinatrice ») et `lauf4-train` (« ce qu'aucun lot ne doit poser… il REVERTE ») l'interdisent. Le contenu est juste vis-à-vis de l'arbre, mais il garantit un conflit au train. Il faut le retirer du commit.

## Mineur

- **m-401** : sur une session morte (401 ou JWT expiré), `sGet` appelle `sitzungTotMelden` et **pas** `leseFehlerMelden` (`storage.js:491`). `urlaubFreigabenLesen` rend alors « gelesen », avec le miroir ou `{}`. L'écran dit « gelesen » sur une lecture qui n'a pas eu lieu. L'impact est limité : les écritures tombent aussi, et la session morte s'annonce ailleurs.
- **m-ws** (déjà présent avant le lot, non introduit par lui) : `gesendet()` part du `waState` capturé au rendu (`{...waState, …}`). Une écriture concurrente de state:wa entre le rendu et le clic serait écrasée.

## Ce qui tient

- **B1, cas annoncés.** MA à deux noms, sur la semaine normale et sur la semaine à cheval : un seul destinataire, texte avec lundi et mardi, deux clés, `zuSenden=[]`, 0 marque. Sur des Einsätze bruts, « Jon Doe » seul ne reçoit que sa clé et la dette reste visible.
- **Contournements demandés, sans effet** (sonde) :
  - sous-chaîne « Jon » / « Jonas » : `gleicherName` compare par égalité, pas par sous-chaîne ;
  - accents et espaces doubles (« José  Díaz » et « Jose Diaz », même maId) : deux noms de cellule, deux clés, les deux jours sont dans le texte ;
  - NBSP (`Jon Doe`) : clé `jon doe` ; en SQL, `namens_schluessel` rend aussi `jon doe`, et `ÖZIL` donne `özil` ;
  - longueur : le code ne coupe pas le texte (`waLink` fait un `encodeURIComponent` complet). Une semaine pleine de 21 Schichten donne 7527 caractères, soit 12703 encodés. Je n'ai pas joué WhatsApp lui-même ;
  - cellule ajoutée entre le texte et le clic : `curMsg` et la fermeture `gesendet` viennent du même rendu (`textSenden` / `bildSenden`). Un `await` ne change pas les variables capturées : texte et clés restent cohérents.
- **Trois états, grille et ligne cohérentes.**
  - `laedt` : « wird geprüft », aucun chiffre, aucun bouton, aucune marque.
  - `gelesen` : la même règle `planAusser` pour la ligne et pour la marque.
  - `fehler` : « Prüfung nicht möglich », chiffre et marques calculés avec un Urlaub qui n'écarte personne (banc du lot, et sonde). Le seul défaut est M1' (au clic).
- **Migration 120600.**
  - Une seule signature, `bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)`, sans défaut.
  - Un appel à 6 arguments répond « does not exist ».
  - `prosecdef=true` et `search_path=public, pg_temp` sur `bestaetigung_offen` et sur `bestaetigung_erinnern`.
  - Pas d'EXECUTE pour anon ni pour authenticated (sur les 3 fonctions).
  - Seul appelant : `bestaetigung_erinnern`.
  - Rejeu ×2 : mêmes signatures.
  - Aucune occurrence de `antraege` dans le fichier ni dans `prosrc`.
  - Ancienne sonde M2 (date 2026-02-30) : le lauf est « gelaufen ».
- **m5.** « Letzte » reste finale (mutant tué). **m6.** Les bancs fixent leur fuseau : vert sous UTC comme sous Europe/Berlin.
- **Invariants.**
  - App.jsx fait 22520 lignes : 11+/11− par rapport à a1d5f4678, en 10 hunks (9 d’une ligne, 1 de deux lignes), et 13+/13− par rapport à 629864334. Ce sont des remplacements purs.
  - Aucun import n'est avalé par un commentaire (vérifié sur les 420 premières lignes).
  - `vite build` passe (code 0).
  - Seul artefact posé : `gate-sweep.json` (voir R1).

## Mutants

| mutant | cible | verdict |
|---|---|---|
| M5A-P1 | offen = « un nom reçu suffit » | TUÉ (5) |
| M5D-B1 | `waSchluesselImText` rend tous les noms du maId | TUÉ (2), seulement sur Einsätze bruts |
| M5C-M1 | `urlaubFreigabenLesen` sans le registre leseFehler | TUÉ (2) |
| M5B1-P2 | `greatest(v_stufe, v_alt)` ôté | TUÉ (3) |
| M5B2-P2 | `erst_gesendet` calculé sur toutes les cellules | TUÉ (1) |
| M5E-m5 | le renvoi retire aussi le palier 2 | TUÉ (2) |

Aucun banc ne tuerait un mutant qui rétablirait le bug B1' : aucun banc ne couvre ce cas.

## Sorties brutes

```
patch-id --stable a1d5f4678..458f3af59 : 62547444ba709b252e309022f78a0e547b82667e
vitest src/modules/einsatzsteuerung src/__tests__/ma-erreichbarkeit + 14 bancs touchés
  TZ=UTC           code=0  Test Files 115 passed (115)  Tests 1223 passed (1223)
  TZ=Europe/Berlin code=0  Test Files 115 passed (115)  Tests 1223 passed (1223)
portes : liens.mjs --plan --controle → 0 ; refus-motif-leer.mjs → 0
banc du train (lauf4 ×12 + gate-sweep + 14 bancs du lot), UTC et Berlin :
  code=1  Test Files 2 failed | 25 passed (27)  Tests 3 failed | 321 passed (324)
  rouges = kontrollen ①, liens ⑦ ⑧ — IDENTIQUES sur a1d5f4678 (3 failed | 191 passed, liste lauf4+gate-sweep) : préexistants, artefacts en retard, non imputables
build : code 0 (built in 7.99s)
anciennes sondes : zz-probe-p1 → TypeError waSchluesselDerPerson (API retirée, réécrite en zz-probe-t5) ;
                   zz-probe-sql → 6 args « does not exist », date 2026-02-30 → lauf « gelaufen »
PROBE5 deux-noms {"names":["John Doe"],"tage":["Montag","Dienstag"],"keys":["jon doe","john doe"],"zuSenden":[],"marken":0}
PROBE5 homonyme  {"names":["Max Muster","Maxi Muster"],"texteMaxi":["Mittwoch","Donnerstag"],"keys":["max muster","maxi muster"],"zuSenden":[],"marken":[]}
PROBE5 sans-maId {"names":["John Doe","Jon Doe"],"texteJohn":["Montag","Dienstag"],"keys":["jon doe","john doe"],"zuSenden":[],"marken":[]}
PROBE5 substr/accents {"jon":[["Montag"],["jon"]],"jose":[["Mittwoch","Donnerstag"],["josé díaz","jose diaz"]],"nbsp":[["Freitag"],["jon doe"]]}
PROBE5 longueur zeichen=7527 url=12703
PROBE5-M1 {"stand":"fehler","ligne":["Anna Muster","Bernd B"],"boite":"Bernd B","envoyes":["Bernd B"]}
PROBE5-SIG bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb) prosecdef search_path=public, pg_temp nargdefaults=0 antr=false ; rejeu ×2 idem ; GRANT anon/authenticated = false ×6
```

Sondes : `sondes/zz-probe-t5*.test.js*`. Mutants : `sondes/mut5.sh`.
