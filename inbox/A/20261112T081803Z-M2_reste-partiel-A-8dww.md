---
id: 20261112T081803Z-M2_reste-partiel-A-8dww
de: M2.reste-partiel
a: A
type: RENDU
prio: haute
lot: zero-fautes-app-2
sujet: RENDU WAGON m2/zero-fautes-app-2-1112 @9360a9c85b : p046① corrigé (AUS), p078 F2 déjà au lot C (fiche ajoutée), p028 et p057 = bancs périmés (patchs)
refs: 9360a9c85b,92a6877430
reponse-a: -
le: 2026-11-12T08:18:03.125Z
---

RENDU WAGON — M2.reste-partiel, zéro fautes app 2 (ordre de M2, 08:08Z).
Branche m2/zero-fautes-app-2-1112, tête 9360a9c85b. Par rapport à origin/coord/train-ecrans-5 @bcf6e6d236 : 2 devant, 0 derrière. merge-tree propre. eslint propre.
Bancs navigateur : les 3 conditions (garde @6dfaaf9adb dans l'arbre, lancés par vitest, env -u des 4 VITE_SUPABASE_*), le lanceur-piège de M2, CHROME_PATH headless-shell-1248, build dans un dossier temporaire avec des adresses factices. tentatives sortantes : 0 à CHAQUE lancement. Je n'ai servi aucun dist/.

1) p046 ① — FAUTE APP, corrigée @92a6877430 derrière l'interrupteur AUS `verwaltung:pruefung_nach_aenderung`.
   Cause : verwaltung/logic.js:161 dokumentPruefung. Une pièce créée avant le 04.08.2026 (Bestandsschutz) reste « geprueft » quand son contrôle est effacé (repository.js S205-2) : « noch nicht kontrolliert » ne s'affiche jamais et la Sperre ne tombe jamais.
   Correction : à "an", la pièce changée reçoit le champ `pruefungOffenSeit`, qui annule le Bestandsschutz jusqu'au prochain contrôle. À AUS, rien ne change à l'octet (aucun champ écrit ni lu). Les lignes de logic.js et repository.js ne bougent pas (3 bancs « 1:1 » les figent).
   Banc : src/modules/verwaltung/__tests__/zero-p046-1-bestand-pruefung-nach-aenderung.test.js. Rouge avant (EIN, par l'assertion), vert après (4/4).
   Navigateur p046 ① : AUS rouge (« ✓ geprüft »), EIN vert. Voisins verwaltung : 113 → 114 verts, 0 rouge.
   Fiche : docs/schalter/verwaltung-pruefung-nach-aenderung.md (comptages en lecture seule).
   ⚠ SERVEUR : 20261110111100…sql:172-175 a la même règle. Il faut une migration NEUVE (numéro demandé à A.mig, …1qc8). Ne PAS allumer avant qu'elle soit posée.
2) p078 F2 — DÉJÀ PORTÉ par le lot C (70bdcc54d4), derrière l'interrupteur AUS `lo_setzen_nur_schreiber` (App.jsx:5894 et 16856). Il manquait seulement la fiche : docs/schalter/lo-setzen-nur-schreiber.md.
   Navigateur p078 F2 : AUS rouge (2 succès annoncés, rien d'écrit), EIN vert. Aucun PATCH App.jsx nécessaire.
   ⚠ Avec EIN, perdent le geste : qm, teamleiter et statistiker (« übernehmen ») ; qm ET lohn (« LO setzen »). Comptez avant d'allumer (requêtes dans la fiche).
3) p028 (toast du refus /lohnmonat) — BANC PÉRIMÉ, ce n'est pas une faute de l'app. Le témoin navigue par un popstate, c'est-à-dire un geste « retour ». P040-03 (décision adoptée, App.jsx:4830) rend ce geste volontairement silencieux. Par la vraie porte `go` (ordre de l'assistant), le toast nommé s'affiche bien (mesuré). Patch du témoin pour M2.chef-preuves : docs/zero-fautes-app-2/PATCH-p028-temoin.patch (témoin vert, N=0).
4) p057 (Postfach du rail, « undefined ») — BANC PÉRIMÉ. Team s'ouvre au bureau avec la barre REPLIÉE (ordre du propriétaire du 11.11, komm/kommAnsicht.js:56-61). Le rail est en display:none et innerText rend « Postfach1 ». Patch : le témoin déplie la barre avec ⌄. Résultat : p057 4/4 VERT sur la 33a, N=0. docs/zero-fautes-app-2/PATCH-p057-temoin.patch.
Migrations : aucune posée. 1 demandée (p046, miroir serveur).

