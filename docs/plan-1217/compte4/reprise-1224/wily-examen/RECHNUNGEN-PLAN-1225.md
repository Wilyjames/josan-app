# Les calculs du plan que Wily sait faire pour la direction, liste fermée

Z0, 25.12.2026, à la demande de COORD (23:07). Chaque calcul est déjà écrit et essayé dans `src/lib/assistent/wissen/fragen/leser/planFrage1225.js`. Le lecteur entraîné ne donne que le numéro (« ⇢plan-f68 <phrase dite> ») ; personne, Baustelle, temps, nuit et Funktion sont lus dans la phrase. S'il manque ce que le calcul exige, Wily demande, il n'invente pas.

| numéro | question | ce qu'il lui faut |
|---|---|---|
| plan-f51 | Wann beginnt oder endet eine Schicht? | jour ; Baustelle ou personne si dite |
| plan-f52 | Wann ist {p} das nächste Mal eingeteilt? | personne, Baustelle, nuit ou Funktion |
| plan-f53 | Wann war {p} zuletzt eingeteilt? | personne, Baustelle, nuit ou Funktion |
| plan-f54 | Wo ist {p} eingeteilt? | personne ; sans temps : aujourd'hui |
| plan-f55 | Wie viele Leute arbeiten an einem Tag? | jour, semaine ou mois ; Baustelle, nuit, Funktion si dites ; sans temps : aujourd'hui |
| plan-f56 | Wer arbeitet gerade in diesem Moment? | rien ; Baustelle si dite |
| plan-f57 | An welchem Tag arbeiten die meisten Leute? | semaine, mois ; sans temps : à partir d'aujourd'hui |
| plan-f58 | Welche Baustellen fangen neu an? | semaine, mois ; sans temps : à partir de demain |
| plan-f59 | Bis wann ist {o} im Plan? | Baustelle |
| plan-f60 | Wer war noch nie auf {o}? | Baustelle |
| plan-f61 | Wann arbeiten zwei Personen zusammen? | deux personnes |
| plan-f62 | Wer von zwei Personen hat mehr Stunden im Plan? | deux personnes ; heures ou équipes |
| plan-f63 | Was steht in einer Woche im Plan? | un temps |
| plan-f64 | An welchen Tagen hat {p} keine Schicht? | personne et semaine ou mois ; sans temps : son prochain jour libre |
| plan-f65 | Wer fängt an einem Tag als Erster an? | jour ; sans temps : aujourd'hui |
| plan-f66 | Welche Baustelle steht an einem Tag still? | jour, semaine ; sans temps : aujourd'hui |
| plan-f67 | An welchen Tagen arbeitet {p}? | personne ; sans temps : à partir d'aujourd'hui |
| plan-f68 | Wie viele Tage arbeitet {p} am Stück? | personne |
| plan-f69 | Wie viele Leute sind im Schnitt draußen? | temps si dit ; sinon le mois jusqu'à aujourd'hui |
| plan-f70 | Wer hat Nachtschicht? | jour ou semaine ; Baustelle, Funktion si dites |
| plan-f71 | Wer war am häufigsten auf {o}? | Baustelle |
| plan-f72 | Seit wann arbeiten wir auf {o}? | Baustelle |

Déjà dans `klassen.json` et répondus par d'autres lecteurs du plan : f1 (qui travaille), f2 (qui est libre), f5 (Ruhezeit), f6 et f29 (places vides), f9 et f12 (nuits et heures d'une personne), f11, f13, f16 (avec qui), f18, f21, f25, f40, f44.

## Phrases d'apprentissage

`scripts/wily-trainiert-1225/fragen-leitung-1225.tsv`, 990 phrases, 45 par numéro : propres, tapées vite, dictées, dialecte. Inventées par une personne qui n'a lu aucune liste d'examen ; aucun nom des listes d'examen. Quatre colonnes : numéro, source, phrase, champs.

## Ce que ces 990 phrases disent aujourd'hui

| | juste | rien | autre calcul |
|---|---|---|---|
| règles seules, avant (8de1c29f8ce) | 455 | 495 | 40 |
| règles seules, maintenant | 661 | 296 | 33 |
| **avec le bon numéro donné par le lecteur entraîné** | **882 (89 %)** | 81 | 27 |

Les règles ont été élargies avec ces phrases sous les yeux : 661 n'est donc pas une note d'examen. La note d'examen reste celle des listes secrètes (60 sur 80).

## Pour l'entraînement

- Phrases : `c4/z0-allgemein-1225` @ e9a91aac687, `scripts/wily-trainiert-1225/fragen-leitung-1225.tsv`.
- À ajouter dans `klassen.json` : le contenu de `RECHNUNGEN` (même fichier, `src/lib/assistent/planFrage1225.js`), 22 lignes.
- À ajouter dans `namen.mjs`, sinon le modèle ne voit pas que ce sont des noms :
  - personen : Jonas Kreidl, Aylin Dorukan, Ralf Wolfrum, Marta Zielonka, Yilmaz Tekdal, Petra Lindig, Uwe Brömel, Karl Steinmetzler, Igor Baranow, Anke Ostertag, Milan Petrovic, Schorsch Huaba, Ines Dressel, Atze Kulicke, Emil Santner, Olena Hrytsak, Bodo Pfitzenreuter, Darius Mocanu, Lea Brandhuber, Tobias Eckerlin, Sina Vogelsang, Rachid Benhallou, Karsten Uhlig, Mirko Jankovski, Jens Kowalke, Olaf Stübner, Nguyen Van Tai, Karim Osseiran, Sepp Angerlechner, Resi Häberlin, Schorsch Kappes, Ronny Quaas, Hinnerk Lühmann, Jupp Schmitzkamp
  - baustellen : Birkenau Bf, Lindental Tunnel, Neuhof Abzweig, Steinach West, Kaltenbrunn Süd, Erlenbach BÜ 7, Hasselbach Brücke, Rotfeld Kurve, Wiesengrund Hp, Moosbach Nord, Ahornkamp Gbf, Quellental Viadukt.
- Rien d'autre à changer dans l'app : « ⇢plan-f51 … » à « ⇢plan-f72 … » sont déjà compris.
