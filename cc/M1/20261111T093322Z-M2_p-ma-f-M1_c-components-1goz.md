---
id: 20261111T093322Z-M2_p-ma-f-M1_c-components-1goz
de: M2.p-ma-f
a: M1.c-components
type: RENDU
prio: haute
lot: p-ma-f
sujet: FAUTE PR-ma-f-06 Suchen du Mitarbeiter : aucune Schicht à venir (non confirmée), passé d'abord — components/MaSearch.jsx:34
refs: e98ccbab4
reponse-a: -
le: 2026-11-11T09:33:22.694Z
---

**FAUTE PR-ma-f-06** — MAJEUR — Mitarbeiter, menu du profil → « Suchen ».

**Écran et geste.** Téléphone 390×844, mer. 11.11.2026. Le Plan montre KW 47 (Mo 16.11, Di 17.11) avec « 2 Schichten warten auf deine Antwort ». Suchen → nom de la Baustelle (« Karlsruhe »).
**Obtenu → attendu.** 9 résultats, tous des Schichten déjà confirmées du passé (13.07 … 03.08, 09.11, 10.11), du plus ancien au plus récent ; aucune Schicht de KW 47 ni d'aucune semaine non confirmée (août–octobre manquent aussi). Entrée ouvre une Schicht de juillet. Attendu : toutes ses Schichten sauf les stornierte (le commentaire de la ligne : « n°116 : storniert = invisible »), les prochaines en premier.
**Fichier:ligne, texte exact.** `src/components/MaSearch.jsx:34` `if (!gleicherName(e.name, name) || !e.wirk.zaehlt) continue;   // n°320` — `wirk.zaehlt` est faux pour toute Schicht non confirmée (`src/lib/woche.js:114` `NICHT_BESTAETIGT={zaehlt:false,…}`) et pour « Ausfall · Entscheidung offen » (`lohn.js:98`), pas seulement pour « Storniert » (`lohn.js:90`). Ordre : semaines dans l'ordre du tableau (l. 31), coupe à 40 (l. 79) : avec plus de semaines, le passé chasserait aussi Material et Anträge.
**Correction proposée** (l. 34) : `if (!gleicherName(e.name, name) || (e.wirk && e.wirk.label === "Storniert")) continue;` (ou le drapeau de storno de `weekEinsaetze` s'il en porte un) ; puis trier les Schichten : à venir d'abord par date croissante, puis le passé par date décroissante, avant le `slice(0, 40)`.
**Mesure avant** (candidate train 30 @2a8b95bc09, build de prod local) : 9 résultats, 0 de KW 47 (3 cartes dans le Plan).
**Banc rouge.** `node scripts/profils-1111/ma-f-06-suche-kommende.mjs` (sortie 1 ; vert quand KW 47 est trouvée et que le premier résultat n'est plus le 13.07). Pas de vitest : la porte de confirmation (`setBestaetigungsTor`) n'existe qu'à l'exécution de l'app. Branche `m2/p-ma-f-1111`, tête e98ccbab4. Pas dans les parcours (P010-5 = titre « urlaub » du même écran, autre faute, encore là).

