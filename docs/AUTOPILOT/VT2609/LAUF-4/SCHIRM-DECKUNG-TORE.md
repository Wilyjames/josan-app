# Porte sans écran construit (K11, 12.10.2026)

Ordre de Wilfrid (12.10) : « il ne faut pas qu'il y ait une fonctionnalité codée sans écran ». Le complément inverse de TORE-AUSSER-REGISTER. Pour chaque porte d'écriture (511 du registre, 8 fonctions nues hors registre), la preuve côté code de l'appelante d'écran réelle, fichier et ligne, en remontant la chaîne d'appel jusqu'à 4 niveaux.

| Classe | Nombre |
|---|---|
| ecran-construit | 500 |
| ecran-declare-sans-appelante | 19 (dont 10 où K4 avait déjà noté « aucun écran », 9 avec un schirm nommé qu'aucune appelante ne confirme ici) |
| tor-ohne-schirm | 0 |
| hors-perimetre | 0 |

Méthode et sa limite : recherche textuelle de l'appel (avec résolution d'alias d'import et de l'accès par clé dynamique `objet[nom](…)`), remontée sur 4 niveaux au plus. Un faux négatif reste possible (un renommage que ces deux résolutions ne couvrent pas) ; chaque ligne porte le chemin exploré pour qu'un humain le rejoue.

## Les tor-ohne-schirm (constat pour la vague d'après-test)


## Les ecran-declare-sans-appelante avec un schirm nommé (9, à revérifier)

