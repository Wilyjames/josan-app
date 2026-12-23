# `perf:app_tempo_1223` — au téléphone, les chiffres de la Lage d'abord, le reste juste après

Empfehlung: an

**Profil** : Geschäftsführung und Administrator (die Lage mit dem Leitstand). Kein neuer Bildschirm, kein neuer Text, keine Rechte geändert.
**Rückweg** : clé absente, illisible ou ≠ "an" → l'ordre d'hier. SQL : `update public.app_config set value = value - 'perf:app_tempo_1223' where key = 'read_from';`

* **Clé CLIENT.** Livrée AUS. Aucune migration, aucune lecture en plus, aucune écriture en plus.

## Ce qui se passait
La Lage entière (33 000 points de haut au téléphone) était montée et calculée pendant que le Leitstand lisait. Ses réponses étaient là ; le téléphone n'avait pas la main pour les prendre. Et trois lectures du Leitstand (Versandtermin des LN, Messung) attendaient l'une derrière l'autre : 2 s chacune, pour 60 ms de réseau.

## Ce que fait la clé AN
1. Les blocs sous les chiffres (Regelkreis, Mein Zwilling, Lage V2, Vorausblick, Ketten, Fristen, Ziele, Relais, Radar, « Mehr ») et la phrase « Josan : … » se montent dès que les chiffres sont peints, un bloc par tâche. Un premier geste (défiler, toucher, clavier), ou 9 s au plus, les fait monter sans attendre les chiffres.
2. Le Versandtermin et la Messung partent avec la première vague de lectures (`leitstandVorziehen`, clé `perf:planspiel_schnell_1222`, déjà AN).
3. Une feuille ou un morceau de code qui arrive dans `<head>` est ajouté nu, ses attributs aussitôt après, dans la même tâche (`src/lib/kopfLeicht1223.js`). Sans cela, chaque ajout refaisait le style de toute la page : 40 à 51 ms sans frein, contre 0,7 à 2,4 ms (avec `VITE_PERF_CSS_ENTFALTEN_1223`, qui retire l'autre cause).
4. Le calcul de la semaine V2 (`lauf`) ne tourne plus pendant le rendu : « Josan : … », Lage V2, Tafel, Einsatzleitung, « Nächste 24 Std. » et « Gesamtstand » attendent que l'état ne bouge plus (0,4 s) et passent par le Worker existant (`perf:lauf_worker_1218`, déjà AN) : `src/modules/v2/anschluss/laufRuhig1223.js`. D'ici là, le dernier état compté du même jour, sinon « nicht gelesen ». Réserve et gain de la Tafel se calculent chacun dans sa tâche (`src/hooks/useSpaeter1223.js`).
5. Les signaux V2 de « Mein Zwilling » dans la Lage lisent le dernier état compté et se redessinent quand le nouveau est prêt (`signalStand`, `src/modules/tagesbericht/ruhigeSignale1223.jsx`), au lieu de recompter la semaine à chaque dessin.
6. Une même lecture part une fois (`src/lib/startTeilen1223.js`, sous le client Supabase) : semaines du plan, leurs copies `plan:week:*`, index, et cinq portes sans argument. Règle de `lesen:frische_15s` : partagée en vol, 15 s au plus depuis le départ, même jeton, oubliée par le temps réel, par toute écriture de ce client et au retour au premier plan. Seul ce qui manque part.
7. La Tafel relit les Nachweise quand la Lage s'est posée (0,6 s, 3 s au plus), les destinataires de la Glocke partent en une demande, le journal entier de la semaine passée (exercice « Vorwoche », tout en bas) part quand on s'en approche, l'abgleich de fond de l'assistant et l'ordre du menu partent après les chiffres (ou au premier geste).
8. Lohn & Gehalt, Lohn-Monat, Kosten & Erlöse, Controlling : le mois de paie, l'AZK-Geld, l'aperçu des Entscheide et le geld du plan se calculent une fois, sources lues, une personne ou 50 Schichten par étape (`MonatRuhig1223.jsx`, `monatVorab1223.js`, `GeldRuhig1223.jsx`). Jusque-là les barres de chargement ; la sous-vue Lohn-Monat se montre d'abord sans AZK-Geld, comme sans la clé tant que ses sources arrivent.

Rien n'est retiré : la page finie est la même, nœud pour nœud (comparée au banc).

## Mesuré (banc `scripts/c2-vitesse/start-telefon.mjs`, h96c, clés de la prod, 360×780, processeur ×4)
| | app visible | Lage avec chiffres |
|---|---|---|
| AUS | 3,3 s | 15,6 à 18,2 s |
| AN | 3,0 à 3,3 s | 7,8 à 8,2 s |

Demandes d'une ouverture (bureau, Chefin, 2ᵉ lancement) : jusqu'aux chiffres 84 → 68, les 15 premières secondes 144 → 101, avec les deux minutes suivantes 180 → 136 ; lectures du plan 45 → 7.

**Bancs** : `src/__tests__/c2-tempo-1223/`, `src/lib/__tests__/start-teilen-1223.test.js`, `start-ruhe-1223.test.js`.
