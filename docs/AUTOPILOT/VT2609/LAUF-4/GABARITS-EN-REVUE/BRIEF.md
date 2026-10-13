# Gabarits de porte en revue — le brief des sessions de production

Le catalogue `scripts/v10/lauf4/ecran/rezepte/` a UN seul écrivain : la session CET (décision de la
coordination du 13.10.2026). Depuis la clause 548 (Sonnet 5 et Opus 5, jamais 5.5), la PRODUCTION des
gabarits passe par des sessions cloud lancées avec le modèle explicite `claude-sonnet-5`. Chacune écrit
sous `GABARITS-EN-REVUE/<session>/<lot>/` sur SA branche ; CET relit, vérifie au juge et aux bancs, et
pose dans le catalogue. Ce dossier porte le brief commun et les trois outils de mesure.

Provenance des gabarits déjà au catalogue (paquets 1 à 4, jusqu'à c87fb4ee8) : écrits par des
sous-agents de CET en claude-opus-5-5, avant que la clause ne soit connue de CET ; relus ancre par
ancre dans src/, mesurés au juge geste par geste et aux bancs.

---

# Brief : gabarits de recette d'écran par porte (LAUF 4, toute la fenêtre)

Dépôt : la racine de ton clone (toutes les commandes s'y lancent). Fuseau : toujours `TZ=Europe/Berlin`.

## Le but

Le juge `scripts/v10/lauf4/ecran/pruefen.mjs` dit, pour chaque geste du Drehbuch, si l'exécuteur
d'écran (Playwright) saura le jouer. Les gestes du fichier engendré
`docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/2026-11-27.kontrolle.json` n'ont AUCUN pas : ils tombent en
« aucune recette d'écran ». On ne peut PAS éditer ce fichier (il est engendré par
`scripts/v10/lauf4/kontrollen.mjs` et un test exige l'égalité octet pour octet).

Le seul levier : un GABARIT de recette par porte, `scripts/v10/lauf4/ecran/rezepte/<familie>.json`,
qui déclare la porte dans `toren`. `rezeptFuerGeste` (`scripts/v10/lauf4/ecran/rezepte.mjs`) l'applique
à tout geste sans famille ni pas propres dont `tor` vaut cette porte, sur TOUS les jours.

Lis d'abord, en entier : `scripts/v10/lauf4/ecran/rezepte/LISEZ-MOI.md`, `scripts/v10/lauf4/ecran/rezepte.mjs`,
l'en-tête de `scripts/v10/lauf4/ecran/schritte.mjs` (la langue des pas), et l'exemple existant
`scripts/v10/lauf4/ecran/rezepte/rz-dok-lohn-senden.json`.

## Le format

```json
{
  "familie": "tor-<porte avec les points remplacés par des tirets>",
  "schirm": "<id de vue de l'app, ou ma/<onglet> pour l'app du Mitarbeiter>",
  "braucht": ["<clefs de PREMIER niveau de eingabe que les pas lisent>"],
  "toren": ["<la porte exacte, ex. distanzRepository.setzen>"],
  "schritte": [ { "klick": "...", "nav": true }, { "fuelle": "...", "wert": "$eingabe.x.y" }, { "klick": "..." } ],
  "anmerkung": "d'où vient CHAQUE ancre : fichier:ligne dans src/ (et la recette de la maison sous scripts/v10/schirm/proben/ s'il y en a une)"
}
```

Exemple : `distanzRepository.setzen` → fichier `tor-distanzRepository-setzen.json`, familie `tor-distanzRepository-setzen`.

Les pas (schritte.mjs) :
- `{ "geh": "<écran>" }` aller à un écran
- `{ "klick": "<ancre>", "nav": true }` clic de navigation (onglet, volet, dépliant) : ne modifie rien
- `{ "klick": "<ancre>" }` clic qui AGIT (le dernier de ces clics doit être celui qui appelle la porte)
- `{ "fuelle": "<ancre>", "wert": "..." }` remplir un champ
- `{ "waehle": "<ancre>", "text": "..." }` (ou `"wert"`, ou `"rang": n`) une liste JosanWahl ou native
- `{ "bestaetige": true }` la boîte de question de l'app (.frage-box), si l'action en ouvre une
- `{ "warte": "<ancre>" }` attendre une ancre ; `{ "lies": "<ancre>" }` relire

Une valeur `"$eingabe.<chemin>"` se lit dans `eingabe` du geste, dans l'ancre comme dans la valeur.

Une ancre se résout ainsi (`selektorVon`, scripts/v10/schirm/proben/_hauswahl.mjs:66-86) : un mot nu
cherche `[data-anker="X"],[data-testid="X"],#X` ; une chaîne qui commence par `.`, `#`, `[` ou contient
espace, `>`, `:`, `=`, `(`, `"`… est prise comme SÉLECTEUR CSS Playwright tel quel (donc
`button.btn-prim:has-text("Speichern")`, `.dist-korr-km` sont permis). Le clic prend le premier élément
VISIBLE qui correspond : un sélecteur doit donc désigner LE bon élément quand l'écran est ouvert.

Écrans valides (`schirm`, et `geh`) : un id de vue parmi
`datencenter dokumentation abweichungen qmcockpit unterkunft fahrgemeinschaft cockpit gfcockpit berichte koord todosall ziele ueberwachung monat finanzen rentab statzuord statkosten defizit plan quartal bilanz postfach fuel fzliste fzzuord fzprotokoll fzpostfach fzfuehrerschein fzadac fzwartung fzereignis fzfahrten fzversicherung fzkosten material matverfolgung ln wa unbest durchfuehrung msgs antr abwesenheiten lohnauto lohn lohnmonat loehne speicher verlauf projekte diagnose stamm dokumente schulungen urlaubverw bestaetigungen kosten psakleidung medizinisch notation todos konto showroom entscheidungen assistent lage auditmappe`,
ou un onglet du Mitarbeiter `ma/<onglet>` parmi `antr baustellen bericht blick chat daten dispo heute ma material plan profil renta stunden zeit`.
La table des vues de l'app : `src/lib/navigation/adresse.js` et `docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json`.

## Les règles (non négociables)

1. **Les ancres se LISENT, elles ne s'inventent pas.** Chaque ancre et chaque sélecteur doit exister dans
   `src/` : cite `fichier:ligne` dans `anmerkung`. Préfère `data-anker` / `data-testid` / `id` ; un sélecteur
   CSS (classe, `:has-text("…")` sur le libellé exact rendu, attention à `tt(...)` qui traduit : le texte
   allemand source est celui rendu en `de`) seulement quand l'élément n'a pas d'ancre.
2. **Un gabarit faux est pire qu'un gabarit absent** : il cliquerait au mauvais endroit et écrirait dans le
   monde du test. Si tu ne trouves pas, dans l'interface, le chemin que le PROFIL de l'acteur emprunte pour
   appeler cette porte (porte appelée seulement par un runner, un effet, un import, un autre écran que le
   profil n'a pas…), n'écris RIEN pour cette porte et dis pourquoi, avec fichier:ligne.
3. Le chemin : trouve l'appelant UI de la porte (`grep -rn "<repo>.<methode>(" src`), le composant, la vue
   qui l'héberge (et le volet/onglet à ouvrir), puis l'élément sur lequel l'utilisateur clique. Le dossier de
   chaque porte (`_dossiers/<porte>.json`, construit par l'outil plus bas) donne `schirmHints` : le chemin d'écran que la
   table FAKTEN de K4 a relevé pour les lecteurs (ex. « Wochenplan › Entfernungs-Matrix › ✎ Entfernung
   korrigieren ») — c'est un indice fort du chemin à suivre.
4. **Le bon objet** : quand l'écran liste plusieurs objets, le gabarit doit viser celui du geste par une
   valeur de `eingabe`. DEPUIS K9 24b210fd1 (dans v2-socle 4c83a3bef), `${eingabe.chemin}` s'INTERPOLE à
   l'intérieur d'une ancre ou d'une valeur : `[data-anker="woerterbuch-vorschlag"][data-id="${eingabe.id}"]
   [data-anker="woerterbuch-annehmen"]`, `mlv-storno-${eingabe.id}`, `.kf-item:has(b:has-text("${eingabe.name}"))`
   sont permis. La forme entière `"$eingabe.x"` reste et garde le type. `zustand` se résout aussi
   (`{ "lies": "$eingabe.zelle", "zustand": "$eingabe.vorher" }`), et `unchecked`, `unselected`, `unpressed`,
   `unexpanded` existent. Les autres voies restent : un champ de filtre rempli par `fuelle`, une liste par
   `waehle`, ou un écran où la première ligne visible est garantie être la bonne (explique pourquoi).
   L'interpolation ne vaut que si la valeur est RENDUE à l'écran telle quelle (un attribut, un texte) :
   méfie-toi des valeurs de remplacement dans eingabe (« <id du projet …> », « {id posé par …} ») et des
   clefs que l'écran affiche sous un autre libellé : elles ne désignent rien. Si l'objet ne peut pas être visé
   sans deviner, n'écris PAS le gabarit et donne la recette qui marcherait si l'obstacle tombait.
   Une case à cocher ou une bascule : un clic l'inverse ; ne l'écris que si l'état de départ est garanti
   (un `lies` avec `zustand` avant le clic le garantit).
   **Aucun objet écrit en dur** : un gabarit de porte s'applique à TOUS les gestes de la porte, présents et
   futurs ; il ne fige jamais une maison, une Baustelle, une personne ou une date en texte littéral.
5. `braucht` liste TOUTES les clefs de premier niveau de `eingabe` lues par un `$eingabe.…` des pas
   (`fehlendeWerte` ne contrôle que le premier niveau). Le gabarit s'applique à TOUTES les variantes listées
   dans `varianten` du dossier : vérifie que les variantes `ergebnis: "ok"` portent ces clefs (champ
   `eingabeKeys`) ; si une variante ok n'a pas une clef, signale-le (elle tomberait en « exige des valeurs »).
   Les variantes `refus` ne sont pas jugées par le gabarit au juge (elles ont leurs propres fautes), mais
   le joueur les jouera par les mêmes pas : les pas doivent rester sensés pour elles.
5 bis. **Les variantes de RÜCKWEG piègent** : un essai `…|ohne-r0|<autre porte>#kontrolle` (ou tout geste dont
   l'id nomme une AUTRE porte que son `tor`) porte la porte de l'aller mais se joue par le profil et l'écran de
   la porte de retour. Le gabarit de la porte s'y appliquerait et écrirait la MAUVAISE action. Si une telle
   variante existe dans `varianten`, n'écris le gabarit que si son chemin coïncide vraiment ; sinon, cause (iii).
   Depuis K9 a964b4128, le juge n'exige plus `braucht` d'un essai interdit (refus) et ne compte plus `""`
   comme absent : les refus #deckung (eingabe = basis seule) ne régressent plus, le rangement `retenu-k9/`
   n'a plus lieu d'être. La règle demeure : AUCUN geste jouable avant ne devient fautif après (regress.mjs).
5 ter. **NON JOUABLE PAR DESSEIN (règle de CET, 13.10).** Un gabarit se juge à ce que son clic ferait, pas
   à la porte qu'il touche : si le seul chemin d'écran vers une porte entraîne une écriture que le geste ne
   demande pas, ou clôt ou détruit un état partagé (un mois, une Baustelle, un homme), la porte est non
   jouable par dessein — retenue pour la séance finale ou écartée, avec ce motif au registre — et non un
   trou à combler. Exemple : `dokumentationRepository.monatArchivieren`, dont le seul appelant est la
   cascade de « Monat schließen » : le jouer clôturerait un mois. Au registre : `"dessein": "<motif>"`, en
   plus de la cause ; le gabarit, s'il existe, va dans `destructeur/` de ton lot, jamais à côté des autres.
5 quater. **L'état de l'écran se règle sur le geste.** Une date, un mois, une période (« tag » / « woche » /
   « monat »), une Abteilung choisis par l'écran ont un DÉFAUT (aujourd'hui, le mois courant, le premier
   de la liste) : si la porte les reçoit, le gabarit les règle d'abord sur `${eingabe.…}`, sinon le geste
   écrit pour un autre jour que le sien. Cinq gabarits ont été renvoyés pour ce seul motif (W22, W23, W27).
   Écris les citations sous la forme `${eingabe.x}` : depuis le train 33 le juge vérifie les deux formes,
   mais celle-ci se lit sans ambiguïté.
6. Un champ obligatoire de l'interface (motif « Grund », etc.) doit être rempli par un pas, avec la valeur
   du geste (`$eingabe.grund`…) : sinon le bouton reste désactivé.
7. Tu n'écris QUE dans ton dossier de travail `docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/<lot>/`.
   Tu ne modifies AUCUN autre fichier du dépôt, et JAMAIS `scripts/v10/lauf4/ecran/rezepte/` (le catalogue a
   un seul écrivain : la session CET, qui relit et pose). Aucun réseau vers staging ou production, aucun
   compte, aucun secret, aucun deploy.

## Vérifier

Pour chaque gabarit écrit, lance le juge avec ton dossier comme catalogue :

```
TZ=Europe/Berlin node scripts/v10/lauf4/ecran/pruefen.mjs --rezepte <ton dossier> 2>&1 | grep -F "la porte <porte>"
```

- La ligne « gabarit refusé » ne doit pas apparaître (en tête de sortie).
- Les fautes « aucune recette » de cette porte doivent avoir disparu.
- Aucune faute nouvelle « exige des valeurs », « écran de départ », « pas N : … » pour cette porte.
- Les autres fautes de la porte (« lecteur … », « essai interdit sans ancre », « essai par la base »,
  « WRONG ACTOR ») ne sont PAS de ton ressort : laisse-les.
Et surtout, l'outil `_outils/regress.mjs` (plus bas) : aucun geste jouable avant ne doit devenir fautif après.

## Ce que tu rends

Pour chaque porte de ta liste : `écrit` ou `non écrit`, le chemin du fichier, le chemin d'écran suivi, chaque
ancre avec son fichier:ligne, le nombre de « aucune recette » levées au 27.11 et sur la fenêtre, et tes doutes
(ce qui pourrait cliquer à côté). Pour chaque porte NON écrite, donne en une ligne la cause parmi :
(i) interpolation nécessaire, (ii) id de remplacement dans eingabe, (iii) plusieurs chemins selon la
variante, (iv) objet sans ancre ni id à l'écran, (v) aucun appelant écran, (vi) autre ; et pour (i) à (iv),
la recette exacte qui marcherait si l'obstacle était levé (avec `${eingabe.x}` là où il faut interpoler).
Sois bref et exact. Ne colle pas les fichiers JSON dans ta réponse : ils
sont dans ton dossier.

## Le registre que tu écris (obligatoire)

En plus des gabarits, écris dans ton dossier de travail un fichier `_registre.txt` (du JSON, mais SANS l'extension .json : le juge lit comme gabarit tout .json du dossier) : une entrée par porte de
ta liste, écrite ou non.

```json
{
  "<porte>": {
    "etat": "ecrit" | "non",
    "cause": "i" | "ii" | "iii" | "iv" | "v" | "vi" | "i+ii" …,
    "note": "ce qui bloque, en une phrase, avec fichier:ligne",
    "recette": "les pas qui marcheraient une fois l'obstacle levé, ${eingabe.x} là où il faut interpoler"
  }
}
```

Pour une porte écrite, `cause`, `note` et `recette` peuvent manquer ; mets dans `note` le doute principal s'il y en a un.
Ton compte-rendu final peut alors rester très court : les chiffres, les portes écrites, les doutes qui comptent.

## Les portes qui ont DÉJÀ un gabarit au catalogue

Deux gabarits qui déclarent la même porte s'annulent l'un l'autre. N'écris JAMAIS un gabarit pour une porte
déjà déclarée par un `.json` de `scripts/v10/lauf4/ecran/rezepte/` (familles `rz-*` comprises :
abschlussRepository.schliessen, lohnRepository.konditionenSetzen, dokumentationRepository.erstellen,
nichtkonformitaetenRepository.erklaerungAnfordern / erklaerungZurueckziehen / ursacheFesthalten,
verwaltungRepository.personalakteTrennen…) : vérifie avec
`grep -l '"<porte>"' scripts/v10/lauf4/ecran/rezepte/*.json` avant d'écrire.

## Deux consignes de plus

- Écris ton `_registre.txt` AU FIL de ton travail (porte par porte), pas seulement à la fin : la session peut être interrompue par une limite.
- Signale en tête de ton compte-rendu tout DÉFAUT DE L'APP que tu croises (une porte qui efface plus qu'elle ne dit, une écriture qui perd des données, un bouton qui appelle une autre porte que son libellé) avec fichier:ligne.
