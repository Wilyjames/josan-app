# Revue 25 · ma-einreichen (11.11.2026) — fautes hors périmètre et décisions

Périmètre : src/modules/ma-einreichen sauf chemin d'écriture et MaC2Antrag.jsx.

## H1 · MaC2Antrag.jsx:42 (lignes « 191/192 » de la première version de ce doc = 42/43, numérotation erronée) — CORRIGÉE (rev-ma-einreichen 4), fichier confié par le coordinateur
Depuis rev-ma-einreichen 1, antragWerte rend "" pour « 12,345 », « 1e5 », « Infinity »… → le refus dit « Bitte Betrag angeben. »
alors que la personne a écrit quelque chose. Attendu : « Bitte Betrag als Zahl angeben, z. B. 300 oder 300,50 ».
Ligne 191 à remplacer (une pour une) par :

    if (typ === "vorschuss" && !(+betrag > 0)) return refuse(tt(String((form.querySelector("#wf-betrag") || {}).value || "").trim() ? "Bitte Betrag als Zahl angeben, z. B. 300 oder 300,50" : "Bitte Betrag angeben."), "wf-betrag");

## H2 · MaC2Antrag.jsx:43 + MaC2Einreichen.jsx (C2Gespraech) — TRANCHÉE au plus prudent (rev-ma-einreichen 5) : étoile retirée, « Thema (optional) », aucun refus ajouté
Le champ « Thema » porte l'étoile obligatoire (maquette team.html), mais un Thema vide part quand même
(detail = « Mitarbeitergespräch »). AntragModal d'App.jsx ne l'exige pas non plus. Choix du propriétaire :
(a) l'exiger : ajouter en fin de ligne 192 de MaC2Antrag.jsx
`if (typ === "gespraech" && !String(detail || "").trim()) return refuse(tt("Bitte ein Thema angeben."), "wf-thema");`
et passer `fehlerFeld` / `aria-invalid` / `aria-required` au textarea #wf-thema de C2Gespraech ; (b) retirer l'étoile.

## H3 · Plafond du Vorschuss — DÉCISION du propriétaire (aucune borne aujourd'hui : « 2.000.000 » passe).

## H4 · Banc du parcours 005
src/__tests__/parcours-005-1111/p005-05-c2-antrag-escape.rouge.test.jsx (branche a/parcours-005-1111) n'exécute que les effets
de MaC2Antrag, pas ceux des vues enfants où vit l'écouteur Échap : il resterait rouge alors que le geste marche. Il est repris sur
cette branche sous p005-05-c2-antrag-escape.test.jsx (même exigence, rend aussi les enfants) ; à la fusion, garder celui-ci et
ne pas reprendre le .rouge.

## H4 (audit 25) · MaC2Antrag.jsx:46-61 — CORRIGÉE (rev-ma-einreichen 6)
onSubmit qui rejette laissait verrou et busy posés (bouton grisé pour toujours, promesse non attrapée) ; try/catch, message affiché, verrou relâché.
