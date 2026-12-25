# Der große Lehrer (nur beim Üben, nie in der App)
1. `GROSS=e5b lehrer.py saetze.tsv lehrerW.pt 2 [alter-lehrer.pt]` übt ein freies Sprachmodell (multilingual-e5-base, MIT) auf saetze.tsv.
2. `lesen.py lesenW.tsv 2 lehrerW.pt:e5b` : der Lehrer liest jeden Satz und zwei gestörte Fassungen (mit `ROH=saetze.tsv`).
3. `viel.py viel.tsv 9` : neun neue Fassungen je Satz mit Nachbarwörtern, die nie in saetze.tsv standen ; der Lehrer sagt, was er darin liest (braucht `wordfreq`).
4. `cat lesenW.tsv viel.tsv > alles.tsv ; node ../ueben.mjs --lehrer alles.tsv --dim 84 --eimer 32768`
5. `node ../kontrolle.mjs` : die 2 030 Kontrollsätze, die niemand gelernt hat.

| 25.12.2026, Leser allein auf den 2 030 | als erste | unter drei |
|---|---|---|
| Leser am Mittag | 73,7 % | 89,1 % |
| nach 2 (1,98 MB) | 76,0 % | 90,4 % |
| nach 2 (3,89 MB) | 77,3 % | 90,7 % |
| nach 3 (3,85 MB, ausgeliefert) | 79,6 % | 92,7 % |
| der Lehrer selbst | 87,2 % | 96,4 % |

Lehrer und Lesarten liegen nicht im Repo (347 MB und 60 MB). `WERK` = Arbeitsordner mit `hf/e5b`, `ml/fremd.json`, `ml/z0-halt.json`, `ml/kontrolle.json`, `e/` (dieser Baum).