- `dokumentAblage.heruntergeladen` (src/lib/dokument/ablage.js:1071) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Dokument-Ansicht › PDF herunterladen (le bouton télécharge sans appeler la porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterRepository.ablegen` (src/modules/datencenter/registerRepository.js:221) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte sans bouton : aucun écran ne l'appelle, seul le semis passe par ablegenViele) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterRepository.ficheZuruecknehmen` (src/modules/datencenter/registerRepository.js:268) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `dokumentregisterZeigerRepository.zeigerWiederOeffnen` (src/modules/datencenter/registerRepository.js:425) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `ln.sakraAnschreiben` (src/modules/ln/hooks.js:769) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `todoRepository.aufgabeErinnerungenSenden` (src/modules/todo/repository.js:97) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenSenden n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `todoRepository.aufgabeErinnerungenZuruecknehmen` (src/modules/todo/repository.js:131) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Alle Aufgaben (aucun écran n'appelle la porte : todoRepository.aufgabeErinnerungenZuruecknehmen n'a pas d'appelant hors tests) » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunft.problemMelden` (src/modules/unterkunft/repository.js:2040) — déclaré par LIENS-LAUF-4.json (K1), écran « logHolen » ; aucun appel littéral de la porte trouvé ailleurs dans le code
- `unterkunftVertragRepository.aendern` (src/modules/unterkunft/repository.js:1228) — déclaré par kontrollen.mjs (FAKTEN, K4), écran « Unterkunft › Verträge & Zahlungen (aucun bouton n'appelle cette porte) » ; aucun appel littéral de la porte trouvé ailleurs dans le code

## Les ecran-declare-sans-appelante déjà notés « aucun écran » par K4 (10, confirmation indépendante)

- `aktenRepository.setzen` (src/modules/projekte/repository.js:116) — aucun écran : aucun appelant dans l'app hors tests (le registre s'ouvre par konsolidieren)
- `befundRepository.aufgabeTrennen` (src/modules/statistik/befunde.js:292) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundWiedereroeffnen` (src/modules/statistik/befunde.js:234) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `befundRepository.befundZuruecknehmen` (src/modules/statistik/befunde.js:168) — aucun écran : la porte n'a pas d'appelant dans l'app (Wirtschaft.jsx ne propose pas ce bouton)
- `dokumentAblage.entwurfAnlegen` (src/lib/dokument/ablage.js:462) — Aucun écran : seuls les semis de démonstration appellent la porte (dokumente.demodata.js:69), l'écran LNW passe par nachfuehren
- `dokumentAblage.speichern` (src/lib/dokument/ablage.js:563) — Aucun écran : l'enregistrement d'un brouillon passe par nachfuehren (Checkliste › Entwurf speichern)
- `dokumentregisterRepository.ablegenViele` (src/modules/datencenter/registerRepository.js:297) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `dokumentregisterZeigerRepository.zeigerSetzenViele` (src/modules/datencenter/registerRepository.js:484) — aucun écran : semis automatique (registerSaat, relancé par registerNachfuehrung quand une source est écrite)
- `kettenRepository.abbrechen` (src/lib/ketten/repository.js:961) — Aucun écran — aucune interface n'appelle kettenRepository.abbrechen (recherche exhaustive dans src/ ; seul src/diagnose/gate-sweep.json, le squelette du balayage, la cite)
- `kettenRepository.schrittWiederholen` (src/lib/ketten/repository.js:879) — Aucun écran — jamais appelée par l'interface ; le bouton « Wiederholen » de Plan › Ersatz vorbereiten rappelle en réalité onSchrittAusfuehren (kettenRepository.schrittAusfuehren SANS wiederholung:true, ErsatzKetteHost.jsx:109-110)

---

## Arbitrage K14, second passage (12.10.2026), les 9 restantes apres le rejeu de K11

K11 a corrige ses six pannes (les quatre nommees au premier arbitrage, plus deux extensions mesurees en route : la fonction privee de premier niveau, et le retour en arriere sur tous les candidats a chaque niveau) et rejoue sur la tete courante : 500 ecran-construit, 0 tor-ohne-schirm, et mes 45 verdicts du premier passage retrouves SEULS, sans ecart. Restaient 19 ecran-declare-sans-appelante, dont 10 deja confirmees sans appelante au premier passage (inchangees) et ces 9-ci, revues ligne par ligne sur le socle du rejeu.

**Verdict : 7 confirmees sans appelante (memes 7 que le premier passage, le resolveur corrige les retrouve aussi : deux methodes independantes s accordent), 2 appelante trouvee.** Les deux trouvees portent chacune une panne NOUVELLE a nommer pour K11, differente des six deja fixees.

### Panne 7 (ln.sakraAnschreiben) : le prefixe du registre n est l identifiant de personne

LA LIGNE EST BIEN CELLE D'AUJOURD'HUI, VERIFIEE DIRECTEMENT. UNE SEPTIEME PANNE A NOMMER POUR K11, distincte des six deja corrigees : le registre nomme cette porte « ln.sakraAnschreiben », et repoVar=« ln » n'est NULLE PART un identifiant reel du code, ce n'est que le prefixe de domaine du registre (le nom du dossier src/modules/ln/) ; aucun import de ce nom n'existe dans le fichier de l'ecran. La porte vit comme une CONST LOCALE a l'interieur d'une fonction de hook React (useLnManagement, hooks.js:769), jamais exportee par elle-meme, exposee seulement comme propriete de l'objet que le hook retourne, puis consommee par le nom de variable que l'appelant choisit LUI-MEME pour le resultat du hook (« mgmt » ici, mais ce pourrait etre n'importe quoi). appelsDePorte ne peut resoudre « ln » vers « mgmt » par aucun des six mecanismes existants (alias d'import : aucun import ne porte ce nom ; facade par spread : aucun export const ln = {...} n'existe ; objet brut expose par une fabrique : aucun const ln = {} n'existe non plus ; import dynamique : sans rapport). Le filet ceinture-et-bretelles cherche le texte LITTERAL « ln.sakraAnschreiben( », qui n'existe nulle part (le vrai texte est « mgmt.sakraAnschreiben( »). CE QUE K11 POURRAIT AJOUTER, SANS QUE JE LE FASSE ICI : un DERNIER FILET, apres l'echec de toute resolution de repoVar, qui cherche le texte « .<methode>( » SANS PREFIXE FIXE nulle part dans le code (ici « .sakraAnschreiben( », qui trouve mgmt.sakraAnschreiben( en un seul resultat sans ambiguite) ; ce filet n'aurait de sens qu'en DERNIER RECOURS, apres tous les autres, parce qu'il perd la garantie que le prefixe designe vraiment CETTE porte et pas une methode homonyme d'un autre objet.

### Panne 8 (unterkunft.problemMelden) : une fonction nue au nom concatene, pas au nom litteral du registre

LA LIGNE D'AUJOURD'HUI N'EST PAS 19642 (la ligne que j'avais citee le 12.10 pour un DETAIL voisin, uh.unterkunft.id, a l'interieur de la MEME fonction, a glisse depuis) MAIS 19653, l'appel reel : verifiee directement, aucun doute. UNE HUITIEME PANNE A NOMMER POUR K11, de la MEME FAMILLE que la premiere qu'il avait deja fixee (« le registre nomme repository.methode, ce n'est qu'une etiquette, pas une preuve de forme », estFonctionNueA) MAIS UN CRAN PLUS LOIN : cette porte-ci est bien une fonction EXPORTEE NUE (export async function unterkunftProblemMelden(...), repository.js:2040), mais son nom reel est la CONCATENATION domaine+Action (« unterkunftProblemMelden », un seul mot, aucun point), alors que le registre la nomme « unterkunft.problemMelden » (avec un point) et que methode (apres le split sur le point) ne vaut que « problemMelden ». estFonctionNueA ne teste que methode SEUL comme nom de fonction litteral ; il ne teste jamais repoVar+majuscule(methode) concatenes. Le test echoue donc silencieusement (verifie par moi-meme en rejouant exactement sa regex), le code retombe sur la recherche repo.methode (« unterkunft.problemMelden( » ou un alias d'import nomme « unterkunft »), qui ne peut rien trouver puisqu'aucun objet ni import de ce nom n'existe : seul le mot unique unterkunftProblemMelden est importe et appele. CE QUE K11 POURRAIT AJOUTER, SANS QUE JE LE FASSE ICI : dans estFonctionNueA, essayer AUSSI repoVar + methode avec sa premiere lettre en majuscule comme nom de fonction candidat, avant de conclure a une forme repo.methode.
