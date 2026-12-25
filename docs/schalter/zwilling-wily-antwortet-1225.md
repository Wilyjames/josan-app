# zwilling:wily_antwortet_1225 — Wily répond dans la ville (ordre du 25.12.2026)

**Clé** : `read_from["zwilling:wily_antwortet_1225"] = "an"` — **livrée AUS** (absente). Seul « an » exact allume. COORD l'allume à la pose. Demande `josan:zwilling_eins_1223` allumée.
Module : `src/modules/planspielFassung/josanStadt/wilyBruecke.js`.

**Retour / Rückweg** : « aus » ou absente → rien n'est monté, la ville reçoit les réponses d'hier.

## Ce que la clé AN change

- Une phrase dite ou écrite dans le panneau de la ville, que la ville ne sait pas répondre elle-même, va au vrai Wily de l'app. Sa réponse ou sa carte s'écrit dans ce panneau, avec les mêmes boutons (« Ja, ausführen », « Nein », « Rückgängig »). Un appui dans la ville appuie exactement sur le bouton de l'app.
- Wily connaît ce qui est à l'écran : le bâtiment touché, le jour, le cas choisi, la liste des cas. « Was fehlt hier? », « Mach das », « Nimm die zweite », « Wer arbeitet hier? ».
- Trois questions prêtes selon le profil, le bâtiment et les cas ouverts.

## Ce que la clé ne change pas

Les droits (c'est l'assistant de la personne connectée, avec ses gestes à elle), l'entête, le menu, la navigation. Rien ne s'écrit sans le « Ja » de la carte. Un bouton d'une ancienne carte ne vaut plus dès que la ville a répondu autre chose.

## La forme des messages

Page → app : `{ art: "josan-hier", nr, text, hier? }`, `hier = { haus, name, tag, raum, dossier, faelle }` ; `dossier` et `faelle` sont les objets dossier entiers (contrat `dossier1225`), `faelle` dans l'ordre affiché. App → page : `josan-hier-stand`, plusieurs fois pour le même `nr` ; les boutons sont dans `antwort.fragen` (`haupt: true` = le bouton plein) et un appui renvoie `frage`. Trois questions : `josan-hier-fragen-lesen` → `josan-hier-fragen`.
