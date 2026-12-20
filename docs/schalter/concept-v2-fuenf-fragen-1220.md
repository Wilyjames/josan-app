# concept:v2_fuenf_fragen_1220 — V2 · Lage · Fünf Fragen (compte 3, ordre n°70 L1, 20.12.2026)

**Clé** : `read_from["concept:v2_fuenf_fragen_1220"] = "an"` (`schalterAn`, `src/lib/schalterKarte.js`) — **livrée AUS** (absente).
Clé client, sans lecture serveur, sans migration, sans écriture. Lue par `src/modules/v2/ansicht/lage/fuenfFragen1220.js` (`fuenfFragenAn()`).

**Profil** : Geschäftsführung und Disposition, also jedes Profil, das die vollständige Lage V2 sieht (`concept:v2_ecran_lage_voll_1218`).
Die Clé ändert nicht, wer die Lage sieht. Ein Mitarbeiter-Konto sieht die Lage nicht.

**Retour** : le constat « pas codé » de `audit/RESTE-CONCEPT-1220.tsv` ligne A §01 l.94-100. `fuenfFragen` (versprechen.js) n'avait aucun importeur.

## Pourquoi (concept §1.1, l.94-100)

« Le premier écran doit aider à répondre à cinq questions, dans cet ordre. » Le moteur `fuenfFragen` (clé `concept:v2_versprechen_1219`)
pose les questions et leur ordre, mais aucun écran ne l'appelait.

## Ce que fait la clé AN

Un bloc « Fünf Fragen » apparaît dans la Lage complète, sous l'en-tête « noch zu klären ». Il montre les 5 questions dans l'ordre du concept,
et pour chacune une réponse tirée de ce que la Lage a DÉJÀ calculé. Rien n'est recalculé :
1. **Was müssen wir sicherstellen?** : « Geplant: <maillon 2> · N Einsätze · Art des Auftrags (fest, Rahmen, angefragt, Hypothese) nicht gelesen ».
   La Lage ne lit pas le type de commande, donc elle le dit.
2. **Was können wir zusammen halten?** : les compteurs des groupes affichés (« 1 blockiert · 2 fragil · 3 bereit »). Un groupe non mesuré
   dit « nicht gemessen ».
3. **Was kann den Plan noch scheitern lassen?** : le premier Einsatz non prêt, dans l'ordre affiché, avec la Baustelle, le jour, la
   « Offene Rolle » et le délai du volet. Si rien ne bloque : « Kein Hindernis in diesem Umfang ».
4. **Was ändert jede Option?** : « nicht gelesen ». Les variantes ne sont calculées que dans le dossier, pas dans la Lage.
5. **Was ist wirklich passiert?** : la phrase de l'en-tête et l'état des maillons Durchführung et Nachweis.

Lage non lue (Wochenplan non lu) ou chaîne non mesurée : la réponse est « nicht gelesen », jamais un 0 inventé.
Le texte n'affiche ni id technique, ni chemin de fichier, ni nom de personne, ni motif d'absence, ni montant de paie.
Classes existantes seulement (`v2e-karte`, `v2l-dl`) : aucun CSS neuf, styles.js inchangé.

**Empfehlung: an** (avec `concept:v2_ecran_lage_voll_1218`). Lohn/Projekte : manuell, auf Wunsch des Chefs (ce lot n'y touche pas).

## Rückweg

Remettre la clé à « aus » (ou la retirer), avec effet immédiat. `fuenfFragenDazu` rend alors `null` et ne calcule rien. L'écran est
identique, à l'octet, au `V2LageVoll.jsx` de la prod 437ee538df (banc ③). Retrait complet : supprimer `lage/FuenfFragen.jsx`,
`lage/fuenfFragen1220.js`, les 2 lignes de `V2LageVoll.jsx` (import et montage) et cette fiche.

## À allumer avec

`concept:v2_ecran_lage_1217` + `concept:v2_ecran_lage_voll_1218` (l'hôte), `concept:v2_echte_daten_1217` (données réelles).
Facultatif : `fix:v2_lage_zu_pruefen_1220`, avec lequel la question 2 compte les quatre groupes.

## Fichiers

- `src/modules/v2/ansicht/lage/fuenfFragen1220.js` (neuf, pur) : `lageFuenfFragen`, `erstesHindernis`, la clé.
- `src/modules/v2/ansicht/lage/FuenfFragen.jsx` (neuf) : `fuenfFragenDazu` (AUS → null).
- `src/modules/v2/ansicht/lage/V2LageVoll.jsx` : 2 lignes (import et montage sous l'en-tête).
- Non touchés : fichiers épinglés, styles.js, versprechen.js. fichenIndex et schalterManifest sont à régénérer au train (scripts C).

## Bancs

`src/modules/v2/ansicht/lage/__tests__/fuenf-fragen-1220.test.jsx` :
- ① AN : les 5 questions dans l'ordre et leurs réponses (copie lue, Lage réelle non lue, Lage réelle lue vide), et les règles d'écran ;
- ② le moteur pur ;
- ③ AUS = la référence (clé ABSENTE, même processus, aucun git ni fichier) à l'octet : « aus », « AN », « », un lecteur qui lève et une clé qui lève, sur chaque scène ; preuve pure ; contre-épreuves (AN ≠ référence, un octet changé rougit).

## Standardwerte

- Heures en « Std. », jamais « h ». Aucune date ISO dans le bloc.
- Réponse sans donnée lue : « nicht gelesen ». Groupe non mesuré : « nicht gemessen ». Jamais 0 inventé ; le vrai 0 reste quand la Lage est lue.
