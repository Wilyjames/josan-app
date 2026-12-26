# 20-BANC — voir son travail dans la VRAIE app montée (monde inventé)

La maison a un banc commun : `scripts/planspiel-abnahme-1222/bank.mjs` (build de prod local, connexion, menu, base PGlite INVENTÉE avec toutes les migrations + une semaine inventée ; aucune requête hors 127.0.0.1). MAQUETTE a posé un petit lanceur, hors du dépôt :

```
S=/tmp/claude-0/s/752535486673/scratchpad
cd $S/outils/bank && BANK_TMP=$S/outils/bank/tmp-<TON-NOM> flock $S/outils/bank/bank.lock node wily-bild.mjs $S/analyse/bilder-app \
   --an josan:wily_plattform_1224 --profil chefin --ort /assistent --breiten 1440,390 --themen hell,dunkel --name <nom>
```

- `BANK_TMP` : **un dossier par agent** (`tmp-entwurf`, `tmp-anforderungen`, `tmp-app`) — jamais le même, sinon deux builds s'écrasent. Premier passage : ~2 min (build + monde), ensuite le monde est gardé.
- `--an cle1,cle2` : les clés à allumer en plus de la carte de la prod de 18:00 (déjà lue : `CLES-PROD-1800.tsv`, à côté du lanceur). Sans `--an` : l'app d'aujourd'hui.
- `--profil chefin,einsatzleiter,…` : les comptes inventés du banc (`KONTEN`, `scripts/r33/boot-bank/welt.mjs`).
- `--ort /assistent` (Cockpit › Wily) ; `/lage`, `/mein_zwilling`, `/plan` … Pour l'app du Mitarbeiter : regarde `bank.sitzung({ person })` et les scripts `scripts/**` qui photographient le téléphone du MA, et fais ton propre lanceur à côté.
- `--klick "sel1;;sel2"` : des clics avant la photo ; `--frage "…"` : pose une question à Wily ; `--ganz` : la page entière.
- Sortie : une ligne JSON par image (largeur de page, `wpl` = la plateforme est-elle montée, erreurs de console, réponses 4xx) + les PNG dans `analyse/bilder-app/`.
- Image « avant » (l'écran Wily d'aujourd'hui, clé éteinte) : `analyse/bilder-app/avant-chefin-1440-hell.png`.

Règles : le banc lit l'arbre de travail tel qu'il est — si un autre agent est au milieu d'une modification, le build peut casser : relance. Regarde TOI-MÊME chaque image avant de dire que c'est bon. Les images ne montrent que le monde inventé du banc : c'est voulu.

- **Toujours `flock $S/outils/bank/bank.lock` devant** : un seul banc à la fois sur la machine (trois agents y travaillent ; deux builds en même temps se gênent). Lance-le en arrière-plan et avance sur autre chose pendant ce temps.
- Pour gagner du temps : juge d'abord sur UNE image (1440 clair, ou 390 clair), et ne fais les autres largeurs et le sombre que quand celle-là est juste.
