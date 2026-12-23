# Ordre du Chef, 18:42 : chaque ligne du Verlauf dit qui, quoi, où, quand et ce que ça change

> « Ça veut dire quoi, “Schicht aus dem Plan genommen (4 Einträge)” ? Il faut être plus précis, pour qu'on comprenne vite de quoi il s'agit. »
> (son téléphone, production, ville, un cas ouvert, étape « Di 17:54 »)

Pour le compte 4 (ordre 164 : rien de neuf dans le compte 2). Bases : page `seite/` du bus (= page de h98, 02eb22b1), app `reprise/c2-h98-1223` @ ddf6e4d22f1.

## Ce qui s'est vraiment passé à cette heure-là (lu dans la base, sans nom)
Sur une Baustelle, pour UN jour, deux personnes ont été **remplacées** par deux autres (Sicherungsposten, Sicherungsaufsicht). Rien n'a été « aus dem Plan genommen ». La page dit donc le contraire de la vérité, et « 4 Einträge » = deux retraits, chacun écrit deux fois.

## Les trois causes, avec la ligne
1. `seite/echt.js:147` (fallBau) : `l: m > 1 ? m + ' Einträge: ' + un[0].replace(/:.*$/, '') : l`. Tout ce qui suit « : » (Baustelle, jour, fonction) est coupé, et les lignes du journal sont comptées comme si c'étaient des événements. `klar.js:135-136` (EREIG, logT) habille ensuite le reste.
2. L'app écrit un retrait deux fois dans la même seconde : `plan.schicht_entfernt` (legacy/App.jsx, avec baustelle, block, tag, funktion, maId) et `planung.aus_schicht_entfernt` (App.jsx:9556, `ref` = tag, block, weekTag, baustelle ; `details` = folgen, wirkung : Bestätigung zurück, Material, Mitteilungen). 30 jours : 177 `schicht_entfernt`, dont 67 doublés ; 49 `aus_schicht_entfernt` seuls.
3. Un remplacement est écrit en deux lignes, `schicht_entfernt` puis `schicht_zugewiesen` pour la même case. **137 des 177 retraits (77 %) sont en vérité un remplacement** dans la même minute. Et `direkt/teile/faelle_werkzeug.js:27` (`vl`) ne laisse passer que `t`, `text`, `wer` : la personne, la Baustelle, le jour et la sorte n'arrivent jamais jusqu'au cas.

## La règle attendue
**Une ligne = un événement réel, jamais « N Einträge ».** Elle nomme la personne, la Baustelle, le jour de la Schicht, la fonction en clair, puis qui l'a fait et ce que ça change encore.

| Ce que l'app a écrit | Ce que la page doit dire |
|---|---|
| retrait + affectation, même case, ≤ 60 s | **{Neu} für {Alt}: {Baustelle}, Mi 23.12. (Sicherungsposten)** |
| retrait seul | **{Name} aus der Schicht genommen: {Baustelle}, Mi 23.12. (Sicherungsposten). Der Platz ist offen.** (ou « neu besetzt mit … » si quelqu'un est venu plus tard) |
| affectation seule | **{Name} eingeteilt: {Baustelle}, Mi 23.12. (Sicherungsposten)** |
| plusieurs jours, même personne, même minute | **{Name} aus 3 Schichten genommen: {Baustelle}, Mi 23.12., Sa 26.12. und So 27.12.** |
| plusieurs personnes, même case, même minute | **2 Personen getauscht: {Baustelle}, Mi 23.12.**, puis une ligne par paire |
| la suite, dans la phrase du dessous | « Geändert von {wer}, Di 22.12. um 17:54 Uhr. Die Zusage von {Alt} gilt nicht mehr, {Neu} hat noch nicht zugesagt. » (`wirkung.bestaetigungenZurueck` + état actuel) |

- « 100 SI », « 150 SA », « Empfänger der Schicht geändert », « Kasten zur Planung übernommen », « Kasten wieder freigegeben » : mots de machine. En clair : Sicherungsposten, Sicherungsaufsicht, « Andere Personen eingeteilt », « {wer} plant jetzt {Baustelle}, KW 52 », « {Baustelle}, KW 52: Planung abgegeben ».
- « Dokumentregister-Saat gelaufen » : hors de tout Verlauf que lit une personne (S5 l'a déjà).
- Partout où la même ligne passe : la bulle sur la ville, le titre et la phrase de la feuille « Jetzt », le petit « Verlauf » du cas, le Verlauf de la semaine et du jour, le Rundgang, « 10 Änderungen ansehen », Josan.
- Si une information n'est vraiment pas dans la ligne, la chercher dans le plan (`woche`, `block`, `tag`) ; sinon le dire en mots, jamais une phrase vide.

## Toutes les phrases aussi vagues (production, 30 jours, 3 764 lignes, 134 sortes)
**1 032 lignes, soit 27 %, ne disent rien d'autre que leur nom** : ni où, ni quand, ni quoi.

| Sorte | Lignes | Ce qui manque dans la phrase |
|---|---|---|
| dateien.dokumentregister_saat | 209 | tout : à retirer |
| kraftstoff.anfrage_angenommen | 90 | Baustelle, jour de la Fahrt, personne |
| kraftstoff.tankbeleg_eingereicht | 61 | Baustelle, jour, personne |
| stammdaten.mitarbeiter_geaendert | 61 | quel champ (nom du champ seul, jamais la valeur) |
| kraftstoff.tankbeleg_geprueft | 55 | Baustelle, jour, résultat |
| kraftstoff.tankbeleg_erinnert | 51 | qui a été rappelé, pour quelle Fahrt |
| koordination.aufgabe_angelegt | 31 | quelle Aufgabe |
| kette.kette_eroeffnet, _schritt_freigegeben, _schritt_erledigt | 90 | quelle Kette, quel pas |
| kraftstoff.anfrage_eingereicht | 23 sur 97 | Baustelle, jour |
| kraftstoff.tankbeleg_teil_geprueft | 23 | Baustelle, jour |
| notation.notenvorschlag_erstellt | 21 | reste fermé : dire « Notation: ein Vorschlag » sans la personne |
| system.client_fehler | 21 | à retirer du Verlauf d'une personne |
| material.material_verbrauchsart_gesetzt, artikel_geaendert, artikel_geloescht | 47 | quel article |
| notifications.* , zugaenge.* | ≈ 60 | qui, ou à retirer |
| plan.plan_kasten_uebernommen, _freigegeben | 506 | mots de machine (voir plus haut) |

Outil (rejouable, n'imprime aucun nom) : `docs/plan-1217/outils/coord/unklar.mjs <worktree> <jours> <sortie.json>`.

## Ne change pas
Lohn, Anträge et motifs restent fermés comme aujourd'hui ; aucune valeur de donnée personnelle dans une phrase ; le journal de l'app n'est pas réécrit.

## Fini quand
1. Le cas exact du Chef (retrait + affectation, deux fois, même minute, plus le doublon) donne deux remplacements et zéro « Einträge ».
2. Un banc parcourt les 134 sortes : aucune phrase sans objet, aucun code (« 100 SI »), aucun « N Einträge ».
3. Regardé à 360 × 780 et 1440 × 900 : bulle, titre, phrase, petit Verlauf, Verlauf du jour.
4. sha de l'app + patch contre `seite/`. Je pose en staging puis en production dans l'heure, et j'envoie au Chef l'image de la vraie production.
