# Paquet « verwaltung » — sept portes, et la QUATRIÈME façon dont une digue lit

Fenêtre « Ancres d'app », 14.10.2026, base `v2-socle` **560baa328** (train 63).
Brief : `ANCRES-APP-IV.md` (CET), section `VerwaltungBereich.jsx` — 10 portes, 65 fautes.
Noms de CET, schéma K16. Diff : 10/10 — aucune ligne ajoutée ni retirée.

## Les ancres posées

| Porte | Ancre (nom de CET) | Identité | fichier:ligne |
|---|---|---|---|
| `dokumentTypPflichtUmschalten` (6) | `verwaltung.verwaltung.dokument-typ-pflicht-umschalten` | rangée `data-verwaltung-key={t.id}` (:768) | :806 |
| `dokumentTypLoeschen` (6) | `verwaltung.verwaltung.dokument-typ-loeschen` | idem | :812 |
| `dokumentLoeschen` (6) | `verwaltung.verwaltung.dokument-loeschen` | `data-verwaltung-key={d.id}` sur le bouton | :1258 |
| `kostenLoeschen` (6) | `verwaltung.verwaltung.kosten-loeschen` | `data-verwaltung-key={p.id}` **sur le bouton** (voir plus bas) | :2213 |
| `psaArtikelLoeschen` (7) | `verwaltung.verwaltung.psa-artikel-loeschen` | rangée `data-verwaltung-key={a.id}` (:2612) | :2617 |
| `psaBestellungLoeschen` (8) | `verwaltung.verwaltung.psa-bestellung-loeschen` | rangée `data-verwaltung-key={b.id}` (:2692) | :2719 |
| `psaBestellungLiefern` (5) | `verwaltung.verwaltung.psa-bestellung-liefern` | idem | :2700 |

## DEUX PORTES NON TOUCHÉES, par la décision ④ de la coordination

« L'ancre existante l'emporte » — un second nom serait le doublon que la règle interdit :

- `verwaltungRepository.dokumentAnfordern` (4) porte déjà `data-anker="verwaltung.dokument-anfordern"` (:127) ;
- `verwaltungRepository.schulungLoeschen` (7) a été posée à mon paquet 2
  (`verwaltung.schulung-loeschen` + `data-id={s.id}`, :1520).

CET propose pour elles `verwaltung.verwaltung.dokument-anfordern` et
`…schulung-loeschen` : **ces noms-là ne sont pas posés**, et ses gabarits doivent citer
les ancres existantes.

`verwaltungRepository.urlaubSpeichern` (4) reste à faire : la citation de CET (:1924)
pointe un `<td>` d'affichage, pas un geste ; son bouton demande une relecture que ce
paquet n'a pas faite. Dit plutôt que posé au jugé.

## LA QUATRIÈME FAÇON DONT UNE DIGUE LIT UNE BALISE

Les trois premières sont au paquet `material`. Celle-ci est d'une autre nature :
**elle ne lit pas la source, elle REND le composant.**

`agenten-format-kosten.test.jsx:265` fait `rendre()` puis cherche
`/<tr><td data-lbl="Kategorie">[\s\S]*?<\/tr>/` **dans le HTML rendu** : elle suppose la
balise de rangée **NUE**. Mon `data-verwaltung-key={p.id}` sur le `<tr>` la faisait
disparaître du relevé, et la ligne suivante (« la ligne de test doit exister ») tombait.

Remède, sans toucher la digue : **l'identité passe sur le BOUTON**, qui porte déjà
l'ancre — le couple y est complet, et la rangée rendue ne bouge pas d'un caractère.

Le tableau des places, à ce jour :

| La digue lit… | L'attribut va… | Exemple |
|---|---|---|
| une fenêtre autour de l'ancre | **après** le gestionnaire | `n467` (220 car.) |
| le gestionnaire collé à son `>` | **avant** le gestionnaire | `agenten-bauD:98`, `:114` |
| deux attributs voisins | **en fin de balise** | `agenten-material-verlauf-storniert-sichtbar:36` |
| **le HTML RENDU, rangée nue** | **sur le bouton, pas sur la rangée** | `agenten-format-kosten:265` |

Quatre lectures, quatre places. Aucune n'est sûre a priori ; seule la méthode de la
coordination tient — grep du nom d'ancre ET du gestionnaire, puis on joue.

## Preuves

- `npx vitest run src/modules/verwaltung/ src/modules/datencenter/` → **EXIT 0**,
  106 fichiers, 1 296 essais. (Avant le déplacement de l'identité : 1 rouge.)
- `npm run build` → **EXIT 0**.
- Relevé : 2 376 → 2 385. Équilibre : **0 déséquilibre**.
