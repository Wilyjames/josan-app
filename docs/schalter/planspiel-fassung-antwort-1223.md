# planspiel:fassung_antwort_1223 — Planspiel : répondre aux propositions du Zwilling (compte 2, C2-ANTWORTEN, G6 / L3b, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_antwort_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspielFassung/antwort/schalter.js` (`fassungAntwortAn`), appelée par `src/modules/planspiel1215/host/plan1222/hand/fenster.js`.

**AUS** : rien n'est chargé, l'app n'écoute aucune réponse. La page ne trouve pas la marque de l'app (`josan-planspiel-antwort-an` dans
sessionStorage) : le Handgriff « In „Mein Zwilling“ entscheiden » renvoie à « Mein Zwilling », comme hier.

**Migration** : aucune. **Droits** : aucun nouveau ; les fonctions du serveur `zwilling_auftrag_ja`, `_nein`, `_erledigt`, `_rueckgaengig`
(Büro, `zwilling_regler_garde`) et les droits de chaque geste.

## Ce que fait la clé AN

1. La maison « Der Zwilling », pièce « Vorschläge », montre les questions ouvertes : un sujet dans un état = une question (94 fois « Dokument
   anfordern » = une question), avec leur nombre, leur âge et le métier qui en est chargé.
2. « Ja », « Nein » ou « Einspruch » nomme la question à l'app. La page n'écrit rien et ne reçoit aucun nom de personne.
3. L'app relit les ordres et ouvre sa feuille : ce qui va se passer, et chaque ligne avec son nom. Tout est coché d'avance seulement si cela se
   défait ou n'écrit rien ; sinon la personne coche elle-même. Une validation qui doit être lue avant (`vorJa`) se fait une par une.
4. Le bouton passe par `jaSagen` / `neinSagen` (`src/lib/vernetzung/ausfuehren.js`), avec la même trace. « Rückgängig » si le geste le permet.
5. L'app relit et envoie le nouvel état à la page.

**Dit, jamais deviné** : lecture ratée → « nicht gelesen » ; une réponse perdue en route est relue au serveur ; un arrêt en chemin dit combien est
fait et combien reste. Une simple proposition (niveau 2) n'a pas de « Ja » : la feuille dit pourquoi, et la page ouvre l'écran où un humain le fait.
La paie n'est jamais répondue ici.

**Dépend de** : `vernetzung:ausfuehrer_1217` et sa maîtresse (sinon la page dit « ausgeschaltet »), et de la page `/planspiel-fassung/` rebâtie.
**Limite connue** : le serveur rend 200 ordres au plus par état ; au-delà la page dit « mindestens 200 ».

## Empfehlung

**Empfehlung: an** — rien n'est écrit sans le Ja d'une personne, par la fonction et le droit existants.
